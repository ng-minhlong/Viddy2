const path = require("path");
const {
  listObjects,
  findObjectByFileId,
  uploadToMinio,
} = require("../utils/helpers");
const { minioClient, bucketName } = require("../utils/minioClientSetup");
const {
  validateBase64Upload,
  validateQueryParams,
  validateFileUpload,
} = require("../utils/validators");

const getFiles = async (req, res) => {
  try {
    const {
      keyword,
      prefix = "",
      limit = 10,
      marker = "",
      startDate,
      endDate,
      sortBy = "lastModified", // default sort field
      sortOrder = "desc", // default sort order
    } = req.query;

    // Validate query parameters
    const validationErrors = validateQueryParams(req.query);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        error: "Invalid query parameters",
        details: validationErrors,
      });
    }

    // Get files list with a larger limit for filtering
    const parsedLimit = parseInt(limit, 10);
    const files = await listObjects(
      prefix,
      keyword || startDate || endDate ? parsedLimit * 2 : parsedLimit,
      marker
    );

    // Apply filters if any filter parameter is provided
    let filteredFiles = files;
    if (keyword || startDate || endDate) {
      filteredFiles = files.filter((file) => {
        let matches = true;

        // Keyword filter
        if (keyword) {
          const searchString =
            `${file.objectName} ${file.category}`.toLowerCase();
          matches = matches && searchString.includes(keyword.toLowerCase());
        }

        // Date range filter
        if (matches && (startDate || endDate)) {
          const fileDate = new Date(file.lastModified);

          if (startDate) {
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);
            matches = matches && fileDate >= start;
          }

          if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            matches = matches && fileDate <= end;
          }
        }

        return matches;
      });
    }

    // Sort files
    filteredFiles.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "filename":
          comparison = a.filename.localeCompare(b.filename);
          break;
        case "size":
          comparison = a.size - b.size;
          break;
        case "category":
          comparison = a.category.localeCompare(b.category);
          break;
        case "lastModified":
        default:
          comparison = new Date(a.lastModified) - new Date(b.lastModified);
          break;
      }
      return sortOrder === "desc" ? -comparison : comparison;
    });

    // Apply pagination
    const paginatedFiles = filteredFiles.slice(0, parsedLimit);

    // Prepare response
    const response = {
      files: paginatedFiles,
      nextMarker:
        paginatedFiles.length === parsedLimit
          ? paginatedFiles[paginatedFiles.length - 1].objectName
          : null,
      hasMore: paginatedFiles.length === parsedLimit,
      totalFound: filteredFiles.length,
      query: {
        keyword,
        startDate,
        endDate,
        prefix,
        limit: parsedLimit,
        sortBy,
        sortOrder,
      },
    };

    res.json(response);
  } catch (error) {
    console.error("Error processing files request: ", error);
    res.status(500).json({
      error: "Error processing files request",
      message: error.message,
    });
  }
};


const getFileById = async (req, res) => {
  try {
    const { fileId } = req.params;
    const obj = await findObjectByFileId(fileId);

    if (!obj) {
      return res.status(404).send("File not found");
    }

    const stream = await minioClient.getObject(bucketName, obj.name);

    // Set appropriate headers
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${path.basename(obj.name)}"`
    );

    stream.pipe(res);
  } catch (error) {
    console.error("Error fetching file: ", error);
    res.status(500).send("Error reading file: " + error.message);
  }
};


const getFileInfoById = async (req, res) => {
  try {
    const { fileId } = req.params;

    // 1. Tìm thông tin cơ bản của file trong DB (tên file, tên object, v.v.)
    const obj = await findObjectByFileId(fileId);

    if (!obj) {
      return res.status(404).send("File not found in database");
    }

    // 2. Lấy metadata (stat) của object từ MinIO
    // obj.name là tên/path của object trong bucket MinIO
    const stat = await minioClient.statObject(bucketName, obj.name);
    const fileLink = await minioClient.presignedUrl(
      "GET",
      bucketName,
      obj.name,
      24 * 60 * 60 // 1 ngày (seconds)
    );

    // 3. Chuẩn bị thông tin file để trả về
    const fileInfo = {
      fileId: fileId,
      fileName: path.basename(obj.name), // Tên file
      objectName: obj.name, // Tên object trong MinIO
      fileSize: stat.size, // Kích thước file (từ MinIO stat)
      contentType: stat.metaData['content-type'] || stat.contentType, // Loại nội dung (từ MinIO stat)
      lastModified: stat.lastModified, // Lần cuối chỉnh sửa
      // Giả định bạn có cách tạo link tải về tạm thời hoặc cố định
      // Thay thế URL dưới đây bằng logic tạo link thực tế của bạn
      fileLink: fileLink,



      // Thêm các trường metadata tùy chỉnh nếu bạn lưu chúng trong DB (obj)
      fileCategory: obj.category || 'Uncategorized', // Lấy từ DB nếu có
      uploadedBy: obj.userId || 'Unknown', // Lấy từ DB nếu có
    };

    // 4. Trả về thông tin file
    return res.status(200).json(fileInfo);

  } catch (error) {
    // Xử lý lỗi, ví dụ: file có trong DB nhưng không có trong MinIO
    if (error.code === 'NoSuchKey') {
      return res.status(404).send(`File object not found in storage: ${error.message}`);
    }
    console.error("Error fetching file info: ", error);
    res.status(500).send("Error retrieving file metadata: " + error.message);
  }
};



const deleteFileById = async (req, res) => {
  try {
    const { fileId } = req.params;
    const obj = await findObjectByFileId(fileId);

    if (!obj) {
      return res.status(404).send("File not found");
    }

    await minioClient.removeObject(bucketName, obj.name);
    res.json({
      message: "File deleted successfully.",
      fileId,
      objectName: obj.name,
    });
  } catch (error) {
    console.error("Error deleting file: ", error);
    res.status(500).send("Error deleting file: " + error.message);
  }
};



const { v4: uuidv4 } = require("uuid");
const getFileExtension = (filename) => {
  // Tìm vị trí của dấu chấm cuối cùng
  const lastDotIndex = filename.lastIndexOf('.');
  // Nếu không tìm thấy dấu chấm hoặc dấu chấm là ký tự đầu tiên
  if (lastDotIndex === -1 || lastDotIndex === 0) {
    return ''; // Không có extension
  }
  // Trả về từ dấu chấm cuối cùng trở đi (bao gồm dấu chấm)
  return filename.substring(lastDotIndex).toLowerCase();
};

const uploadFile = async (req, res) => {
  try {
    const { category, folderID } = req.body;
    const file = req.file;

    if (!folderID || !category) {
      return res.status(400).json({ error: "Missing folderID or category" });
    }

    if (!file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const fileId = uuidv4();

    // ❌ CHỖ CẦN SỬA: Lấy đuôi file gốc
    const fileExt = getFileExtension(file.originalname);

    // ✅ CẬP NHẬT objectName: Thêm đuôi file vào cuối
    const objectName = `workspaces/${folderID}/${category}/${fileId}${fileExt}`;

    await minioClient.putObject(
      bucketName,
      objectName,
      file.buffer,
      file.size,
      file.mimetype
    );

    res.status(201).json({
      message: "File uploaded successfully.",
      fileId,
      objectName,
      size: file.size,
      mimetype: file.mimetype,
    });
  } catch (error) {
    console.error("Error uploading file: ", error);
    res.status(500).json({
      error: "Error uploading file",
      message: error.message,
    });
  }
};

const uploadBase64Files = async (req, res) => {
  try {
    const { files, category } = req.body;

    if (!Array.isArray(files)) {
      return res
        .status(400)
        .json({ error: "Files must be an array of base64 data" });
    }

    const results = [];
    const errors = [];

    // Process each base64 file
    await Promise.all(
      files.map(async (fileData) => {
        try {
          const validationErrors = validateBase64Upload(fileData);
          if (validationErrors.length > 0) {
            errors.push({
              filename: fileData.filename,
              errors: validationErrors,
            });
            return;
          }

          const buffer = Buffer.from(fileData.content, "base64");
          const mimetype = fileData.mimetype || "application/octet-stream";

          const result = await uploadToMinio(
            {
              buffer,
              filename: fileData.filename,
              mimetype,
            },
            category
          );

          results.push({
            originalname: fileData.filename,
            ...result,
          });
        } catch (error) {
          errors.push({
            filename: fileData.filename,
            error: error.message,
          });
        }
      })
    );

    res.status(201).json({
      message: `Uploaded ${results.length} files successfully${errors.length > 0 ? ` with ${errors.length} errors` : ""
        }`,
      successful: results,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    console.error("Error uploading base64 files: ", error);
    res.status(500).json({
      error: "Error uploading base64 files",
      message: error.message,
    });
  }
};




const uploadMultipleFiles = async (req, res) => {
  try {
    const files = req.files || [];
    const { category, folderID } = req.body;

    if (!folderID || !category) {
      return res.status(400).json({ error: "Missing folderID or category" });
    }

    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No files provided" });
    }

    const results = [];

    for (const file of files) {
      try {
        const fileId = uuidv4();
        const fileExt = getFileExtension(file.originalname);

        // ✅ Đảm bảo tên file trong MinIO có đuôi mở rộng
        const objectName = `workspaces/${folderID}/${category}/${fileId}${fileExt}`;

        await minioClient.putObject(
          bucketName,
          objectName,
          file.buffer,
          file.size,
          file.mimetype // 💡 QUAN TRỌNG: MIME type chính xác
        );

        results.push({
          ok: true,
          fileId,
          objectName,
          size: file.size,
          mimetype: file.mimetype,
          originalname: file.originalname,
        });
      } catch (err) {
        console.error("Single file upload error:", err);
        results.push({
          ok: false,
          error: err.message || "upload error",
          originalname: file.originalname,
        });
      }
    }

    return res.status(201).json({
      message: "Upload multiple finished",
      total: files.length,
      results,
    });
  } catch (error) {
    console.error("upload/multiple error:", error);
    return res.status(500).json({
      error: "Upload multiple failed",
      message: error.message,
    });
  }
};
const archiver = require('archiver');


const axios = require('axios');

const downloadImagesDatasetObjectDetectionZipFile = async (req, res) => {
  const { files } = req.body;

  if (!Array.isArray(files) || files.length === 0) {
    return res.status(400).json({ error: "Yêu cầu mảng 'files' không rỗng." });
  }

  // Tạo archive ZIP
  const archive = archiver("zip", { zlib: { level: 9 } });
  res.set({
    "Content-Type": "application/zip",
    "Content-Disposition": 'attachment; filename="dataset.zip"',
  });
  archive.pipe(res);

  let fileIndex = 1;

  try {
    for (const file of files) {
      const { imageId } = file;

      if (!imageId) {
        console.warn("Thiếu id trong file item:", file);
        continue;
      }

      // ✅ Lấy thông tin object trực tiếp từ DB
      const [imageObj] = await Promise.all([
        findObjectByFileId(imageId),
      ]);

      if (!imageObj) {
        console.error(
          `Không tìm thấy objectName cho imageId=${imageId} `
        );
        continue;
      }

      const imageObjectName = imageObj.name;

      const newFileNameBase = String(fileIndex).padStart(5, "0");
      const imageName = `${newFileNameBase}.jpg`;

      // ✅ Thêm ảnh
      try {
        const imageStream = await minioClient.getObject(bucketName, imageObjectName);
        archive.append(imageStream, { name: `${imageName}` });
        //console.log(`Đã thêm ảnh ${imageObjectName} -> images/${imageName}`);
      } catch (err) {
        console.error(`Lỗi tải ảnh ${imageObjectName}:`, err.message);
        continue;
      }


      fileIndex++;
    }

    await archive.finalize();
    console.log("✅ Hoàn tất nén và gửi ZIP dataset.");
  } catch (err) {
    console.error("downloadDatasetObjectDetectionZipFile error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: "Lỗi nội bộ MinIO Service", message: err.message });
    } else {
      console.error("Response already started, cannot send error JSON.");
    }
  }
};



const deleteMultipleFiles = async (req, res) => {

  // --- Delete multiple files (accepts { file_ids: [] }) ---
  try {
    const { file_ids } = req.body;
    if (!Array.isArray(file_ids) || file_ids.length === 0) {
      return res.status(400).json({ error: "file_ids array required" });
    }

    const results = [];
    // For each fileId, find objectName and remove
    for (const fileId of file_ids) {
      try {
        // listObjects to find objectName that ends with fileId
        const stream = minioClient.listObjectsV2(bucketName, "", true);
        let found = null;

        // wrap stream reading into Promise for sequential flow
        await new Promise((resolve, reject) => {
          stream.on("data", (obj) => {
            if (obj.name && obj.name.endsWith(`/${fileId}`)) found = obj.name;
          });
          stream.on("end", resolve);
          stream.on("error", reject);
        });

        if (!found) {
          results.push({ fileId, ok: false, error: "object not found" });
          continue;
        }

        // removeObject
        await new Promise((resolve, reject) => {
          minioClient.removeObject(bucketName, found, (err) => {
            if (err) return reject(err);
            resolve();
          });
        });

        results.push({ fileId, ok: true, objectName: found });
      } catch (err) {
        console.error("delete multiple file error:", err);
        results.push({ fileId, ok: false, error: err.message || "delete error" });
      }
    }

    return res.status(200).json({ message: "delete-multiple finished", results });
  } catch (err) {
    console.error("delete-multiple error:", err);
    return res.status(500).json({ error: "Internal error", message: err.message });
  }
};

// Generate presigned URLs for direct upload
const generatePresignedUrls = async (req, res) => {
  try {
    const { userId, fileNames } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    if (!Array.isArray(fileNames) || fileNames.length === 0) {
      return res.status(400).json({ error: "fileNames array is required and must not be empty" });
    }

    const uploads = [];

    for (const fileName of fileNames) {
      const fileId = uuidv4();
      const fileExt = getFileExtension(fileName);
      const objectName = `users/${userId}/uploads/${fileId}${fileExt}`;

      // Generate presigned URL for PUT (upload)
      const presignedUrl = await minioClient.presignedUrl(
        "PUT",
        bucketName,
        objectName,
        24 * 60 * 60 // 24 hours expiry
      );

      // Generate presigned URL for GET (download/access)
      const accessUrl = await minioClient.presignedUrl(
        "GET",
        bucketName,
        objectName,
        24 * 60 * 60 // 24 hours expiry
      );

      uploads.push({
        fileName: fileName,
        filePath: objectName,
        contentType: getContentType(fileExt),
        presignedUrl: presignedUrl,
        folder: `users/${userId}/uploads`,
        url: accessUrl
      });
    }

    res.status(200).json({ uploads });
  } catch (error) {
    console.error("Error generating presigned URLs:", error);
    res.status(500).json({
      error: "Error generating presigned URLs",
      message: error.message
    });
  }
};

// Upload files from URLs
const uploadFromUrls = async (req, res) => {
  try {
    const { userId, urls } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    if (!Array.isArray(urls) || urls.length === 0) {
      return res.status(400).json({ error: "urls array is required and must not be empty" });
    }

    const uploads = [];
    const errors = [];

    for (const url of urls) {
      try {
        // Download file from URL
        const response = await axios.get(url, {
          responseType: 'arraybuffer',
          timeout: 30000 // 30 seconds timeout
        });

        const buffer = Buffer.from(response.data);
        const contentType = response.headers['content-type'] || 'application/octet-stream';

        // Extract filename from URL or generate one
        const urlPath = new URL(url).pathname;
        const originalFileName = path.basename(urlPath) || `file-${Date.now()}`;

        const fileId = uuidv4();
        const fileExt = getFileExtension(originalFileName);
        const objectName = `users/${userId}/uploads/${fileId}${fileExt}`;

        // Upload to MinIO
        await minioClient.putObject(
          bucketName,
          objectName,
          buffer,
          buffer.length,
          { 'Content-Type': contentType }
        );

        // Generate access URL
        const accessUrl = await minioClient.presignedUrl(
          "GET",
          bucketName,
          objectName,
          24 * 60 * 60 // 24 hours expiry
        );

        uploads.push({
          fileName: originalFileName,
          filePath: objectName,
          contentType: contentType,
          originalUrl: url,
          folder: `users/${userId}/uploads`,
          url: accessUrl
        });
      } catch (error) {
        console.error(`Error uploading from URL ${url}:`, error.message);
        errors.push({
          url: url,
          error: error.message
        });
      }
    }

    if (uploads.length === 0 && errors.length > 0) {
      return res.status(500).json({
        error: "All uploads failed",
        details: errors
      });
    }

    res.status(200).json({
      uploads,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error("Error uploading from URLs:", error);
    res.status(500).json({
      error: "Error uploading from URLs",
      message: error.message
    });
  }
};

// Helper function to get content type from file extension
const getContentType = (fileExt) => {
  const contentTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mov': 'video/quicktime',
    '.avi': 'video/x-msvideo',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.pdf': 'application/pdf',
    '.json': 'application/json',
    '.txt': 'text/plain',
  };
  return contentTypes[fileExt.toLowerCase()] || 'application/octet-stream';
};

module.exports = {
  getFiles,
  getFileById,
  deleteFileById,
  getFileInfoById,
  uploadFile,
  deleteMultipleFiles,
  uploadMultipleFiles,
  uploadBase64Files,
  downloadImagesDatasetObjectDetectionZipFile,
  generatePresignedUrls,
  uploadFromUrls
};

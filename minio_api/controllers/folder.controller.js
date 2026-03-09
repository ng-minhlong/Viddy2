const { minioClient, bucketName } = require("../utils/minioClientSetup");


//create Folder means create a new workspace
const createFolder = async (req, res) => {
  try {
    const { folderId } = req.body;
    if (!folderId) {
      return res.status(400).json({ error: "Missing folderId parameter" });
    }

    let folderPath = `${folderId}/`;
    if (!folderPath.endsWith("/")) folderPath += "/";

    await minioClient.putObject(bucketName, folderPath, "");

    console.log(`✅ Created folder: ${folderPath}`);
    res.status(201).json({ message: "Folder created successfully", folderPath });
  } catch (err) {
    console.error("❌ Error creating folder:", err);
    res.status(500).json({ error: "Failed to create folder", details: err.message });
  }
};

const createDatasetFolder = async (req, res) => {
  try {
    const { workspaceID, datasetID } = req.body;

    if (!workspaceID || !datasetID) {
      return res.status(400).json({ error: "Missing workspaceID or datasetID" });
    }

    const workspacePath = `workspaces/${workspaceID}/`;
    const datasetPath = `${workspacePath}dataset_${datasetID}/`;

    // 🔍 Kiểm tra workspace có tồn tại không
    try {
      await minioClient.statObject(bucketName, workspacePath);
    } catch (err) {
      if (err.code === "NoSuchKey" || err.code === "NotFound") {
        return res.status(404).json({
          error: `Workspace folder '${workspaceID}' not found`,
        });
      }
      throw err;
    }

    // ✅ Tạo dataset folder (chỉ 1 folder)
    await minioClient.putObject(bucketName, datasetPath, "");
    console.log(`✅ Created dataset folder: ${datasetPath}`);

    return res.status(201).json({
      message: "Dataset folder created successfully",
      folderPath: datasetPath,
    });
  } catch (err) {
    console.error("❌ Error creating dataset folder:", err);
    return res.status(500).json({
      error: "Failed to create dataset folder",
      details: err.message,
    });
  }
};



const uploadDatasets = async (req, res) => {
  try {
    const { subFolder, dataset_id, workspace_id, prefix } = req.body;

    if (!workspace_id || !dataset_id || !prefix || !subFolder) {
      return res.status(400).json({
        error: "Missing required fields (workspace_id, dataset_id, prefix, subFolder)",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    const basePath = `workspaces/${workspace_id}/${prefix}_${dataset_id}/${subFolder}/`;

    // ✅ Upload từng file vào MinIO
    const uploadResults = await Promise.all(
      req.files.map(async (file) => {
        const objectName = `${basePath}${file.originalname}`;
        await minioClient.putObject(bucketName, objectName, file.buffer, {
          "Content-Type": file.mimetype,
        });

        console.log(`📤 Uploaded: ${objectName}`);
        return {
          filename: file.originalname,
          path: objectName,
          size: file.size,
          mimetype: file.mimetype,
        };
      })
    );

    // ✅ Trả về kết quả
    res.status(201).json({
      message: "Files uploaded successfully",
      workspace_id,
      dataset_id,
      prefix,
      subFolder,
      uploaded_files: uploadResults,
    });
  } catch (err) {
    console.error("Error uploading datasets:", err);
    res.status(500).json({
      error: "Failed to upload datasets",
      details: err.message,
    });
  }
};


const deleteFolder = async (req, res) => {
  try {
    const { folderId } = req.body;
    if (!folderId) {
      return res.status(400).json({ error: "Missing folderId parameter" });
    }

    let folderPath = `${folderId}/`;
    if (!folderPath.endsWith("/")) folderPath += "/";

    const objectsList = [];
    const stream = minioClient.listObjects(bucketName, folderPath, true);

    for await (const obj of stream) {
      objectsList.push(obj.name);
    }

    if (objectsList.length === 0) {
      console.log(`Folder ${folderPath} is empty or not found.`);
      return res.status(404).json({ message: "Folder not found or empty" });
    }

    await minioClient.removeObjects(bucketName, objectsList);
    console.log(`Deleted folder and all contents: ${folderPath}`);

    res.json({ message: "Folder deleted successfully", deletedCount: objectsList.length });
  } catch (err) {
    console.error("Error deleting folder:", err);
    res.status(500).json({ error: "Failed to delete folder", details: err.message });
  }
};

// 👇 CommonJS export chuẩn với require()
module.exports = {
  createFolder,
  deleteFolder,
  createDatasetFolder,
  uploadDatasets
};

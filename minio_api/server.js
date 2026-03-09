require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const multer = require("multer");
const {
  getFiles,
  getFileById,
  uploadFile,
  getFileInfoById,
  deleteFileById,
  uploadMultipleFiles,
  deleteMultipleFiles,
  uploadBase64Files,
  downloadImagesDatasetObjectDetectionZipFile,
  generatePresignedUrls,
  uploadFromUrls
} = require("./controllers/file.controller");
const {
  createFolder,
  deleteFolder,
  createDatasetFolder,
  uploadDatasets
} = require("./controllers/folder.controller");


const { minioClient, bucketName } = require("./utils/minioClientSetup");

const app = express();
const PORT = 4500;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// MinIO Client Setup
require("./utils/minioClientSetup");

// Helper function to ensure bucket exists
async function ensureBucketExists() {
  try {
    const exists = await minioClient.bucketExists(bucketName);
    if (!exists) {
      await minioClient.makeBucket(bucketName, "eu-central-1");
      console.log(`Bucket "${bucketName}" created successfully.`);
    }
  } catch (err) {
    console.error("Error ensuring bucket exists:", err.message);
    throw err;
  }
}

// Multer Setup
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Initialize bucket
ensureBucketExists().catch(console.error);

// File Upload API'S
app.post("/upload", upload.single("file"), uploadFile);
app.post("/upload/multiple", upload.array("files", 50), uploadMultipleFiles); // limit to 10 files

app.post("/upload/base64", uploadBase64Files);
app.post("/file/delete-multiple", deleteMultipleFiles)

// List Files with pagination and Search Filters
app.get("/files", getFiles);

// Read File by fileId
app.get("/file/:fileId", getFileById);
app.get("/file/info/:fileId", getFileInfoById);
// Delete File by fileId
app.delete("/file/:fileId", deleteFileById);

//folder-workspace
app.post("/create-folder", createFolder);
app.delete("/delete-folder", deleteFolder);
app.post("/create-dataset", createDatasetFolder);

app.post("/upload-datasets", upload.array("files", 50), uploadDatasets);

// Presigned URL generation for direct uploads
app.post("/presigned", generatePresignedUrls);

// Upload files from URLs
app.post("/url", uploadFromUrls);

//route get file trực tiếp cho backend nodejs cho yolov8
app.post("/download-image-object-detection-dataset", downloadImagesDatasetObjectDetectionZipFile);

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
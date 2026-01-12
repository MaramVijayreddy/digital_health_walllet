const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { authenticateToken } = require('../middleware/auth');
const {
  uploadReport,
  getReports,
  getSharedReports,
  getReportById,
  downloadReport,
  deleteReport
} = require('../controllers/reportController');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow PDF and image files
    const allowedTypes = /jpeg|jpg|png|gif|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed'));
    }
  }
});

router.post('/upload', authenticateToken, upload.single('file'), uploadReport);
router.get('/', authenticateToken, getReports);
router.get('/shared', authenticateToken, getSharedReports);
router.get('/:id', authenticateToken, getReportById);
router.get('/:id/download', authenticateToken, downloadReport);
router.delete('/:id', authenticateToken, deleteReport);

module.exports = router;


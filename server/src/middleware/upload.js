const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadDir = process.env.UPLOAD_PATH || './uploads';
const imageDir = path.join(uploadDir, 'images');
const videoDir = path.join(uploadDir, 'videos');

[uploadDir, imageDir, videoDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, imageDir);
        } else if (file.mimetype.startsWith('video/')) {
            cb(null, videoDir);
        } else {
            cb(new Error('Invalid file type'), null);
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    // Allowed image types
    const imageTypes = /jpeg|jpg|png|gif|webp/;
    // Allowed video types
    const videoTypes = /mp4|avi|mov|wmv|flv|webm/;

    const extname = path.extname(file.originalname).toLowerCase();
    const mimetype = file.mimetype;

    if (mimetype.startsWith('image/')) {
        const isValidImage = imageTypes.test(extname.substring(1)) && imageTypes.test(mimetype.split('/')[1]);
        if (isValidImage) {
            return cb(null, true);
        }
    } else if (mimetype.startsWith('video/')) {
        const isValidVideo = videoTypes.test(extname.substring(1));
        if (isValidVideo) {
            return cb(null, true);
        }
    }

    cb(new Error('Invalid file type. Only images (JPEG, PNG, GIF, WebP) and videos (MP4, AVI, MOV, WMV, FLV, WebM) are allowed.'));
};

// Multer upload instance
const upload = multer({
    storage: storage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB default
    },
    fileFilter: fileFilter
});

module.exports = upload;

// middlewares/multer.js
import multer from 'multer';
import fs from 'fs';
import path from 'path';

// Use the main uploads directory, not uploads/sliders
const uploadPath = path.join(process.cwd(), 'uploads');

// Create folder if missing
if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
}

const IMAGE_EXTENSIONS = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'image/avif': '.avif',
    'image/svg+xml': '.svg',
};

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        // Never reuse the client-supplied name or extension: derive both from
        // the declared mime type so "evil.html" cannot land as a .html file.
        const ext = IMAGE_EXTENSIONS[file.mimetype] || '.bin';
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, unique);
    }
});

const fileFilter = (req, file, cb) => {
    if (IMAGE_EXTENSIONS[file.mimetype]) {
        return cb(null, true);
    }

    const error = new Error('Only image uploads are allowed');
    error.statusCode = 400;
    return cb(error);
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024, files: 10 } // 5 MB per image
});

export default upload;

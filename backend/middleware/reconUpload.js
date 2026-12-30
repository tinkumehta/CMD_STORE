import multer from 'multer';

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/\.xlsx?$/i.test(file.originalname)) return cb(null, true);
    cb(new Error('Only .xlsx or .xls files are allowed'));
  },
}).array('files', 10);

export const reconUpload = (req, res, next) => {
  upload(req, res, (err) => (err ? res.status(400).json({ error: err.message }) : next()));
};
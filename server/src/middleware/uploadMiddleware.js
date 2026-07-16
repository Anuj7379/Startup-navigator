import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (_req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`);
  }
});

const fileFilter = (_req, file, cb) => {
  const allowed = [".pdf", ".png", ".jpg", ".jpeg", ".webp", ".docx"];
  cb(null, allowed.includes(path.extname(file.originalname).toLowerCase()));
};

export const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

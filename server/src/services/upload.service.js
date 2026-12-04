const path = require("path");
const fs   = require("fs");

const UPLOADS_DIR = path.resolve(process.env.UPLOADS_DIR || "uploads");

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// Save a buffer to disk and return a public URL path
async function saveBuffer(buffer, filename, folder = "documents") {
  const dir = path.join(UPLOADS_DIR, folder);
  ensureDir(dir);
  const filePath = path.join(dir, filename);
  fs.writeFileSync(filePath, buffer);
  return `/uploads/${folder}/${filename}`;
}

// Save a multer file to a subfolder
async function saveFile(file, folder = "logos") {
  const dir = path.join(UPLOADS_DIR, folder);
  ensureDir(dir);
  const ext = path.extname(file.originalname) || ".bin";
  const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
  const dest = path.join(dir, name);
  fs.renameSync(file.path, dest);
  return `/uploads/${folder}/${name}`;
}

module.exports = { saveBuffer, saveFile };

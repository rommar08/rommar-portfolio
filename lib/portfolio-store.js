import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio.json");
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function readPortfolioData() {
  const raw = await fs.readFile(DATA_FILE, "utf8");
  return JSON.parse(raw);
}

export async function writePortfolioData(nextData) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(nextData, null, 2), "utf8");
  return nextData;
}

export async function saveUploadedFile(file, prefix = "media") {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const safeExt = path.extname(file.name || "").toLowerCase().replace(/[^a-z0-9.]/g, "") || ".png";
  const base = path
    .basename(file.name || prefix, path.extname(file.name || ""))
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .slice(0, 32);
  const filename = `${prefix}-${Date.now()}-${base || "file"}${safeExt}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, filename), buffer);
  return `/uploads/${filename}`;
}

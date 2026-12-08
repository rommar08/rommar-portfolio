import fs from "fs/promises";
import os from "os";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "portfolio.json");
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const TMP_COMMENTS_FILE = path.join(os.tmpdir(), "rommar-portfolio-comments.json");

async function readTmpComments() {
  try {
    const raw = await fs.readFile(TMP_COMMENTS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeTmpComments(comments) {
  await fs.writeFile(TMP_COMMENTS_FILE, JSON.stringify(comments, null, 2), "utf8");
}

export async function readPortfolioData() {
  const raw = await fs.readFile(DATA_FILE, "utf8");
  const data = JSON.parse(raw);
  const tmpComments = await readTmpComments();
  if (tmpComments.length > 0) {
    const existingIds = new Set((data.comments || []).map((c) => c.id));
    const merged = [
      ...tmpComments.filter((c) => !existingIds.has(c.id)),
      ...(data.comments || []),
    ];
    return { ...data, comments: merged };
  }
  return data;
}

export async function writePortfolioData(nextData) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(nextData, null, 2), "utf8");
  return nextData;
}

export async function appendCommentResilient(newComment) {
  const data = await readPortfolioData();
  const nextComments = [newComment, ...(data.comments || [])];
  try {
    await writePortfolioData({ ...data, comments: nextComments });
  } catch (error) {
    if (error?.code === "EROFS" || error?.code === "EACCES" || error?.code === "ENOENT") {
      try {
        await writeTmpComments(nextComments);
      } catch {}
    } else {
      throw error;
    }
  }
  return nextComments;
}

export async function deleteCommentResilient(id) {
  const data = await readPortfolioData();
  const nextComments = (data.comments || []).filter((c) => c.id !== id);
  try {
    await writePortfolioData({ ...data, comments: nextComments });
  } catch (error) {
    if (error?.code === "EROFS" || error?.code === "EACCES" || error?.code === "ENOENT") {
      try {
        await writeTmpComments(nextComments);
      } catch {}
    } else {
      throw error;
    }
  }
  return nextComments;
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

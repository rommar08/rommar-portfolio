import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { saveUploadedFile } from "@/lib/portfolio-store";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "application/pdf",
]);
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const category = String(formData.get("category") || "media").replace(
      /[^a-z0-9_-]/gi,
      ""
    );

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (file.type && !ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload an image (PNG, JPG, WebP, GIF, SVG) or PDF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 10 MB." },
        { status: 400 }
      );
    }

    const url = await saveUploadedFile(file, category || "media");
    return NextResponse.json({ url });
  } catch (error) {
    const code = error?.code;
    if (code === "EROFS" || code === "EACCES") {
      return NextResponse.json(
        {
          error:
            "File uploads require a writable filesystem (or Vercel Blob in serverless deployments).",
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  readPortfolioData,
  saveUploadedFile,
  writePortfolioData,
} from "@/lib/portfolio-store";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export async function POST(request) {
  try {
    const formData = await request.formData();
    const name = String(formData.get("name") || "").trim().slice(0, 80);
    const message = String(formData.get("message") || "").trim().slice(0, 600);
    const avatarFile = formData.get("avatar");

    if (!name || !message) {
      return NextResponse.json(
        { error: "Please enter both your name and comment." },
        { status: 400 }
      );
    }

    let avatarUrl = "";
    if (avatarFile && typeof avatarFile !== "string" && avatarFile.size > 0) {
      if (!ALLOWED_IMAGE_TYPES.has(avatarFile.type)) {
        return NextResponse.json(
          { error: "Profile photo must be PNG, JPG, WebP, or GIF." },
          { status: 400 }
        );
      }
      if (avatarFile.size > MAX_AVATAR_BYTES) {
        return NextResponse.json(
          { error: "Profile photo must be 5 MB or smaller." },
          { status: 400 }
        );
      }
      avatarUrl = await saveUploadedFile(avatarFile, "comment-avatar");
    }

    const data = await readPortfolioData();
    const newComment = {
      id: `cmt-${Date.now()}`,
      name,
      message,
      avatar: avatarUrl,
      createdAt: new Date().toISOString(),
    };

    const nextComments = [newComment, ...(data.comments || [])];
    await writePortfolioData({ ...data, comments: nextComments });

    return NextResponse.json({ comment: newComment, comments: nextComments });
  } catch (error) {
    if (error?.code === "EROFS" || error?.code === "EACCES") {
      return NextResponse.json(
        { error: "Comments cannot be saved on a read-only filesystem." },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Failed to post comment." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing comment id." }, { status: 400 });
    }

    const data = await readPortfolioData();
    const nextComments = (data.comments || []).filter((c) => c.id !== id);
    await writePortfolioData({ ...data, comments: nextComments });

    return NextResponse.json({ comments: nextComments });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete comment." },
      { status: 500 }
    );
  }
}

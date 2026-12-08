import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  appendCommentResilient,
  deleteCommentResilient,
  saveUploadedFile,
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
    const contentType = request.headers.get("content-type") || "";
    let name = "";
    let message = "";
    let avatarUrl = "";

    if (contentType.includes("application/json")) {
      const body = await request.json();
      name = String(body?.name || "").trim().slice(0, 80);
      message = String(body?.message || "").trim().slice(0, 600);
      const rawAvatar = String(body?.avatarDataUrl || "");
      if (rawAvatar.startsWith("data:image/") && rawAvatar.length <= 250000) {
        avatarUrl = rawAvatar;
      }
    } else {
      const formData = await request.formData();
      name = String(formData.get("name") || "").trim().slice(0, 80);
      message = String(formData.get("message") || "").trim().slice(0, 600);
      const avatarDataUrl = String(formData.get("avatarDataUrl") || "");
      const avatarFile = formData.get("avatar");

      if (avatarDataUrl.startsWith("data:image/") && avatarDataUrl.length <= 250000) {
        avatarUrl = avatarDataUrl;
      } else if (avatarFile && typeof avatarFile !== "string" && avatarFile.size > 0) {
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
        try {
          avatarUrl = await saveUploadedFile(avatarFile, "comment-avatar");
        } catch (err) {
          if (err?.code === "EROFS" || err?.code === "EACCES") {
            const buf = Buffer.from(await avatarFile.arrayBuffer());
            if (buf.length <= 350 * 1024) {
              avatarUrl = `data:${avatarFile.type || "image/jpeg"};base64,${buf.toString("base64")}`;
            }
          } else {
            throw err;
          }
        }
      }
    }

    if (!name || !message) {
      return NextResponse.json(
        { error: "Please enter both your name and comment." },
        { status: 400 }
      );
    }

    const newComment = {
      id: `cmt-${Date.now()}`,
      name,
      message,
      avatar: avatarUrl,
      createdAt: new Date().toISOString(),
    };

    const nextComments = await appendCommentResilient(newComment);
    return NextResponse.json({ comment: newComment, comments: nextComments });
  } catch {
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

    const nextComments = await deleteCommentResilient(id);
    return NextResponse.json({ comments: nextComments });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete comment." },
      { status: 500 }
    );
  }
}

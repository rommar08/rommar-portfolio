import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { readPortfolioData, writePortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await readPortfolioData();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load portfolio data." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const incoming = await request.json();
    if (!incoming || typeof incoming !== "object" || !incoming.profile) {
      return NextResponse.json(
        { error: "Invalid portfolio payload." },
        { status: 400 }
      );
    }

    const current = await readPortfolioData();
    const merged = {
      ...current,
      ...incoming,
      comments: Array.isArray(incoming.comments)
        ? incoming.comments
        : current.comments || [],
    };

    const saved = await writePortfolioData(merged);
    return NextResponse.json(saved);
  } catch (error) {
    const code = error?.code;
    if (code === "EROFS" || code === "EACCES") {
      return NextResponse.json(
        {
          error:
            "This deployment has a read-only filesystem. Export the JSON backup or connect a persistent store (like Vercel Blob/KV) for live hosted edits.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Failed to save portfolio data." },
      { status: 500 }
    );
  }
}

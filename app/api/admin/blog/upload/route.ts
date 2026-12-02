import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { requireAdmin } from "@/lib/admin/auth";
import { checkAdminRateLimit } from "@/lib/admin/rate-limit";
import { createServiceClient } from "@/lib/supabase/server";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  verifyImageMagicBytes,
} from "@/lib/blog/validation";

export const dynamic = "force-dynamic";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(request: NextRequest) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  const clientIp = request.headers.get("x-forwarded-for") || admin.userId;
  const rateCheck = checkAdminRateLimit(clientIp);
  if (!rateCheck.allowed) {
    return NextResponse.json({ error: "Too many upload requests" }, { status: 429 });
  }

  try {
    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 });
    }

    const file = formData.get("file");
    const altText = String(formData.get("alt") || "").trim();

    if (!altText || altText.length < 3) {
      return NextResponse.json(
        { error: "Descriptive image alt text (at least 3 characters) is required." },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing image file." }, { status: 400 });
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as any)) {
      return NextResponse.json(
        { error: "Unsupported image type. Allowed: JPEG, PNG, WebP, AVIF." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Image size must be between 1 byte and 5 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!verifyImageMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { error: "File contents do not match the declared image format." },
        { status: 400 }
      );
    }

    const now = new Date();
    const year = now.getUTCFullYear();
    const month = String(now.getUTCMonth() + 1).padStart(2, "0");
    const ext = MIME_TO_EXT[file.type] || "webp";
    const safeObjectPath = `${year}/${month}/${randomUUID()}.${ext}`;

    const supabase = await createServiceClient();
    const { error: uploadErr } = await supabase.storage
      .from("blog-media")
      .upload(safeObjectPath, buffer, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json({ error: uploadErr.message }, { status: 500 });
    }

    const { data: publicUrlData } = supabase.storage
      .from("blog-media")
      .getPublicUrl(safeObjectPath);

    return NextResponse.json(
      {
        success: true,
        url: publicUrlData.publicUrl,
        path: safeObjectPath,
        alt: altText,
        mimeType: file.type,
        size: file.size,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("[Admin Blog Upload POST]:", err);
    return NextResponse.json({ error: "Failed to upload image" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  try {
    const body = await request.json().catch(() => null);
    const objectPath = String(body?.path || "").trim();

    if (!objectPath || objectPath.includes("..") || objectPath.startsWith("/")) {
      return NextResponse.json({ error: "Invalid storage object path" }, { status: 400 });
    }

    const supabase = await createServiceClient();
    const { error } = await supabase.storage.from("blog-media").remove([objectPath]);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[Admin Blog Upload DELETE]:", err);
    return NextResponse.json({ error: "Failed to delete image" }, { status: 500 });
  }
}

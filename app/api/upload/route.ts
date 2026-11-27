import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/auth";
import path from "path";
import fs from "fs/promises";
import { existsSync } from "fs";

export const dynamic = "force-dynamic";

function parseDimensions(buf: Buffer): { width?: number; height?: number } {
  try {
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    if (buf[0] === 0xFF && buf[1] === 0xD8) {
      let offset = 2;
      while (offset < buf.length - 8) {
        if (buf[offset] !== 0xFF) {
          offset++;
          continue;
        }
        const marker = buf[offset + 1];
        if (marker === 0xC0 || marker === 0xC1 || marker === 0xC2) {
          return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
        }
        offset += 2 + buf.readUInt16BE(offset + 2);
      }
    }
  } catch {
    // Ignore
  }
  return {};
}

export async function POST(req: Request) {
  const isAdmin = await verifyAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    
    // Collect files from "files", "file", or "files[]"
    const files: File[] = [];
    for (const key of ["files", "file", "files[]"]) {
      const entries = formData.getAll(key);
      for (const entry of entries) {
        if (entry instanceof File && entry.size > 0) {
          files.push(entry);
        }
      }
    }

    if (files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const MAX_SIZE = 100 * 1024 * 1024; // 100MB per file
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!existsSync(uploadDir)) {
      await fs.mkdir(uploadDir, { recursive: true });
    }

    // Check if Cloudinary is configured with real credentials
    const isCloudinaryConfigured =
      Boolean(process.env.CLOUDINARY_API_KEY) &&
      process.env.CLOUDINARY_API_KEY !== "123456789012345" &&
      Boolean(process.env.CLOUDINARY_API_SECRET) &&
      process.env.CLOUDINARY_API_SECRET !== "mock_secret" &&
      Boolean(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) &&
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME !== "demo";

    const uploadResults: Array<{
      url: string;
      publicId: string;
      type: "PHOTO" | "VIDEO";
      originalName: string;
      size: number;
      width?: number;
      height?: number;
      position?: string;
      aspect?: string;
    }> = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (file.size > MAX_SIZE) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds the 100MB limit.` },
          { status: 400 }
        );
      }

      const mimeType = file.type || "";
      const isVideo =
        mimeType.startsWith("video/") ||
        /\.(mp4|webm|mov|mkv|avi|m4v|ogv)$/i.test(file.name);
      const isImage =
        mimeType.startsWith("image/") ||
        /\.(jpg|jpeg|png|webp|gif|svg|avif|bmp)$/i.test(file.name);

      if (!isVideo && !isImage) {
        return NextResponse.json(
          { error: `File "${file.name}" is not a supported image or video format.` },
          { status: 400 }
        );
      }

      const mediaType: "PHOTO" | "VIDEO" = isVideo ? "VIDEO" : "PHOTO";
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      let savedUrl: string | null = null;
      let savedPublicId: string | null = null;

      if (isCloudinaryConfigured) {
        try {
          const { cloudinary } = await import("@/lib/cloudinary");
          const cldRes = await new Promise<{ secure_url?: string; public_id?: string }>(
            (resolve, reject) => {
              const stream = cloudinary.uploader.upload_stream(
                {
                  resource_type: isVideo ? "video" : "image",
                  folder: isVideo ? "studio/videos" : "studio/photos",
                },
                (error, result) => {
                  if (error) reject(error);
                  else resolve(result || {});
                }
              );
              stream.end(buffer);
            }
          );

          if (cldRes?.secure_url && cldRes?.public_id) {
            savedUrl = cldRes.secure_url;
            savedPublicId = cldRes.public_id;
          }
        } catch (cldErr) {
          console.warn(`Cloudinary upload failed for ${file.name}, falling back to local:`, cldErr);
        }
      }

      // Local storage fallback / default
      if (!savedUrl || !savedPublicId) {
        const timestamp = Date.now();
        const rand = Math.random().toString(36).substring(2, 6);
        const ext = path.extname(file.name) || (isVideo ? ".mp4" : ".jpg");
        const safeBase = path
          .basename(file.name, ext)
          .replace(/[^a-zA-Z0-9_-]/g, "_")
          .slice(0, 40);
        const uniqueFileName = `${safeBase || "upload"}_${timestamp}_${rand}${ext.toLowerCase()}`;
        const destinationPath = path.join(uploadDir, uniqueFileName);

        await fs.writeFile(destinationPath, buffer);

        savedUrl = `/uploads/${uniqueFileName}`;
        savedPublicId = `local_${uniqueFileName}`;
      }

      const dims = !isVideo ? parseDimensions(buffer) : {};
      const isPortrait = Boolean(dims.width && dims.height && dims.height > dims.width);

      uploadResults.push({
        url: savedUrl,
        publicId: savedPublicId,
        type: mediaType,
        originalName: file.name,
        size: file.size,
        width: dims.width,
        height: dims.height,
        position: isPortrait ? "top" : "center",
        aspect: isPortrait ? "portrait" : "landscape",
      });
    }

    return NextResponse.json({
      files: uploadResults,
      count: uploadResults.length,
      // Convenience properties for single upload compatibility
      url: uploadResults[0]?.url,
      publicId: uploadResults[0]?.publicId,
      type: uploadResults[0]?.type,
    });
  } catch (err) {
    console.error("Upload handler error:", err);
    return NextResponse.json(
      { error: "Failed to process upload request." },
      { status: 500 }
    );
  }
}

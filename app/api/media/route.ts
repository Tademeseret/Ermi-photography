import { NextResponse } from "next/server";
import { getMediaList, addMedia, addManyMedia } from "@/lib/store";
import { verifyAdminSession } from "@/lib/auth";

export async function GET() {
  const media = await getMediaList();
  return NextResponse.json(media, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}

export async function POST(req: Request) {
  const isAdmin = await verifyAdminSession();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    // Support batch addition of multiple media items
    if (Array.isArray(body)) {
      if (body.length === 0) {
        return NextResponse.json({ error: "No media items provided" }, { status: 400 });
      }

      const validItems = body
        .filter((item: any) => item && item.url && item.publicId && item.category)
        .map((item: any) => ({
          url: item.url,
          publicId: item.publicId,
          type: (item.type || "PHOTO") as "PHOTO" | "VIDEO",
          category: item.category,
          caption: item.captionEn || item.caption || undefined,
          captionEn: item.captionEn || item.caption || undefined,
          captionAm: item.captionAm || undefined,
          featured: Boolean(item.featured),
          width: item.width || undefined,
          height: item.height || undefined,
          fit: item.fit || undefined,
          position: item.position || (item.category === "WEDDINGS" || item.category === "STUDIO_PORTRAITS" ? "top" : undefined),
          aspect: item.aspect || undefined,
        }));

      if (validItems.length === 0) {
        return NextResponse.json({ error: "No valid media items provided" }, { status: 400 });
      }

      const created = await addManyMedia(validItems);
      return NextResponse.json(created, { status: 201 });
    }

    // Single item creation
    const { url, publicId, type, category, caption, captionEn, captionAm, featured, width, height, fit, position, aspect } = body;

    if (!url || !publicId || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const newMedia = await addMedia({
      url,
      publicId,
      type: type || "PHOTO",
      category,
      caption: captionEn || caption || undefined,
      captionEn: captionEn || caption || undefined,
      captionAm: captionAm || undefined,
      featured: Boolean(featured),
      width: width || undefined,
      height: height || undefined,
      fit: fit || undefined,
      position: position || (category === "WEDDINGS" || category === "STUDIO_PORTRAITS" ? "top" : undefined),
      aspect: aspect || undefined,
    });

    return NextResponse.json(newMedia, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to add media item(s)" }, { status: 500 });
  }
}

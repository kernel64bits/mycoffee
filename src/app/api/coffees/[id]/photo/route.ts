import { getPhoto } from "@/features/coffees/queries";
import { getSession } from "@/server/auth/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  // Not requireSession: it redirects to the sign-in page, and an image request wants a 401.
  if (!(await getSession())) return new Response(null, { status: 401 });

  const query = new URL(request.url).searchParams;
  const photo = await getPhoto((await params).id, query.get("size") === "thumb" ? "thumb" : "full");
  if (!photo) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(photo.bytes), {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(photo.bytes.length),
      // A URL naming the current version never changes; anything else is checked again each time.
      "Cache-Control": query.get("v") === photo.version ? "private, max-age=31536000, immutable" : "private, no-cache",
    },
  });
}

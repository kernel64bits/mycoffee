import { logoImage } from "@/components/logo-image";

// Manifest icons, generated at build time. Public on purpose: the phone fetches them without a session.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ size: "192" }, { size: "512" }];
}

export async function GET(_request: Request, { params }: { params: Promise<{ size: string }> }) {
  return logoImage(Number((await params).size));
}

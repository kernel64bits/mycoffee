import { ImageResponse } from "next/og";
import { logoSvg } from "./logo-mark";

// PNG of the mark, for the home screen icons.
export function logoImage(size: number) {
  const source = `data:image/svg+xml;base64,${Buffer.from(logoSvg()).toString("base64")}`;
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    <img src={source} width={size} height={size} />,
    { width: size, height: size },
  );
}

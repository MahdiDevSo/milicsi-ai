import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";

export const alt = "Milicsi AI workspace";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: 90,
        background: BRAND.colors.navy,
        color: BRAND.colors.white,
      }}
    >
      <div
        style={{
          display: "flex",
          color: BRAND.colors.green,
          fontSize: 36,
          fontWeight: 700,
        }}
      >
        {BRAND.name}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginTop: 45,
          fontSize: 76,
          fontWeight: 700,
          lineHeight: 1.12,
        }}
      >
        <span>Chat. Create.</span>
        <span style={{ color: BRAND.colors.green }}>Explore more.</span>
      </div>

      <div
        style={{
          display: "flex",
          marginTop: 40,
          fontSize: 25,
          color: "#D5E1E9",
        }}
      >
        AI Chat · Image Generation · Image Editing
      </div>
    </div>,
    size,
  );
}

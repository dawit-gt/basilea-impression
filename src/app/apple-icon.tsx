import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#131416",
          color: "#d0b050",
          fontSize: 120,
          fontFamily: "serif",
          fontWeight: 700,
        }}
      >
        B
      </div>
    ),
    size,
  );
}
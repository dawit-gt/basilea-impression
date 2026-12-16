import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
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
          fontSize: 44,
          fontFamily: "serif",
          fontWeight: 700,
          border: "3px solid #d0b050",
        }}
      >
        B
      </div>
    ),
    size,
  );
}
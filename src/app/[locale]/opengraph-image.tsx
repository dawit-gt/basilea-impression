import { ImageResponse } from "next/og";

export const alt = "Basilea Impressions";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#131416",
          color: "#d0b050",
          fontFamily: "serif",
        }}
      >
        <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: 8 }}>
          BASILEA
        </div>
        <div style={{ fontSize: 34, letterSpacing: 18, color: "#a9a59b", marginTop: 8 }}>
          IMPRESSIONS
        </div>
        <div style={{ width: 160, height: 2, background: "#d0b050", margin: "44px 0 28px" }} />
        <div style={{ fontSize: 34, color: "#f4f1ea" }}>
          Architecture &amp; Interior Design · Addis Ababa
        </div>
      </div>
    ),
    size,
  );
}
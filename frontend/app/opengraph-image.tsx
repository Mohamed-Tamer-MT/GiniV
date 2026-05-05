import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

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
          justifyContent: "space-between",
          padding: "52px",
          background:
            "radial-gradient(circle at top left, rgba(248, 155, 114, 0.26), transparent 30%), linear-gradient(160deg, #101a32 0%, #1d2f57 100%)",
          color: "#F6EFE7",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "22px",
          }}
        >
          <div
            style={{
              width: "96px",
              height: "96px",
              borderRadius: "30px",
              background: "linear-gradient(150deg, #162544 0%, #243C72 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 24px 64px rgba(0,0,0,0.28)",
            }}
          >
            <div
              style={{
                color: "#F6EFE7",
                fontSize: "42px",
                fontWeight: 700,
              }}
            >
              gV
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: "54px", fontWeight: 700 }}>giniV</div>
            <div style={{ fontSize: "22px", opacity: 0.72 }}>
              AI-native photo and video platform
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "820px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.16)",
              padding: "10px 18px",
              fontSize: "18px",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              opacity: 0.74,
            }}
          >
            Premium creator frontend
          </div>
          <div
            style={{
              fontSize: "68px",
              lineHeight: 1,
              letterSpacing: "-0.06em",
              fontWeight: 700,
            }}
          >
            Media-first publishing with a future-ready AI discovery foundation.
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              opacity: 0.8,
            }}
          >
            Next.js App Router, typed contracts, resilient auth, premium feed UX, and a
            brand system built for a serious product launch.
          </div>
        </div>
      </div>
    ),
    size,
  );
}

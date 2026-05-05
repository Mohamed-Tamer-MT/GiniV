import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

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
          background: "linear-gradient(160deg, #162544 0%, #243C72 100%)",
          borderRadius: 44,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 112,
            height: 112,
            borderRadius: 34,
            background: "rgba(255,255,255,0.06)",
            color: "#F6EFE7",
            fontSize: 62,
            fontWeight: 700,
          }}
        >
          gV
        </div>
      </div>
    ),
    size,
  );
}

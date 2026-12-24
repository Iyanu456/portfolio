import { ImageResponse } from "next/og";
import { resolveCardMetadataName } from "@/lib/christmas";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const displayName = resolveCardMetadataName(name) || "You";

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
          background: "radial-gradient(circle at 50% 25%, #1d5736 0%, #0d2b1b 55%, #071910 100%)",
          color: "#fffdf8",
          padding: "56px",
          position: "relative",
        }}
      >
        {/* Outer gold frame */}
        <div
          style={{
            position: "absolute",
            inset: "28px",
            border: "2px solid rgba(245, 198, 99, 0.55)",
            borderRadius: "28px",
            display: "flex",
          }}
        />
        {/* Inner gift badge */}
        <div
          style={{
            display: "flex",
            padding: "10px 26px",
            borderRadius: "999px",
            background: "rgba(193, 30, 50, 0.92)",
            border: "1px solid rgba(245, 198, 99, 0.7)",
            color: "#fff8eb",
            fontSize: "20px",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            marginBottom: "28px",
          }}
        >
          Merry Christmas
        </div>

        <div
          style={{
            display: "flex",
            fontSize: "76px",
            fontWeight: 700,
            textAlign: "center",
            lineHeight: 1.08,
            color: "#fffdf8",
          }}
        >
          A gift for {displayName}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: "24px",
            fontSize: "28px",
            color: "#f5c663",
          }}
        >
          Tap to unwrap your digital Christmas card from Iyanu
        </div>
      </div>
    ),
    { ...size }
  );
}

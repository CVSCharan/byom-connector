import { ImageResponse } from "next/og";

export const alt = "BYOM Connector — Your models. Your keys. Your rules.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px 88px",
          background: "linear-gradient(135deg, #08090D 0%, #111322 100%)",
          color: "#F4F4F5",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28, marginBottom: 32 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 24,
              background: "#0C0D12",
              border: "2px solid rgba(139, 92, 246, 0.35)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 48,
              fontWeight: 800,
              color: "#22D3EE",
            }}
          >
            B
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 56, fontWeight: 800, letterSpacing: "-0.02em" }}>
              BYOM Connector
            </div>
            <div style={{ fontSize: 22, color: "#8D8FA9" }}>by cvsthra</div>
          </div>
        </div>
        <div style={{ fontSize: 34, fontWeight: 600, color: "#22D3EE", marginBottom: 20 }}>
          Your models. Your keys. Your rules.
        </div>
        <div style={{ fontSize: 24, color: "#8D8FA9", maxWidth: 920, lineHeight: 1.4 }}>
          Connect your OpenAI-compatible /v1 endpoint to Google Antigravity via agy-byom. Discover
          compatible models, test tool-calling, and sync them locally.
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}

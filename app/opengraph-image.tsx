import { ImageResponse } from "next/og";

// Static social-share card. Mirrors the site's aesthetic (off-white ground,
// black all-caps type, a terminal-output label) without using any name or
// employer/product name, per the content guardrails.
export const alt = "Full-stack engineer, frontend and AI interfaces.";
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
          justifyContent: "space-between",
          background: "#f4f4f4",
          color: "#111111",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 28,
          }}
        >
          <div
            style={{
              fontSize: 14,
              letterSpacing: 3,
              textTransform: "uppercase",
              fontFamily: "monospace",
            }}
          >
            FRONT-END FOCUSED FULL-STACK ENGINEER · AI &amp; WORKFLOW INTERFACES
          </div>
          <div
            style={{
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: -1,
              textTransform: "uppercase",
              maxWidth: 1000,
            }}
          >
            GENERATIVE UI IS STILL &quot;EXPERIMENTAL&quot; IN MOST SDKS. I&apos;VE
            RUN IT IN PRODUCTION SINCE 2023.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 22,
            letterSpacing: 2,
            textTransform: "uppercase",
            fontFamily: "monospace",
            borderTop: "2px solid #111111",
            paddingTop: 24,
          }}
        >
          <span>STREAMPARSER · SHIPPED TO PRODUCTION, 2023</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

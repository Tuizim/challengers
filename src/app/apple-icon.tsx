import { ImageResponse } from "next/og";

// Ícone da tela inicial (iOS). Mesmo desenho do icon.svg, em PNG.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0d0c0b" }}>
        <svg width="150" height="150" viewBox="72 72 368 368">
          <polygon points="256,72 415,164 415,348 256,440 97,348 97,164" fill="#f6b93b" />
          <polygon points="256,164 336,210 336,302 256,348 176,302 176,210" fill="#0d0c0b" />
          <polygon points="256,218 289,237 289,275 256,294 223,275 223,237" fill="#ff6a45" />
        </svg>
      </div>
    ),
    size,
  );
}

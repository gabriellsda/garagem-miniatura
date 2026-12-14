import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Garagem Miniatura — Hot Wheels e Matchbox 1:64";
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
          justifyContent: "center",
          background: "#141418",
          color: "#fbf7ef",
          padding: "72px",
        }}
      >
        <div style={{ width: 160, height: 8, background: "#f5c400" }} />
        <div
          style={{
            marginTop: 28,
            fontSize: 28,
            letterSpacing: 8,
            textTransform: "uppercase",
            color: "#f5c400",
          }}
        >
          Garagem Miniatura
        </div>
        <div style={{ marginTop: 16, fontSize: 72, fontWeight: 700, lineHeight: 0.95 }}>
          Hot Wheels e Matchbox 1:64
        </div>
        <div style={{ marginTop: 28, fontSize: 28, color: "#fbf7efcc", maxWidth: 820 }}>
          Miniaturas com pagamento protegido. Veja o catálogo.
        </div>
      </div>
    ),
    size,
  );
}

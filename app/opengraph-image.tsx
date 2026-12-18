import { ImageResponse } from "next/og";
import { COSMOS_COLORS } from "@/lib/design/tokens";

export const alt = "Cosmos — Observatório Interativo com Dados da NASA";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: COSMOS_COLORS.night,
        color: COSMOS_COLORS.text,
        padding: "64px 72px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        border: `1px solid ${COSMOS_COLORS.line}`,
      }}
    >
      {/* Topo: marca geométrica + classificação */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: `1px solid ${COSMOS_COLORS.line}`,
          paddingBottom: "28px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none">
            <path
              d="M20.25 9.94A8.5 8.5 0 1 1 15.46 4.23"
              stroke={COSMOS_COLORS.text}
              strokeWidth="1.85"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="2.6" fill={COSMOS_COLORS.text} />
            <circle
              cx="18.51"
              cy="6.54"
              r="2.1"
              fill={COSMOS_COLORS.ignition}
            />
          </svg>
          <span
            style={{
              fontSize: "28px",
              fontWeight: 600,
              letterSpacing: "0.06em",
            }}
          >
            COSMOS
          </span>
        </div>

        <span
          style={{
            fontSize: "18px",
            color: COSMOS_COLORS.textMuted,
            letterSpacing: "0.08em",
          }}
        >
          OBS / NASA
        </span>
      </div>

      {/* Centro: título editorial */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          maxWidth: "900px",
        }}
      >
        <span
          style={{
            fontSize: "58px",
            fontWeight: 600,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: COSMOS_COLORS.text,
          }}
        >
          O universo explicado a partir de medições reais.
        </span>
        <span
          style={{
            fontSize: "24px",
            lineHeight: 1.45,
            color: COSMOS_COLORS.textMuted,
          }}
        >
          Sistema Solar em 3D, painel diário de astronomia, catálogo de
          exoplanetas e quiz de habitabilidade com dados abertos da NASA.
        </span>
      </div>

      {/* Rodapé técnico */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: `1px solid ${COSMOS_COLORS.line}`,
          paddingTop: "24px",
          fontSize: "17px",
          color: COSMOS_COLORS.textMuted,
        }}
      >
        <span>APOD · NeoWs · DONKI · NASA Exoplanet Archive</span>
        <span style={{ color: COSMOS_COLORS.ignition }}>
          Observatório Educativo
        </span>
      </div>
    </div>,
    {
      ...size,
    }
  );
}

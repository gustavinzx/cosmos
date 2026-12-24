import { ImageResponse } from "next/og";
import { buildPublicCacheHeaders } from "@/lib/api/rate-limit";
import { COSMOS_COLORS } from "@/lib/design/tokens";
import {
  CONTENT_CLASS_LABELS,
  ENCYCLOPEDIA_CATEGORY_LABELS,
  getEncyclopediaEntryBySlug,
} from "@/lib/encyclopedia";

const SIZE = { width: 1200, height: 630 };

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const entry = getEncyclopediaEntryBySlug(slug);

  const title = entry?.titlePt ?? "Enciclopédia Espacial";
  const subtitle = entry?.subtitle ?? "Catálogo público verificado · Cosmos";
  const categoryLabel = entry
    ? ENCYCLOPEDIA_CATEGORY_LABELS[entry.category]
    : "Acervo Oficial";
  const classLabel = entry
    ? CONTENT_CLASS_LABELS[entry.contentClass]
    : "Referência";
  const keyMetric = entry?.keyMetric ?? "437 verbetes com fonte HTTPS";
  const sourceName = entry?.source.name ?? "NASA · ESA · IAU · AEB/INPE";

  const headers = buildPublicCacheHeaders(86400, 604800);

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
        padding: "56px 68px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        border: `8px solid ${COSMOS_COLORS.ink}`,
      }}
    >
      {/* Topo */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: `3px solid ${COSMOS_COLORS.line}`,
          paddingBottom: "24px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
            <path
              d="M20.25 9.94A8.5 8.5 0 1 1 15.46 4.23"
              stroke={COSMOS_COLORS.text}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="2.6" fill={COSMOS_COLORS.text} />
            <circle cx="18.51" cy="6.54" r="2.2" fill={COSMOS_COLORS.sunGold} />
          </svg>
          <span
            style={{
              fontSize: "26px",
              fontWeight: 700,
              letterSpacing: "0.06em",
            }}
          >
            COSMOS
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span
            style={{
              backgroundColor: COSMOS_COLORS.sunGold,
              color: COSMOS_COLORS.ink,
              fontSize: "16px",
              fontWeight: 700,
              padding: "6px 14px",
              borderRadius: "8px",
            }}
          >
            {categoryLabel}
          </span>
          <span
            style={{
              backgroundColor: COSMOS_COLORS.surface,
              color: COSMOS_COLORS.coldData,
              fontSize: "16px",
              fontWeight: 600,
              padding: "6px 14px",
              borderRadius: "8px",
              border: `2px solid ${COSMOS_COLORS.line}`,
            }}
          >
            {classLabel}
          </span>
        </div>
      </div>

      {/* Centro */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "18px",
          maxWidth: "1000px",
        }}
      >
        <span
          style={{
            fontSize: title.length > 36 ? "48px" : "58px",
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: "-0.025em",
            color: COSMOS_COLORS.text,
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontSize: "24px",
            fontWeight: 600,
            color: COSMOS_COLORS.sunGold,
          }}
        >
          {subtitle}
        </span>
        <div
          style={{
            display: "flex",
            marginTop: "8px",
            padding: "14px 20px",
            backgroundColor: COSMOS_COLORS.surface,
            borderRadius: "12px",
            border: `2px solid ${COSMOS_COLORS.lineStrong}`,
            color: COSMOS_COLORS.coldData,
            fontSize: "22px",
            fontWeight: 700,
            alignSelf: "flex-start",
          }}
        >
          {keyMetric}
        </div>
      </div>

      {/* Rodapé */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: `3px solid ${COSMOS_COLORS.line}`,
          paddingTop: "20px",
          fontSize: "18px",
          color: COSMOS_COLORS.textMuted,
        }}
      >
        <span>Fonte: {sourceName}</span>
        <span style={{ color: COSMOS_COLORS.ignition, fontWeight: 700 }}>
          Enciclopédia Pública · Sem Login
        </span>
      </div>
    </div>,
    {
      ...SIZE,
      status: entry ? 200 : 404,
      headers,
    }
  );
}

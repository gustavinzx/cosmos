import { NextResponse } from "next/server";
import { getLiveIssTelemetry } from "@/lib/space/live-apis";

export async function GET() {
  try {
    const data = await getLiveIssTelemetry();
    return NextResponse.json(
      { ok: true, data },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, max-age=5, stale-while-revalidate=15",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "ISS_UNAVAILABLE",
          message:
            "Não foi possível obter a posição em tempo real da ISS agora.",
        },
      },
      { status: 503 }
    );
  }
}

import { NextResponse } from "next/server";
import { getUpcomingLaunches } from "@/lib/space/live-apis";

export async function GET() {
  try {
    const data = await getUpcomingLaunches();
    return NextResponse.json(
      { ok: true, data },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, max-age=900, stale-while-revalidate=1800",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "LAUNCHES_UNAVAILABLE",
          message:
            "Agenda de lançamentos temporariamente indisponível na Launch Library 2.",
        },
      },
      { status: 503 }
    );
  }
}

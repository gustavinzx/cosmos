import { connection, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface LeaderboardEntry {
  posicao: number;
  nickname: string;
  nivel: string;
  pontos_totais: number;
  melhor_sequencia: number;
}

export async function GET() {
  await connection();

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      ok: true,
      entries: [] satisfies LeaderboardEntry[],
    });
  }

  const { data, error } = await supabase.rpc("get_quiz_leaderboard", {
    limit_count: 20,
  });

  if (error) {
    return NextResponse.json(
      { ok: false, error: "Não foi possível carregar o ranking agora." },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    entries: (data ?? []) as LeaderboardEntry[],
  });
}

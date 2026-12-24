import { connection, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export interface LeaderboardEntry {
  posicao: number;
  nickname: string;
  nivel: string;
  pontos_totais: number;
  melhor_sequencia: number;
}

export async function GET() {
  await connection();

  // `get_quiz_leaderboard` é restrita a `service_role` e retorna apenas perfis
  // com `ranking_opt_in = true`, sem IDs nem e-mails.
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({
      ok: true,
      optInOnly: true,
      entries: [] satisfies LeaderboardEntry[],
    });
  }

  const { data, error } = await admin.rpc("get_quiz_leaderboard", {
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
    optInOnly: true,
    entries: (data ?? []) as LeaderboardEntry[],
  });
}

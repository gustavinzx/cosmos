import { connection, NextResponse } from "next/server";
import { getExoplanetsCatalog } from "@/lib/nasa/services";
import { selectBalancedQuizRound } from "@/lib/quiz/round-builder";
import { QUIZ_SCORING_RULES } from "@/lib/quiz/scoring";

export async function GET() {
  await connection();

  try {
    const catalog = await getExoplanetsCatalog();
    const planets = selectBalancedQuizRound(
      catalog,
      QUIZ_SCORING_RULES.roundSize
    );

    if (planets.length < QUIZ_SCORING_RULES.roundSize) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Não há exoplanetas suficientes disponíveis no momento para montar uma rodada.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      planets,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Não foi possível carregar exoplanetas da NASA para iniciar a rodada.",
      },
      { status: 502 }
    );
  }
}

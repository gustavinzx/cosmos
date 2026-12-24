import { NextResponse } from "next/server";
import { createSlidingWindowLimiter } from "@/lib/api/rate-limit";
import { validateMinigameSubmission } from "@/lib/study/minigame-scoring";

const limiter = createSlidingWindowLimiter({
  maxRequests: 30,
  windowMs: 60_000,
});

export async function POST(request: Request) {
  const fwd = request.headers.get("x-forwarded-for") ?? "local";
  const bucketKey = fwd.split(",")[0]?.trim() || "local";
  const decision = limiter.check(bucketKey);

  if (!decision.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Muitas tentativas em sequência. Aguarde alguns segundos.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(decision.retryAfterSec) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "JSON inválido." },
      { status: 400 }
    );
  }

  const result = validateMinigameSubmission(body);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      verified: result.value,
    },
    { status: 200 }
  );
}

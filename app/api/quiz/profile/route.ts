import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const NicknameSchema = z.object({
  nickname: z
    .string()
    .trim()
    .min(2, "O apelido deve ter pelo menos 2 caracteres.")
    .max(24, "O apelido deve ter no máximo 24 caracteres.")
    .regex(
      /^[A-Za-zÀ-ÿ0-9_.\- ]+$/,
      "Use apenas letras, números, espaços, ponto, hífen ou sublinhado."
    ),
});

export async function PATCH(request: Request) {
  await connection();

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Supabase não configurado." },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { ok: false, error: "É necessário estar autenticado." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Dados inválidos." },
      { status: 400 }
    );
  }

  const parsed = NicknameSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Apelido inválido.",
      },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      { id: user.id, nickname: parsed.data.nickname },
      { onConflict: "id" }
    )
    .select("nickname")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        {
          ok: false,
          error: "Este apelido já está em uso. Escolha outro nome.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Não foi possível atualizar seu apelido." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, nickname: data.nickname });
}

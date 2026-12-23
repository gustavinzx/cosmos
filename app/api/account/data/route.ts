import { connection, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Exclusão imediata dos dados do titular autenticado (LGPD).
 * Remove registros próprios em todas as tabelas do aplicativo e, quando
 * `SUPABASE_SERVICE_ROLE_KEY` está configurada no servidor, remove também
 * a conta em `auth.users`.
 */
export async function DELETE() {
  await connection();

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Supabase não configurado neste ambiente." },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { ok: false, error: "É necessário estar autenticado para apagar dados." },
      { status: 401 }
    );
  }

  const uid = user.id;

  // 1. Remove registros vinculados ao usuário respeitando RLS
  const deletions = [
    supabase.from("room_answers").delete().eq("user_id", uid),
    supabase.from("room_blocks").delete().eq("blocker_user_id", uid),
    supabase.from("reports").delete().eq("reporter_user_id", uid),
    supabase.from("room_members").delete().eq("user_id", uid),
    supabase.from("rooms").delete().eq("host_user_id", uid),
    supabase.from("quiz_attempts").delete().eq("user_id", uid),
    supabase.from("user_progress").delete().eq("user_id", uid),
    supabase.from("profiles").delete().eq("id", uid),
  ];

  const results = await Promise.all(deletions);
  const failed = results.find((r) => r.error);
  if (failed?.error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Não foi possível apagar todos os dados agora. Tente novamente.",
      },
      { status: 500 }
    );
  }

  // 2. Se o cliente admin estiver configurado, remove também a conta em auth.users
  let authDeleted = false;
  const admin = createSupabaseAdminClient();
  if (admin) {
    const { error: adminError } = await admin.auth.admin.deleteUser(uid);
    if (!adminError) {
      authDeleted = true;
    }
  }

  // 3. Encerra a sessão atual
  await supabase.auth.signOut();

  return NextResponse.json({
    ok: true,
    authDeleted,
    message: authDeleted
      ? "Sua conta e todos os seus dados no servidor foram apagados."
      : "Seus dados de perfil, progresso e salas foram apagados e sua sessão foi encerrada. Para excluir o registro de autenticação por completo, configure SUPABASE_SERVICE_ROLE_KEY no servidor.",
  });
}

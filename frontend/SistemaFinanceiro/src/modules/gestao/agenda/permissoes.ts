// Quem usa a agenda da equipe: só coordenação e administrativo (decisão do
// usuário, 2026-12-01). O backend aplica a mesma lista em /api/compromissos
// (PERFIS_AGENDA em backend/src/modules/gestao/perfis-gestao.ts).
import type { Perfil } from "@/types/financeiro"

export const PERFIS_AGENDA: readonly Perfil[] = ["coordenador", "administrativo"]

export function podeAcessarAgenda(perfil: Perfil | undefined): boolean {
  return perfil !== undefined && PERFIS_AGENDA.includes(perfil)
}

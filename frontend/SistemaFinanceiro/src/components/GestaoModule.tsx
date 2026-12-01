import { useLayoutEffect } from "react"
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom"
import mdcaLogo from "@/imports/logo-mdca.png"
import { useAuth } from "@/context/AuthContext"
import GestaoDashboard from "@/components/GestaoDashboard"
import AgendaPage from "@/modules/gestao/agenda/AgendaPage"
import AtividadesPage from "@/modules/gestao/atividades/AtividadesPage"
import AtividadeDetalhePage from "@/modules/gestao/atividades/AtividadeDetalhePage"
import EducandoDetalhePage from "@/modules/gestao/educandos/EducandoDetalhePage"
import EducandoNovoPage from "@/modules/gestao/educandos/EducandoNovoPage"
import EducandosPage from "@/modules/gestao/educandos/EducandosPage"
import ProjetosPage from "@/modules/gestao/projetos/ProjetosPage"
import UsuariosPage from "@/modules/gestao/usuarios/UsuariosPage"
import {
  podeGerenciarUsuarios,
  rotuloPerfilGestao,
} from "@/modules/gestao/usuarios/model"
import { podeAcessarModulo } from "@/lib/moduloDestino"
import { podeAcessarAgenda } from "@/modules/gestao/agenda/permissoes"
import {
  garantirDonoDosRascunhos,
  limparRascunhosGestao,
} from "@/modules/gestao/educandos/useRascunho"

const menu = [
  { label: "Dashboard", to: "/gestao", habilitado: true },
  { label: "Educandos", to: "/gestao/educandos", habilitado: true },
  { label: "Atividades e Frequência", to: "/gestao/atividades", habilitado: true },
  { label: "Agenda", to: "/gestao/agenda", habilitado: true },
  { label: "Projetos, Serviços e Programas", to: "/gestao/projetos", habilitado: true },
] as const

// Só a coordenação gerencia usuários: o item não aparece para os demais.
const itemUsuarios = { label: "Usuários", to: "/gestao/usuarios", habilitado: true } as const

function iniciais(nome: string): string {
  return (
    nome
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte[0]?.toUpperCase() ?? "")
      .join("") || "?"
  )
}

export default function GestaoModule() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  // Agenda só para coordenação e administrativo; Usuários só coordenação.
  const menuDoPerfil = podeAcessarAgenda(user?.perfil)
    ? menu
    : menu.filter((item) => item.to !== "/gestao/agenda")
  const itensMenu = podeGerenciarUsuarios(user?.perfil)
    ? [...menuDoPerfil, itemUsuarios]
    : menuDoPerfil

  // Efeito de layout: roda antes dos efeitos das telas filhas, que leem os
  // rascunhos. Assim um usuário nunca vê o rascunho deixado por outro.
  useLayoutEffect(() => {
    garantirDonoDosRascunhos(user?.id)
  }, [user?.id])

  const sair = () => {
    limparRascunhosGestao()
    logout()
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="bg-[#0f1e3d] text-white sticky top-0 z-50">
        <div className="max-w-screen-xl mx-auto px-6">
          <div className="min-h-14 flex flex-wrap items-center gap-4 py-2">
            <div className="flex items-center gap-2 mr-auto">
              <img
                src={mdcaLogo}
                alt="MDCA"
                className="w-8 h-8 rounded-full object-contain bg-white"
              />
              <span className="font-serif text-lg leading-none tracking-tight">
                Gestão MDCA
              </span>
              <span className="text-xs text-[#0e7e6e] font-mono uppercase tracking-widest ml-1">
                Sistema
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-medium text-white/90">
                  {user?.nome}
                </p>
                <p className="text-[10px] text-white/40">
                  {user ? rotuloPerfilGestao[user.perfil] : ""}
                </p>
              </div>
              <div
                className="w-7 h-7 rounded-full bg-[#0e7e6e]/30 flex items-center justify-center text-xs font-semibold text-[#48c5af]"
                title={user?.nome}
              >
                {user ? iniciais(user.nome) : "?"}
              </div>
              {podeAcessarModulo("financeiro", user?.perfil) && (
                <Link
                  to="/financeiro"
                  className="text-xs text-white/60 hover:text-white hover:bg-white/5 rounded px-2 py-1 transition-colors"
                >
                  Ir para Financeiro
                </Link>
              )}
              <button
                type="button"
                onClick={sair}
                className="text-xs text-white/60 hover:text-white hover:bg-white/5 rounded px-2 py-1 transition-colors cursor-pointer"
              >
                Sair
              </button>
            </div>
          </div>

          <nav
            className="flex items-center gap-1 overflow-x-auto pb-2"
            aria-label="Navegação da Gestão"
          >
            {itensMenu.map((item) =>
              item.habilitado ? (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`shrink-0 px-4 py-1.5 rounded text-sm font-medium transition-colors ${
                    (
                      item.to === "/gestao"
                        ? pathname === "/gestao" || pathname === "/gestao/"
                        : pathname.startsWith(item.to)
                    )
                      ? "bg-white/10 text-white"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  disabled
                  title="Disponível em uma próxima etapa da migração"
                  className="shrink-0 px-4 py-1.5 rounded text-sm font-medium text-white/45 cursor-not-allowed"
                >
                  {item.label}
                </button>
              ),
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-6 py-7">
        <Routes>
          <Route index element={<GestaoDashboard />} />
          <Route path="educandos" element={<EducandosPage />} />
          <Route path="educandos/novo" element={<EducandoNovoPage />} />
          <Route path="educandos/:id" element={<EducandoDetalhePage />} />
          <Route path="atividades" element={<AtividadesPage />} />
          <Route path="atividades/:id" element={<AtividadeDetalhePage />} />
          <Route
            path="agenda"
            element={
              podeAcessarAgenda(user?.perfil) ? (
                <AgendaPage />
              ) : (
                <Navigate to="/gestao" replace />
              )
            }
          />
          <Route path="projetos" element={<ProjetosPage />} />
          <Route path="usuarios" element={<UsuariosPage />} />
          <Route path="*" element={<Navigate to="/gestao" replace />} />
        </Routes>
      </main>
    </div>
  )
}

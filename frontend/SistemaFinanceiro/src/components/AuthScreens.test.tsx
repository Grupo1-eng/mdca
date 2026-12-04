import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { LoginScreen } from "./AuthScreens"

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({ login: vi.fn(), loading: false, error: null }),
}))

function painelLateral(modulo: "financeiro" | "gestao"): string {
  const html = renderToStaticMarkup(<LoginScreen modulo={modulo} />)
  const inicio = html.indexOf('data-painel-login="')
  expect(inicio).toBeGreaterThan(-1)
  return html.slice(inicio, html.indexOf("Entrar</h1>"))
}

describe("painel lateral do login", () => {
  it("mostra o Financeiro quando a opção é Financeiro", () => {
    const painel = painelLateral("financeiro")
    expect(painel).toContain('data-painel-login="financeiro"')
    expect(painel).toContain("Sistema Financeiro")
    expect(painel).toContain("fluxo de caixa")
    expect(painel).not.toContain("Gestão")
  })

  it("troca título, textos e cor quando a opção é Gestão", () => {
    const painel = painelLateral("gestao")
    expect(painel).toContain('data-painel-login="gestao"')
    expect(painel).toContain("Sistema Gestão")
    expect(painel).toContain("educandos")
    expect(painel).not.toContain("Financeiro")
    expect(painel).toContain("#1a3a6b")
  })
})

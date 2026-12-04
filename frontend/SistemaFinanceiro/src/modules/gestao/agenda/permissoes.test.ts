import { describe, expect, it } from "vitest"
import { podeAcessarAgenda } from "./permissoes"

describe("acesso à agenda", () => {
  it("só coordenação e administrativo", () => {
    expect(podeAcessarAgenda("coordenador")).toBe(true)
    expect(podeAcessarAgenda("administrativo")).toBe(true)
    expect(podeAcessarAgenda("tecnico_servico_social")).toBe(false)
    expect(podeAcessarAgenda("tecnico_psicologia")).toBe(false)
    expect(podeAcessarAgenda("educador")).toBe(false)
    expect(podeAcessarAgenda("coordenador_financeiro")).toBe(false)
    expect(podeAcessarAgenda(undefined)).toBe(false)
  })
})

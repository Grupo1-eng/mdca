import { describe, expect, it } from "vitest"
import {
  garantirDonoDosRascunhos,
  limparRascunhosGestao,
} from "./useRascunho"

function armazenamentoFalso(inicial: Record<string, string> = {}) {
  const dados = new Map(Object.entries(inicial))
  return {
    get length() {
      return dados.size
    },
    key: (i: number) => [...dados.keys()][i] ?? null,
    getItem: (chave: string) => dados.get(chave) ?? null,
    setItem: (chave: string, valor: string) => void dados.set(chave, valor),
    removeItem: (chave: string) => void dados.delete(chave),
    chaves: () => [...dados.keys()].sort(),
  }
}

describe("rascunhos da Gestão ao sair e ao trocar de usuário", () => {
  it("ao sair, apaga só os rascunhos da Gestão", () => {
    const armazenamento = armazenamentoFalso({
      "rascunho:gestao:evolucao:7": '{"registro":"texto sigiloso"}',
      "rascunho:gestao:encaminhamento:7": '{"destino":"CRAS"}',
      "rascunho:gestao:educando:novo": '{"nome":"Ana"}',
      "outra-coisa": "fica",
    })
    limparRascunhosGestao(armazenamento)
    expect(armazenamento.chaves()).toEqual(["outra-coisa"])
  })

  it("outro usuário entrando na mesma aba não herda o rascunho", () => {
    const armazenamento = armazenamentoFalso()
    garantirDonoDosRascunhos(1, armazenamento)
    armazenamento.setItem("rascunho:gestao:evolucao:7", '{"registro":"sigiloso"}')

    garantirDonoDosRascunhos(2, armazenamento)
    expect(armazenamento.getItem("rascunho:gestao:evolucao:7")).toBeNull()
    expect(armazenamento.getItem("rascunho:gestao:dono")).toBe("2")
  })

  it("o mesmo usuário mantém o próprio rascunho", () => {
    const armazenamento = armazenamentoFalso()
    garantirDonoDosRascunhos(1, armazenamento)
    armazenamento.setItem("rascunho:gestao:evolucao:7", '{"registro":"meu"}')

    garantirDonoDosRascunhos(1, armazenamento)
    expect(armazenamento.getItem("rascunho:gestao:evolucao:7")).toBe('{"registro":"meu"}')
  })

  it("rascunho sem dono registrado é apagado na primeira entrada", () => {
    const armazenamento = armazenamentoFalso({
      "rascunho:gestao:evolucao:7": '{"registro":"de antes"}',
    })
    garantirDonoDosRascunhos(3, armazenamento)
    expect(armazenamento.getItem("rascunho:gestao:evolucao:7")).toBeNull()
  })

  it("sem usuário ou sem sessionStorage, não faz nada", () => {
    const armazenamento = armazenamentoFalso({ "rascunho:gestao:x": "1" })
    garantirDonoDosRascunhos(undefined, armazenamento)
    expect(armazenamento.chaves()).toEqual(["rascunho:gestao:x"])
    expect(() => limparRascunhosGestao(null)).not.toThrow()
    expect(() => garantirDonoDosRascunhos(1, null)).not.toThrow()
  })
})

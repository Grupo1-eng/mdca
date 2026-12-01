import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type SetStateAction,
} from "react"

// Rascunhos da Gestão (cadastro do educando, atendimento, encaminhamento)
// ficam no sessionStorage da aba com este prefixo. Podem ter texto sigiloso,
// então não podem passar de um usuário para outro no mesmo computador.
export const PREFIXO_RASCUNHO_GESTAO = "rascunho:gestao:"
const CHAVE_DONO = `${PREFIXO_RASCUNHO_GESTAO}dono`

type Armazenamento = Pick<Storage, "length" | "key" | "getItem" | "setItem" | "removeItem">

function armazenamentoDaSessao(): Armazenamento | null {
  return typeof sessionStorage === "undefined" ? null : sessionStorage
}

// Apaga todos os rascunhos da Gestão. Chamado ao sair pelo botão da Gestão.
export function limparRascunhosGestao(
  armazenamento: Armazenamento | null = armazenamentoDaSessao(),
): void {
  if (!armazenamento) return
  const chaves: string[] = []
  for (let i = 0; i < armazenamento.length; i++) {
    const chave = armazenamento.key(i)
    if (chave?.startsWith(PREFIXO_RASCUNHO_GESTAO)) chaves.push(chave)
  }
  chaves.forEach((chave) => armazenamento.removeItem(chave))
}

// Cobre as outras saídas (o "Sair" do Financeiro, sessão expirada): ao entrar
// na Gestão, se os rascunhos guardados são de outro usuário, eles são apagados.
export function garantirDonoDosRascunhos(
  usuarioId: number | undefined,
  armazenamento: Armazenamento | null = armazenamentoDaSessao(),
): void {
  if (!armazenamento || usuarioId === undefined) return
  const dono = String(usuarioId)
  if (armazenamento.getItem(CHAVE_DONO) === dono) return
  limparRascunhosGestao(armazenamento)
  armazenamento.setItem(CHAVE_DONO, dono)
}

function lerRascunho<T>(chave: string, inicial: T): T {
  const salvo = sessionStorage.getItem(chave)
  if (!salvo) return inicial

  try {
    const valor = JSON.parse(salvo) as T
    if (valor && typeof valor === "object" && !Array.isArray(valor)) {
      return { ...inicial as object, ...valor as object } as T
    }
    return valor
  } catch {
    return inicial
  }
}

export function useRascunho<T>(chave: string, inicial: T) {
  const inicialRef = useRef(inicial)
  const [valor, setValor] = useState<T>(inicial)
  const primeiraGravacao = useRef(true)

  useEffect(() => {
    setValor(lerRascunho(chave, inicialRef.current))
    primeiraGravacao.current = true
  }, [chave])

  useEffect(() => {
    if (primeiraGravacao.current) {
      primeiraGravacao.current = false
      return
    }
    sessionStorage.setItem(chave, JSON.stringify(valor))
  }, [chave, valor])

  const atualizar = useCallback(
    (proximo: SetStateAction<T>) => setValor(proximo),
    [],
  )
  const limpar = useCallback(() => sessionStorage.removeItem(chave), [chave])

  return [valor, atualizar, limpar] as const
}

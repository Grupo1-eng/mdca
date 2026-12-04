import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';
import { CreateEducandoDto } from './dto/create-educando.dto';
import { UpdateEducandoDto } from './dto/update-educando.dto';
import { Perfil } from '../../auth/perfis.constants';
import { PERFIS_LISTAGEM_COMPLETA_EDUCANDOS } from '../perfis-gestao';
import { mesmaData, problemaFaixaEtaria } from './faixa-etaria';

// Vínculos ativos com iniciativas, do mais recente ao mais antigo. A tela
// usa o primeiro como vínculo principal.
const VINCULOS_ATIVOS = {
  where: { situacao: 'ativo' },
  orderBy: { dataIngresso: 'desc' },
  include: { projeto: { select: { id: true, nome: true, tipo: true } } },
} satisfies Prisma.Educando$educandoProjetosArgs;

// Listagem para educador e administrativo: sem documentos, saúde, renda,
// endereço ou família. A chamada e a lista usam só isto.
const LISTAGEM_REDUZIDA = {
  id: true,
  nome: true,
  situacaoAtual: true,
  educandoProjetos: VINCULOS_ATIVOS,
} satisfies Prisma.EducandoSelect;

@Injectable()
export class EducandosService {
  constructor(private readonly prisma: PrismaService) {}

  // Técnicos e coordenação recebem o cadastro inteiro; os demais perfis só
  // id, nome, situação e vínculos ativos (PERFIS_LISTAGEM_COMPLETA_EDUCANDOS).
  async listarTodos(
    organizacaoId: number,
    apenasAtivos = true,
    nome?: string,
    perfil?: string,
  ) {
    const completo =
      perfil !== undefined &&
      PERFIS_LISTAGEM_COMPLETA_EDUCANDOS.includes(perfil as Perfil);

    const where: Prisma.EducandoWhereInput = {
      organizacaoId,
      ...(apenasAtivos ? { situacaoAtual: 'ativo' } : {}),
      ...(nome ? { nome: { contains: nome, mode: 'insensitive' } } : {}),
    };

    if (completo) {
      return this.prisma.educando.findMany({
        where,
        include: { educandoProjetos: VINCULOS_ATIVOS },
        orderBy: { nome: 'asc' },
      });
    }

    return this.prisma.educando.findMany({
      where,
      select: LISTAGEM_REDUZIDA,
      orderBy: { nome: 'asc' },
    });
  }

  async buscarPorId(
    id: number,
    organizacaoId: number,
  ) {
    const educando = await this.prisma.educando.findFirst({
      where: {
        id,
        organizacaoId,
      },

      include: {
        responsaveis: true,

        educandoProjetos: VINCULOS_ATIVOS,

        tecnicoResponsavel: {
          select: {
            id: true,
            nome: true,
          },
        },
      },
    });

    if (!educando) {
      throw new NotFoundException('Educando não encontrado.');
    }

    return educando;
  }

  private async verificarDuplicidade(
    organizacaoId: number,
    cpf?: string,
    nis?: string,
    ignorarId?: number,
  ) {
    if (!cpf && !nis) {
      return;
    }

    const existente = await this.prisma.educando.findFirst({
      where: {
        organizacaoId,

        OR: [
          ...(cpf ? [{ cpf }] : []),
          ...(nis ? [{ nis }] : []),
        ],

        ...(ignorarId
          ? {
              NOT: {
                id: ignorarId,
              },
            }
          : {}),
      },
    });

    if (existente) {
      throw new ConflictException(
        `Já existe um educando cadastrado com este CPF ou NIS ` +
          `(id: ${existente.id}, nome: ${existente.nome}). ` +
          'Confirme se não é um cadastro duplicado antes de prosseguir.',
      );
    }
  }

  private async validarTecnicoResponsavel(
    tecnicoResponsavelId: number | undefined,
    organizacaoId: number,
  ) {
    if (tecnicoResponsavelId === undefined) {
      return;
    }

    const tecnico = await this.prisma.usuario.findFirst({
      where: {
        id: tecnicoResponsavelId,
        organizacaoId,
        ativo: true,
      },

      select: {
        id: true,
      },
    });

    if (!tecnico) {
      throw new BadRequestException(
        'O técnico responsável informado não existe, está inativo ou pertence a outra organização.',
      );
    }
  }

  async criar(
    dados: CreateEducandoDto,
    organizacaoId: number,
  ) {
    if (dados.dataNascimento) {
      const problema = problemaFaixaEtaria(dados.dataNascimento);
      if (problema) throw new BadRequestException(problema);
    }

    await this.verificarDuplicidade(
      organizacaoId,
      dados.cpf,
      dados.nis,
    );

    await this.validarTecnicoResponsavel(
      dados.tecnicoResponsavelId,
      organizacaoId,
    );

    // A situação só muda pelas rotas de inativar/reativar (só coordenação):
    // todo educando novo nasce ativo, mesmo que o corpo diga outra coisa.
    const { situacaoAtual: _situacaoIgnorada, ...campos } = dados;
    const data: Prisma.EducandoUncheckedCreateInput = {
      ...campos,
      organizacaoId,
    };

    return this.prisma.educando.create({
      data,
    });
  }

  async atualizar(
    id: number,
    dados: UpdateEducandoDto,
    organizacaoId: number,
  ) {
    const atual = await this.buscarPorId(id, organizacaoId);

    // Faixa etária só se a data de nascimento mudou: quem já é educando e
    // completou 18 anos segue editável sem mexer na data.
    if (dados.dataNascimento && !mesmaData(dados.dataNascimento, atual.dataNascimento)) {
      const problema = problemaFaixaEtaria(dados.dataNascimento);
      if (problema) throw new BadRequestException(problema);
    }

    if (dados.cpf || dados.nis) {
      await this.verificarDuplicidade(
        organizacaoId,
        dados.cpf,
        dados.nis,
        id,
      );
    }

    if (dados.tecnicoResponsavelId !== undefined) {
      await this.validarTecnicoResponsavel(
        dados.tecnicoResponsavelId,
        organizacaoId,
      );
    }

    // A situação só muda pelas rotas de inativar/reativar (só coordenação):
    // um técnico não inativa educando mandando situacaoAtual no PUT.
    const { situacaoAtual: _situacaoIgnorada, ...campos } = dados;
    const data: Prisma.EducandoUncheckedUpdateInput = {
      ...campos,
    };

    return this.prisma.educando.update({
      where: {
        id,
      },
      data,
    });
  }

  async inativar(
    id: number,
    organizacaoId: number,
  ) {
    await this.buscarPorId(id, organizacaoId);

    return this.prisma.educando.update({
      where: {
        id,
      },
      data: {
        situacaoAtual: 'inativo',
      },
    });
  }

  async reativar(
    id: number,
    organizacaoId: number,
  ) {
    await this.buscarPorId(id, organizacaoId);

    return this.prisma.educando.update({
      where: {
        id,
      },
      data: {
        situacaoAtual: 'ativo',
      },
    });
  }
}
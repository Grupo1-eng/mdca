import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../../app.module';
import { PrismaService } from '../../prisma/prisma.service';

// Restrições por perfil decididas em 2026-12-01:
// - agenda (/api/compromissos) só para coordenação e administrativo;
// - a situação do educando só muda por inativar/reativar (coordenação):
//   situacaoAtual no POST/PUT é ignorado.
describe('Restrições por perfil (integração)', () => {
  let app: INestApplication;
  let token: string;
  const prisma = {
    usuario: { findUnique: jest.fn() },
    compromisso: { findMany: jest.fn(), create: jest.fn() },
    educando: { findFirst: jest.fn(), update: jest.fn() },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  };

  function logadoComo(perfil: string) {
    prisma.usuario.findUnique.mockResolvedValue({
      id: 7,
      organizacaoId: 3,
      nome: 'Usuário',
      email: 'usuario@mdca.org.br',
      perfil,
      ativo: true,
    });
  }

  beforeAll(async () => {
    process.env.JWT_SECRET = 'segredo-de-teste';
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    token = app.get(JwtService).sign({ sub: 7 });
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    prisma.compromisso.findMany.mockResolvedValue([]);
  });

  const comToken = (req: request.Test) =>
    req.set('Authorization', `Bearer ${token}`);

  describe('agenda', () => {
    it.each(['coordenador', 'administrativo'])('%s consulta a agenda', async (perfil) => {
      logadoComo(perfil);
      const res = await comToken(request(app.getHttpServer()).get('/api/compromissos'));
      expect(res.status).toBe(200);
    });

    it.each([
      'tecnico_servico_social',
      'tecnico_psicologia',
      'educador',
      'coordenador_financeiro',
      'gestor_financeiro',
      'analista_financeiro',
    ])('%s não consulta nem cria compromissos', async (perfil) => {
      logadoComo(perfil);
      const lista = await comToken(request(app.getHttpServer()).get('/api/compromissos'));
      expect(lista.status).toBe(403);

      const criar = await comToken(
        request(app.getHttpServer()).post('/api/compromissos'),
      ).send({ titulo: 'Visita', data: '2026-12-10' });
      expect(criar.status).toBe(403);
      expect(prisma.compromisso.findMany).not.toHaveBeenCalled();
      expect(prisma.compromisso.create).not.toHaveBeenCalled();
    });
  });

  describe('situação do educando', () => {
    it('técnico não inativa educando mandando situacaoAtual no PUT', async () => {
      logadoComo('tecnico_servico_social');
      prisma.educando.findFirst.mockResolvedValue({
        id: 5,
        organizacaoId: 3,
        nome: 'Ana',
        situacaoAtual: 'ativo',
      });
      prisma.educando.update.mockResolvedValue({ id: 5 });

      const res = await comToken(
        request(app.getHttpServer()).put('/api/educandos/5'),
      ).send({ nome: 'Ana Souza', situacaoAtual: 'inativo' });

      expect(res.status).toBe(200);
      const { data } = prisma.educando.update.mock.calls[0][0];
      expect(data).toEqual({ nome: 'Ana Souza' });
      expect(data).not.toHaveProperty('situacaoAtual');
    });

    it('técnico não usa a rota de inativar', async () => {
      logadoComo('tecnico_psicologia');
      const res = await comToken(
        request(app.getHttpServer()).patch('/api/educandos/5/inativar'),
      );
      expect(res.status).toBe(403);
      expect(prisma.educando.update).not.toHaveBeenCalled();
    });
  });
});

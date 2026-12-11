# API RESTful - Sistema de Suporte Técnico (Helpdesk)

API RESTful em **Node.js + Express** para gerenciar chamados de suporte técnico de clientes com planos de serviço diferentes. O projeto aplica **Clean Architecture**, princípios **SOLID**, **DDD**, padrões de projeto **GoF** e **GRASP**, validação com **Zod**, testes com **Jest/Supertest** (incluindo TDD) e documentação interativa com **Swagger (OpenAPI 3)**.

## 👥 Integrantes

- **Eric Matheus da Silva Temoteo**
- **Gabriel Samilo Pinto de Oliviera**

## 📋 Tema e domínio

O sistema atende clientes divididos por plano (`comum` ou `vip`). Há duas entidades relacionadas (1 cliente : N chamados):

1. **Usuário (`User`)**: o cliente solicitante (`id`, `nome`, `email`, `plano`).
2. **Chamado (`Ticket`)**: a solicitação de suporte (`id`, `titulo`, `descricao`, `status`, `prioridade`, `prazoHoras`, `userId`).

CRUD completo nas **duas** entidades (`/usuarios` e `/chamados`).

## ⚙️ Regras de negócio

- **Limite de chamados simultâneos:** cliente `comum` pode ter no máximo **2** chamados em aberto (`aberto` ou `em_atendimento`); `vip` não tem limite.
- **Cálculo automático de SLA (Strategy):** VIP → prioridade `alta` e prazo de **4h**; comum → prioridade `normal` e prazo de **24h**.
- **Fluxo de status:** `aberto → em_atendimento → resolvido` (e `resolvido → aberto` na reabertura).
  - Só se inicia atendimento de chamado `aberto`; só se resolve chamado `em_atendimento`.
  - Não é permitido **editar** chamado `resolvido`.
  - Não é permitido **excluir** chamado `em_atendimento`.
  - Reabrir chamado também respeita o limite de 2 chamados em aberto do plano comum.
- **Clientes:** e-mail único; não é possível excluir cliente com chamados em aberto (chamados resolvidos são removidos em cascata).

## 🔌 Endpoints

| Método | Rota                        | Descrição                          | Respostas               |
| ------ | --------------------------- | ---------------------------------- | ----------------------- |
| POST   | `/usuarios`                 | Cadastra cliente                   | 201, 400, 409, 500      |
| GET    | `/usuarios`                 | Lista clientes                     | 200, 500                |
| GET    | `/usuarios/:id`             | Busca cliente                      | 200, 400, 404, 500      |
| PUT    | `/usuarios/:id`             | Atualiza cliente                   | 200, 400, 404, 409, 500 |
| DELETE | `/usuarios/:id`             | Exclui cliente                     | 200, 400, 404, 422, 500 |
| POST   | `/chamados`                 | Abre chamado (calcula SLA)         | 201, 400, 404, 422, 500 |
| GET    | `/chamados?status=&userId=` | Lista chamados (filtros opcionais) | 200, 400, 500           |
| GET    | `/chamados/:id`             | Busca chamado                      | 200, 400, 404, 500      |
| PUT    | `/chamados/:id`             | Atualiza título e descrição        | 200, 400, 404, 422, 500 |
| PATCH  | `/chamados/:id/iniciar`     | `aberto → em_atendimento`          | 200, 400, 404, 422, 500 |
| PATCH  | `/chamados/:id/resolver`    | `em_atendimento → resolvido`       | 200, 400, 404, 422, 500 |
| PATCH  | `/chamados/:id/reabrir`     | `resolvido → aberto`               | 200, 400, 404, 422, 500 |
| DELETE | `/chamados/:id`             | Exclui chamado                     | 200, 400, 404, 422, 500 |

Erros seguem o formato `{ "erro": "mensagem", "detalhes": [{ "campo": "...", "mensagem": "..." }] }` (`detalhes` só em erros de validação).
Códigos: **400** validação · **404** não encontrado · **409** conflito (e-mail duplicado) · **422** regra de negócio violada · **500** erro interno.

## 🏗️ Arquitetura e padrões aplicados

### Clean Architecture (camadas)

A dependência aponta sempre para dentro: `interfaces → application → domain` e `infrastructure → domain`.

- `src/domain`: entidades (`User`, `Ticket`), estratégias (`SlaStrategy`) e erros de domínio (`AppError`).
- `src/application/services`: casos de uso, um por classe (regras de negócio).
- `src/infrastructure`: Sequelize/SQLite (`database`) e repositórios.
- `src/interfaces`: rotas, controllers, validação (Zod) e middlewares.
- `src/container.js`: _Composition Root_, onde ocorre a injeção de dependências.

### Padrões de projeto

| Padrão                                  | Tipo              | Onde                                         | Justificativa                                                                                        |
| --------------------------------------- | ----------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Singleton**                           | GoF               | `src/infrastructure/database/database.js`    | Garante uma única conexão com o banco em toda a aplicação.                                           |
| **Strategy**                            | GoF               | `src/domain/strategies/SlaStrategy.js`       | Encapsula o cálculo de SLA por plano; novo plano = nova classe, sem alterar o serviço (Open/Closed). |
| **Information Expert**                  | GRASP             | `Ticket`, `User`                             | A regra fica na entidade que possui os dados (transições de status, limite do plano).                |
| **Controller**                          | GRASP             | `src/interfaces/controllers`                 | Recebe a requisição HTTP e delega aos casos de uso.                                                  |
| **Creator**                             | GRASP             | `CriarChamadoService`, `CriarUsuarioService` | O serviço instancia a entidade que possui os dados de inicialização.                                 |
| **Low Coupling / Protected Variations** | GRASP             | repositórios e estratégias injetados         | Pontos de variação ficam atrás de abstrações.                                                        |
| **Repository**                          | DDD / arquitetura | `src/infrastructure/repositories`            | Isola o domínio do ORM e devolve entidades de domínio.                                               |

Justificativa completa (inclui SOLID): [`docs/justificativa-padroes.md`](docs/justificativa-padroes.md).

### SOLID

Responsabilidade única por caso de uso; Open/Closed via Strategy; Liskov nas estratégias e repositórios substituíveis; Interface Segregation (cada serviço recebe só o que precisa); **Dependency Inversion** com injeção de dependências pelo construtor (`container.js`).

## 📐 Diagramas

Arquivos em [`docs/diagramas.md`](docs/diagramas.md) (Mermaid, renderizado pelo GitHub) e em PNG/`.mmd` na pasta [`docs/diagramas`](docs/diagramas):

- **Diagrama de Classes (UML)** do domínio
- **Diagrama de Pacotes / Arquitetura** em camadas
- Diagrama de Sequência de `POST /chamados` e Diagrama de Estados do chamado

![Diagrama de Classes](docs/diagramas/diagrama-classes.png)
![Diagrama de Arquitetura](docs/diagramas/diagrama-arquitetura.png)

## 🚀 Como rodar o projeto

Pré-requisito: **Node.js 20+**.

```bash
# 1. Instalar dependências
npm install

# 2. (Opcional) Regenerar a documentação Swagger - o arquivo swagger-output.json já acompanha o repositório
npm run swagger

# 3. Iniciar o servidor (http://localhost:3000)
npm start
```

Modo desenvolvimento (regenera o Swagger e reinicia ao salvar): `npm run dev`.
Variáveis opcionais: `PORT` (padrão `3000`) e `DB_STORAGE` (padrão `./database.sqlite`). O banco SQLite é criado automaticamente na primeira execução.

## 🧪 Como rodar os testes

```bash
npm test                # executa todos os testes
npm run test:coverage   # testes + relatório de cobertura (jest --coverage)
npm run lint            # ESLint
npm run format          # Prettier
```

- Testes **unitários** (`tests/unit`): domínio, casos de uso (Services) com **mocks/stubs** de repositórios, middlewares e controllers.
- Testes de **integração** (`tests/integration`): API completa via Supertest, com SQLite em memória (`NODE_ENV=test`).
- Cobertura configurada com **limite mínimo de 40%** (`jest.config.js`); o projeto atinge ~99%.
- **TDD:** a funcionalidade **Reabrir chamado** foi desenvolvida em ciclos vermelho → verde → refatoração. Passo a passo em [`docs/TDD.md`](docs/TDD.md).

## 📖 Documentação Swagger

Com o servidor rodando, acesse: **http://localhost:3000/api-docs**

A documentação (OpenAPI 3, gerada com `swagger-autogen`) descreve todos os endpoints com método, rota, descrição, parâmetros (path, query e body), códigos de resposta (200, 201, 400, 404, 409, 422, 500) e exemplos de payload.

## 📁 Estrutura de pastas

```
.
├── src/
│   ├── domain/                    # Camada de domínio (DDD)
│   │   ├── entities/              #   User.js, Ticket.js: entidades com regras próprias
│   │   ├── strategies/            #   SlaStrategy.js: padrão Strategy (SLA por plano)
│   │   └── errors/                #   AppError.js: erros de domínio com código HTTP
│   ├── application/
│   │   └── services/              # Casos de uso (um por classe): regras de negócio
│   ├── infrastructure/
│   │   ├── database/              #   database.js (Singleton), UserModel, TicketModel (Sequelize)
│   │   └── repositories/          #   UserRepository, TicketRepository
│   ├── interfaces/
│   │   ├── controllers/           #   UserController, TicketController
│   │   ├── routes/                #   userRoutes, ticketRoutes (+ anotações Swagger)
│   │   ├── validators/            #   Schemas Zod de entrada
│   │   └── middlewares/           #   validate (Zod), notFound, errorHandler
│   ├── utils/                     # Funções utilitárias (parseId)
│   ├── container.js               # Composition Root (injeção de dependências)
│   ├── app.js                     # Configuração do Express (createApp)
│   └── server.js                  # Sobe o banco e o servidor HTTP
├── tests/
│   ├── unit/                      # domain, application (services com mocks), interfaces
│   ├── integration/               # Supertest + SQLite em memória
│   └── helpers/                   # Fábricas e mocks reutilizáveis
├── docs/                          # Diagramas (Mermaid + PNG), TDD e justificativa de padrões
├── swagger.js                     # Gerador do Swagger (swagger-autogen)
├── swagger-output.json            # Documentação OpenAPI gerada
├── jest.config.js
├── eslint.config.js               # ESLint 10 (flat config)
├── .prettierrc
├── .gitignore
└── package.json
```

## 🛠️ Tecnologias

Node.js · Express 5 · Sequelize + SQLite · Zod · Jest + Supertest · swagger-autogen + swagger-ui-express · ESLint + Prettier · Git/GitHub

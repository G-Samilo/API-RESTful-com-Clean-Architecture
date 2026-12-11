# Justificativa dos Padrões de Projeto, SOLID e Arquitetura

Este documento indica **quais padrões foram aplicados, onde estão no código e por que foram escolhidos**.

## 1. Padrões GoF

### 1.1 Singleton (criacional)

| Item        | Detalhe                                                                                                                                                                                                                                                                                                   |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Onde**    | `src/infrastructure/database/database.js` (classe `Database`)                                                                                                                                                                                                                                             |
| **Como**    | O construtor devolve `Database.instance` se ela já existir; `Database.getInstance()` e o `module.exports` entregam sempre a mesma conexão Sequelize.                                                                                                                                                      |
| **Por que** | A aplicação precisa de **uma única conexão** com o SQLite. Várias instâncias poderiam gerar conflitos de acesso ao arquivo e desperdício de recursos. O Singleton garante o ponto único de acesso e permite trocar o armazenamento por variável de ambiente (`DB_STORAGE`) ou usar `:memory:` nos testes. |

### 1.2 Strategy (comportamental)

| Item        | Detalhe                                                                                                                                                                                                                                             |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Onde**    | `src/domain/strategies/SlaStrategy.js` (`SlaComumStrategy`, `SlaVipStrategy`); usada em `CriarChamadoService`                                                                                                                                       |
| **Como**    | Cada plano de cliente possui uma estratégia com o método `calcular()` que devolve `{ prioridade, prazoHoras }`. A função `obterEstrategiaSla(plano)` escolhe a estratégia adequada.                                                                 |
| **Por que** | O cálculo de SLA muda conforme o plano (VIP: alta/4h; comum: normal/24h). Sem Strategy, o serviço teria `if/else` crescendo a cada novo plano. Com ela, **criar um plano novo = criar uma nova classe**, sem modificar o serviço (**Open/Closed**). |

## 2. Padrões GRASP

| Padrão                                  | Onde                                                                               | Justificativa                                                                                                     |
| --------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Information Expert**                  | `Ticket` (transições de status, edição e exclusão) e `User.podeAbrirNovoChamado()` | A regra fica na classe que possui os dados necessários para decidi-la, evitando serviços "anêmicos".              |
| **Controller**                          | `TicketController`, `UserController`                                               | Recebem a requisição HTTP e a delegam para os casos de uso, sem conter regra de negócio.                          |
| **Creator**                             | `CriarChamadoService` cria `Ticket`; `CriarUsuarioService` cria `User`             | O serviço possui os dados de inicialização da entidade.                                                           |
| **Low Coupling / Protected Variations** | `SlaStrategy` e repositórios injetados                                             | O ponto de variação (SLA por plano, banco de dados) fica atrás de uma abstração, protegendo o restante do código. |
| **Pure Fabrication**                    | `container.js`, `validate.js`, `errorHandler.js`                                   | Classes/funções criadas só para manter alta coesão e baixo acoplamento (composição, validação, erros).            |

## 3. Padrões de arquitetura / DDD

- **Repository** (`UserRepository`, `TicketRepository`): abstrai o acesso ao banco e devolve **entidades de domínio**, nunca models do Sequelize. Isola o domínio da tecnologia de persistência.
- **Entities** (`User`, `Ticket`): objetos de domínio com identidade e regras próprias, que se autovalidam.
- **Domain Errors** (`AppError` e derivados): erros semânticos com código HTTP, traduzidos pelo middleware global.
- **Composition Root** (`src/container.js`): único lugar onde as implementações concretas são instanciadas e injetadas.

## 4. Princípios SOLID

| Princípio                     | Onde aparece                                                                                                                                                                                        |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **S** - Single Responsibility | Cada caso de uso é uma classe com uma única responsabilidade (`IniciarAtendimentoService`, `ResolverChamadoService`...). Controllers só tratam HTTP; repositórios só persistem; schemas só validam. |
| **O** - Open/Closed           | Novos planos de SLA entram como novas estratégias, sem alterar `CriarChamadoService`.                                                                                                               |
| **L** - Liskov Substitution   | `SlaComumStrategy` e `SlaVipStrategy` são intercambiáveis (mesmo contrato `calcular()`); repositórios reais podem ser trocados por mocks nos testes.                                                |
| **I** - Interface Segregation | Cada serviço recebe apenas os repositórios de que precisa (ex.: `ListarChamadosService` só recebe `ticketRepository`).                                                                              |
| **D** - Dependency Inversion  | Serviços e controllers recebem suas dependências **pelo construtor**; quem monta tudo é `container.js`. Por isso os testes unitários substituem repositórios por mocks.                             |

## 5. Camadas (Clean Architecture)

A regra de dependência aponta **sempre para dentro**: `interfaces → application → domain`, e `infrastructure → domain`. O domínio não importa Express, Sequelize nem Zod.

| Camada         | Pasta                      | Responsabilidade                                  |
| -------------- | -------------------------- | ------------------------------------------------- |
| Domain         | `src/domain`               | Entidades, estratégias e erros de domínio         |
| Application    | `src/application/services` | Casos de uso (regras de negócio)                  |
| Infrastructure | `src/infrastructure`       | Sequelize, SQLite e repositórios                  |
| Interfaces     | `src/interfaces`           | Rotas, controllers, validação (Zod) e middlewares |

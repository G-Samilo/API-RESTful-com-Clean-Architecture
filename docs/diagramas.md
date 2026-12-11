# Diagramas do projeto

Os diagramas estão em **Mermaid** (código-fonte em `docs/diagramas/*.mmd`, renderizado automaticamente pelo GitHub abaixo) e também exportados em **PNG** na mesma pasta.

## 1. Diagrama de Classes (UML) - domínio

![Diagrama de Classes](diagramas/diagrama-classes.png)

```mermaid
classDiagram
    direction LR

    class User {
        +int id
        +string nome
        +string email
        +string plano
        +ehVip() bool
        +podeAbrirNovoChamado(qtdEmAberto) bool
        +atualizarDados(dados) void
    }

    class Ticket {
        +int id
        +string titulo
        +string descricao
        +string status
        +string prioridade
        +int prazoHoras
        +int userId
        +estaEmAberto() bool
        +iniciarAtendimento() void
        +resolver() void
        +reabrir() void
        +editar(dados) void
        +garantirPodeSerExcluido() void
    }

    class SlaStrategy {
        <<interface>>
        +calcular() prioridade e prazoHoras
    }
    class SlaComumStrategy {
        +calcular() normal, 24h
    }
    class SlaVipStrategy {
        +calcular() alta, 4h
    }

    class CriarChamadoService {
        +executar(dados) Ticket
    }

    class AppError {
        +string message
        +int statusCode
        +detalhes
    }
    class ValidationError {
        statusCode 400
    }
    class NotFoundError {
        statusCode 404
    }
    class ConflictError {
        statusCode 409
    }
    class BusinessRuleError {
        statusCode 422
    }

    User "1" --> "0..*" Ticket : abre
    CriarChamadoService ..> User : consulta plano e limite
    CriarChamadoService ..> Ticket : cria
    CriarChamadoService ..> SlaStrategy : usa conforme o plano
    SlaStrategy <|.. SlaComumStrategy
    SlaStrategy <|.. SlaVipStrategy
    AppError <|-- ValidationError
    AppError <|-- NotFoundError
    AppError <|-- ConflictError
    AppError <|-- BusinessRuleError

    note for Ticket "Information Expert (GRASP): protege as regras de transição de status. Lança BusinessRuleError ou ValidationError"
    note for User "Plano comum: máximo de 2 chamados em aberto. Plano VIP: sem limite"
```

## 2. Diagrama de Pacotes / Arquitetura em camadas

![Diagrama de Arquitetura](diagramas/diagrama-arquitetura.png)

```mermaid
flowchart TB
    cliente([Cliente HTTP / Swagger UI / Postman])

    subgraph interfaces["interfaces (Controllers, Routes, Middlewares)"]
        direction TB
        routes["routes<br/>userRoutes, ticketRoutes"]
        mw["middlewares<br/>validate (Zod), notFound, errorHandler"]
        ctrl["controllers<br/>UserController, TicketController"]
        schemas["validators<br/>userSchemas, ticketSchemas"]
    end

    subgraph application["application (Services / Use Cases)"]
        svcT["Chamados<br/>Criar, Listar, Obter, Atualizar,<br/>Iniciar, Resolver, Reabrir, Excluir"]
        svcU["Usuários<br/>Criar, Listar, Obter,<br/>Atualizar, Excluir"]
    end

    subgraph domain["domain (Entities / DDD)"]
        ent["entities<br/>User, Ticket"]
        strat["strategies<br/>SlaStrategy (GoF Strategy)"]
        errs["errors<br/>AppError e derivados"]
    end

    subgraph infrastructure["infrastructure (Repositories / Banco)"]
        repo["repositories<br/>UserRepository, TicketRepository"]
        models["database<br/>UserModel, TicketModel,<br/>Database (GoF Singleton)"]
    end

    db[("SQLite<br/>database.sqlite")]
    container["container.js<br/>(Composition Root - injeção de dependências)"]

    cliente --> routes
    routes --> mw
    mw --> schemas
    routes --> ctrl
    ctrl --> svcT
    ctrl --> svcU
    svcT --> ent
    svcT --> strat
    svcU --> ent
    svcT --> repo
    svcU --> repo
    repo --> ent
    repo --> models
    models --> db
    ent --> errs
    mw --> errs
    container -.->|instancia e injeta| ctrl
    container -.->|instancia e injeta| svcT
    container -.->|instancia e injeta| svcU
    container -.->|instancia e injeta| repo
```

## 3. Diagrama de Sequência - `POST /chamados`

![Diagrama de Sequência](diagramas/diagrama-sequencia-criar-chamado.png)

```mermaid
sequenceDiagram
    actor C as Cliente HTTP
    participant R as ticketRoutes
    participant V as validate (Zod)
    participant TC as TicketController
    participant S as CriarChamadoService
    participant UR as UserRepository
    participant TR as TicketRepository
    participant ST as SlaStrategy
    participant E as errorHandler

    C->>R: POST /chamados {titulo, descricao, userId}
    R->>V: valida o corpo
    alt corpo inválido
        V-->>E: ValidationError
        E-->>C: 400 {erro, detalhes}
    else corpo válido
        V->>TC: criar(req, res)
        TC->>S: executar({titulo, descricao, userId})
        S->>UR: buscarPorId(userId)
        UR-->>S: User ou null
        alt cliente não existe
            S-->>E: NotFoundError
            E-->>C: 404
        else cliente existe
            S->>TR: contarChamadosAbertosPorUsuario(userId)
            TR-->>S: quantidade
            alt plano comum com 2 chamados em aberto
                S-->>E: BusinessRuleError
                E-->>C: 422
            else pode abrir
                S->>ST: calcular() (Strategy conforme o plano)
                ST-->>S: prioridade e prazoHoras
                S->>TR: criar(new Ticket(...))
                TR-->>S: Ticket persistido
                S-->>TC: Ticket
                TC-->>C: 201 Ticket
            end
        end
    end
```

## 4. Diagrama de Estados - ciclo de vida do chamado

![Diagrama de Estados](diagramas/diagrama-estados-chamado.png)

```mermaid
stateDiagram-v2
    [*] --> aberto : POST /chamados
    aberto --> em_atendimento : PATCH /iniciar
    em_atendimento --> resolvido : PATCH /resolver
    resolvido --> aberto : PATCH /reabrir (respeita limite do plano comum)
    aberto --> [*] : DELETE
    resolvido --> [*] : DELETE

    note right of em_atendimento
        Não pode ser excluído
        enquanto estiver neste estado
    end note
    note right of resolvido
        Não pode ser editado (PUT)
    end note
```

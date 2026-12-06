# API RESTful - Sistema de Suporte Técnico (Helpdesk)

API RESTful desenvolvida em Node.js e Express para o gerenciamento de chamados de suporte técnico, aplicando os conceitos de **Clean Architecture**, princípios **SOLID**, padrões de projeto **GoF** e **GRASP**, testes automatizados com **Jest/Supertest** e documentação interativa com **Swagger**.

---

## 👥 Autores

* **Eric Matheus da Silva Temoteo**
* **Gabriel Samilo Pinto de Oliviera**

## 📋 Visão Geral e Entidadesa

O sistema gerencia o atendimento de clientes divididos por planos de serviço, possuindo duas entidades principais relacionadas:

1. **Usuário (`User`):** Representa o cliente solicitante (`id`, `nome`, `email`, `plano`: `comum` ou `vip`).
2. **Chamado (`Ticket`):** Representa a solicitação de suporte vinculada a um cliente (`id`, `titulo`, `descricao`, `status`, `prioridade`, `prazoHoras`, `userId`).

---

## ⚙️ Regras de Negócio Implementadas

* **Limite de Chamados Simultâneos:** Clientes do plano `comum` podem ter no máximo **2 chamados** em aberto (`aberto` ou `em_atendimento`) ao mesmo tempo. Clientes `vip` não possuem limite.
* **Cálculo Automático de SLA (Prioridade e Prazo):**
  * **Cliente VIP:** Prioridade `alta` e prazo de atendimento de **4 horas**.
  * **Cliente Comum:** Prioridade `normal` e prazo de atendimento de **24 horas**.
* **Ciclo de Vida e Integridade de Status:**
  * Um chamado segue o fluxo: `aberto` $\rightarrow$ `em_atendimento` $\rightarrow$ `resolvido`.
  * Não é permitido editar um chamado que já esteja com status `resolvido`.
  * Não é permitido excluir um chamado enquanto estiver `em_atendimento`.

---

## 🏗️ Arquitetura e Padrões Aplicados

### Clean Architecture
* `src/domain`: Entidades de domínio (`Ticket`) e estratégias de negócio (`SlaStrategy`).
* `src/application`: Casos de uso da aplicação (`CriarChamadoService`, `IniciarAtendimentoService`, `ResolverChamadoService`, etc.).
* `src/infrastructure`: Persistência de dados com Sequelize/SQLite (`database.js`, `UserModel`, `TicketModel`) e repositórios (`UserRepository`, `TicketRepository`).
* `src/interfaces`: Controllers HTTP (`UserController`, `TicketController`) e middlewares de validação.

### Padrões de Projeto (GoF e GRASP)
* **Singleton (GoF):** Implementado na classe `Database` (`src/infrastructure/database/database.js`) para garantir que exista apenas uma instância ativa de conexão com o banco de dados SQLite.
* **Strategy (GoF):** Implementado em `src/domain/strategies/SlaStrategy.js` (`SlaComumStrategy` e `SlaVipStrategy`) para encapsular as regras de cálculo de prazo e prioridade conforme o plano do cliente, respeitando o princípio **Open/Closed (SOLID)**.
* **Repository (GRASP) & Dependency Inversion (SOLID):** Os casos de uso recebem os repositórios por injeção de dependência, isolando a lógica de negócio dos detalhes do banco de dados.

---

## 🚀 Como Executar o Projeto

### 1. Instalar dependências
* Rode o comando: `npm install`

### 2. Gerar a documentação Swagger
* Rode o comando: `node swagger.js`

### 3. Executar os testes automatizados (Jest)
* Rode o comando: `npm test`

### 4. Iniciar o servidor
* Rode o comando: `node src/index.js`

Acesse a documentação interativa no navegador em: **`http://localhost:3000/api-docs`**
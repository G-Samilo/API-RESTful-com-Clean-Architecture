# Funcionalidade desenvolvida com TDD: Reabrir chamado

**Funcionalidade:** `PATCH /chamados/:id/reabrir` (caso de uso `ReabrirChamadoService`).

**Regras de negócio da funcionalidade**

1. Somente chamados com status `resolvido` podem ser reabertos (voltam para `aberto`).
2. Chamado inexistente retorna erro 404.
3. Cliente do plano **comum** não pode reabrir se já tiver 2 chamados em aberto (`aberto` + `em_atendimento`).
4. Cliente **VIP** pode reabrir sem limite.

Arquivo de teste: [`tests/unit/application/ReabrirChamadoService.test.js`](../tests/unit/application/ReabrirChamadoService.test.js)
Implementação: [`src/application/services/ReabrirChamadoService.js`](../src/application/services/ReabrirChamadoService.js) e `Ticket.reabrir()` em [`src/domain/entities/Ticket.js`](../src/domain/entities/Ticket.js)

O ciclo foi feito em pequenos passos **vermelho → verde → refatoração**, sempre com os repositórios substituídos por mocks (`jest.fn()`).

---

## Ciclo 1 - Reabrir um chamado resolvido

### 🔴 Vermelho: escrever o teste que falha

```js
test('reabre um chamado resolvido (status volta para "aberto")', async () => {
  ticketRepository.buscarPorId.mockResolvedValue(criarTicket({ status: 'resolvido' }));
  userRepository.buscarPorId.mockResolvedValue(criarUser({ plano: 'comum' }));
  ticketRepository.contarChamadosAbertosPorUsuario.mockResolvedValue(0);

  const resultado = await service.executar(10);

  expect(resultado.status).toBe('aberto');
});
```

Resultado: falha, pois `ReabrirChamadoService` ainda não existe (`Cannot find module`).

### 🟢 Verde: o mínimo para passar

Criar `ReabrirChamadoService` buscando o chamado, mudando o status para `aberto` e salvando.

### 🔵 Refatoração

A mudança de status foi movida do serviço para a entidade (`Ticket.reabrir()`), seguindo **Information Expert (GRASP)**: quem tem os dados (o chamado) conhece a regra de transição.

---

## Ciclo 2 - Chamado inexistente

- 🔴 Teste: `buscarPorId` retorna `null` e espera-se `NotFoundError`. Falha porque o serviço tentava usar `null`.
- 🟢 Verde: `if (!ticket) throw new NotFoundError('Chamado não encontrado.')`.
- 🔵 Refatoração: uso das classes de erro de domínio (`AppError`), tratadas pelo middleware global de erros.

## Ciclo 3 - Só reabre chamado resolvido

- 🔴 Teste: chamado `aberto` deve gerar `BusinessRuleError` e **não** chamar `atualizar`. Falha porque qualquer status era aceito.
- 🟢 Verde: `Ticket.reabrir()` lança `BusinessRuleError` se `status !== 'resolvido'`.
- 🔵 Refatoração: mensagens de erro padronizadas, iguais às de `iniciarAtendimento()` e `resolver()`.

## Ciclo 4 - Limite do plano comum

- 🔴 Teste: cliente comum com 2 chamados em aberto deve gerar `BusinessRuleError`. Falha porque o limite não era verificado.
- 🟢 Verde: o serviço consulta `contarChamadosAbertosPorUsuario` e usa `usuario.podeAbrirNovoChamado(qtd)`.
- 🔵 Refatoração: a regra do limite já existia em `User.podeAbrirNovoChamado()` (compartilhada com `CriarChamadoService`), evitando duplicação (DRY).

## Ciclo 5 - VIP sem limite

- 🔴/🟢 Teste: cliente VIP com 8 chamados em aberto consegue reabrir. Passou diretamente, pois a regra de `User` já tratava o VIP. O teste documenta o comportamento e protege contra regressões.

---

## Como reproduzir o ciclo

```bash
# 1) Vermelho: rode o teste e veja falhar
npx jest tests/unit/application/ReabrirChamadoService.test.js

# 2) Verde: implemente o mínimo e rode de novo
# 3) Refatore e rode a suíte completa
npm test
```

Sugestão de mensagens de commit para evidenciar o ciclo no histórico do Git:

```
test(reabrir): teste vermelho - reabrir chamado resolvido
feat(reabrir): implementa ReabrirChamadoService (verde)
refactor(reabrir): move transição de status para Ticket.reabrir()
test(reabrir): casos de chamado inexistente, não resolvido e limite do plano comum
```

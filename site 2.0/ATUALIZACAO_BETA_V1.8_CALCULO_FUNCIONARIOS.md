# Beta v1.8 — Correção do cálculo de pedidos concluídos

## Causa identificada
O formulário sincronizava automaticamente `card` e `process_name`. Ao selecionar `FINALIZADO`, o JavaScript trocava a etapa para `Concluido`. A regra do cálculo financeiro exige os dois valores simultaneamente: `card = FINALIZADO` e `process_name = Entregue`.

## Correções
- Removida a sincronização automática entre Status e Etapa nos formulários de novo pedido e edição.
- Status (`card`) e etapa (`process_name`) agora são independentes e cada campo mantém exatamente o valor escolhido.
- A apresentação do status prioriza o valor salvo em `card`, sem deixar que a etapa substitua o status explícito.
- Adicionada orientação nos dois formulários sobre a combinação usada para contabilizar pedidos concluídos do funcionário.

## API
A API v19 não precisou ser alterada. `FactionFuncionarioService` já filtra pedidos pelo funcionário e loja e soma o custo somente quando `card = FINALIZADO` e `process_name = ENTREGUE`.

## Teste funcional esperado
Para um funcionário com salário-base de R$ 2.500,00 e um pedido de custo R$ 960,00: selecionar Status `Finalizado` e Etapa `Entregue` deve resultar em Pedidos concluídos de R$ 960,00 e A pagar de R$ 3.460,00.

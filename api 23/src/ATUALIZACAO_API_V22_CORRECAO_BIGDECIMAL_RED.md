# API v22 — Correção de comparação monetária na edição de pedidos

## Causa

O endpoint `PUT /pedidos/{id}` compara campos não autorizados para garantir que um funcionário RED/YELLOW não altere dados fora da matriz. O formulário envia o pedido completo, inclusive o campo `custo` que está desabilitado na interface. O formulário converte o valor para `Number` e o JSON pode enviar `800` enquanto o H2/JPA retorna `800.00`.

Em Java, `BigDecimal.equals()` considera a escala, então `new BigDecimal("800").equals(new BigDecimal("800.00"))` retorna `false`, embora os valores monetários sejam iguais. Isso gerava um falso bloqueio do campo `custo` quando o RED tentava salvar uma alteração permitida.

## Correção

`PedidoController` agora compara `BigDecimal` com `compareTo()`. Valores numericamente iguais com escala diferente são tratados como iguais; uma diferença monetária real continua sendo bloqueada para perfis que não podem editar `custo`.

## Segurança preservada

- YELLOW continua podendo editar somente os campos definidos na matriz e não pode excluir.
- RED continua podendo editar somente `card`, `process_name` e `date_p_entrega`; não pode criar nem excluir.
- A validação permanece no backend. O cliente ainda pode enviar o pedido completo, mas campos não autorizados só passam quando o valor enviado é numericamente/semanticamente igual ao valor persistido.

## Testes adicionados

`PedidoControllerTest` cobre:
- `800` e `800.00` como valores monetários equivalentes;
- rejeição de `800.01` frente a `800.00`;
- comparação exata para strings não monetárias.

## Observação

A base padrão usa H2 em memória. Reiniciar a API recria os dados de teste, incluindo convites, vínculos e pedidos criados durante a sessão anterior.

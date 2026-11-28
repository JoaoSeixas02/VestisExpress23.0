# API v21 — Permissões de pedidos por nível de funcionário

## Matriz implementada

| Nível do vínculo na loja | Criar | Editar | Excluir |
|---|---:|---:|---:|
| GREEN | Sim | Sim, todos os campos | Sim |
| YELLOW (SUPERVISOR) | Sim | Sim, somente campos autorizados | Não |
| RED | Não | Sim, somente campos autorizados | Não |
| Responsável ADMIN/GREEN ou DEV | Sim | Sim, todos os campos | Sim |

## Campos editáveis

**YELLOW (SUPERVISOR):**
- `card`
- `process_name`
- `pedido_texto`
- `cliente`
- `modelo`
- `tecido`
- `quantidade`
- `date_p_entrega`
- `custo`
- `tempo`

**RED:**
- `card`
- `process_name`
- `date_p_entrega`

Para YELLOW e RED, os campos estruturais do pedido (identificador, loja, responsável, código de variação e nome do produto) não podem ser alterados. A ocorrência continua sob controle automático do serviço de prazos.

## Segurança no backend

- `POST /pedidos` valida `podeCriarPedido`.
- `PUT /pedidos/{id}` valida `podeEditarPedido` e rejeita com HTTP 403 qualquer tentativa de alterar campo fora da lista do vínculo.
- O serviço aplica apenas os campos permitidos, mesmo que o cliente envie outros no JSON.
- `DELETE /pedidos/{id}` valida `podeExcluirPedido`.
- A permissão é sempre resolvida pelo vínculo da conta com a FACTION, não por um nível informado pelo navegador.
- As mudanças continuam registradas no histórico de pedidos.

## Contrato de permissões

`GET /factions/{id}/permissoes` agora retorna também:

- `podeCriarPedido`
- `podeEditarPedido`
- `podeExcluirPedido`
- `camposEditaveis`

O campo legado `podeGerenciarPedidos` foi mantido por compatibilidade, mas as páginas atualizadas usam as permissões específicas.

## Testes manuais recomendados

1. GREEN: cadastrar pedido, editar campos gerais e excluir; esperado POST 201, PUT 200 e DELETE 204.
2. YELLOW: cadastrar; editar cada campo da lista autorizada; tentar excluir; esperado DELETE 403.
3. YELLOW: enviar PUT manipulando `nome`, `id_faction`, `id_responsavel`, `code_var` ou `ocorrencia`; esperado HTTP 403 e nenhum campo protegido alterado.
4. RED: tentar cadastrar; esperado POST 403.
5. RED: alterar `card`, `process_name` e `date_p_entrega`; esperado PUT 200 e registro no histórico.
6. RED: enviar PUT alterando `custo`, `cliente`, `quantidade` ou `pedido_texto`; esperado HTTP 403.
7. RED: tentar excluir; esperado DELETE 403.

## Limitação de validação desta entrega

A validação estática foi realizada. O Maven Wrapper não conseguiu baixar a distribuição Maven neste ambiente, portanto a compilação integral e a execução dos endpoints precisam ser confirmadas no IntelliJ IDEA.

# API de PEDIDO e HISTORICO_PEDIDO

Esta implementação segue a organização existente do projeto: Entity, DTO, Mapper, Repository, Service e Controller.

## Endpoints de pedidos

| Método | Endpoint | Ação |
|---|---|---|
| GET | `/pedidos` | Lista todos os pedidos |
| GET | `/pedidos/{id}` | Busca um pedido pelo ID interno da tabela |
| POST | `/pedidos` | Cria um pedido |
| PUT | `/pedidos/{id}` | Atualiza um pedido |
| DELETE | `/pedidos/{id}` | Exclui um pedido |

O campo `id` é a chave primária gerada pelo banco. O campo `pedido_id` corresponde à coluna `pedido_id` da migration e deve ser enviado no POST/PUT.

### Exemplo de POST `/pedidos`

```json
{
  "pedido_id": 13,
  "id_faction": 1,
  "id_responsavel": 1,
  "code_var": 0,
  "nome": "Uniforme Esportivo",
  "nome_da_loja": "Super_Blue",
  "card": "A FAZER",
  "process_name": "Corte",
  "pedido_texto": "Estampa central personalizada",
  "cliente": "Academia Alpha",
  "modelo": "Camiseta DryFit",
  "tecido": "Poliéster",
  "quantidade": 100,
  "date_p_entrega": "2026-11-15T18:00:00",
  "custo": 2500.00,
  "tempo": 480
}
```

`date_born` e `date_update` são definidos pela API. `date_p_entrega` é opcional e deve usar o formato ISO `yyyy-MM-ddTHH:mm:ss` quando informado.

## Endpoints de histórico de pedidos

| Método | Endpoint | Ação |
|---|---|---|
| GET | `/historicos/pedidos` | Lista todos os registros do histórico |
| GET | `/historicos/pedidos?id_registro=1` | Lista o histórico de um pedido (ID interno) |
| GET | `/historicos/pedidos/{id_historico}` | Busca um evento específico do histórico |

O histórico é somente leitura pela API. A própria camada de serviço cria eventos `INSERT`, `UPDATE` e `DELETE` ao criar, atualizar ou excluir um pedido. O log e a alteração do pedido são executados na mesma transação.

A migration `V4__criar_tabela_HISTORICO.sql` criou os campos originais. A migration `V6__ampliar_auditoria_pedidos.sql` adiciona o antes/depois de número do pedido, código, nome da loja, produto, descrição, cliente, modelo, tecido e tempo. Somados aos campos da V4, a auditoria cobre os dados editáveis pelo formulário. As novas colunas são anuláveis para preservar os eventos antigos. `app_usuario_id` recebe o ID da conta autenticada quando compatível; `usuario_db` recebe o usuário configurado em `spring.datasource.username`.

Para `PUT /pedidos/{id}` e `DELETE /pedidos/{id}`, somente perfis `DEV`, `ADMIN` e `GREEN` são aceitos. DEV pode gerenciar qualquer FACTION; ADMIN/GREEN somente FACTIONs vinculadas à própria conta. A autorização consulta sessão HTTP, conta e vínculos no backend. A gestão de FACTION também exige sessão e vínculo; ADMIN/GREEN não podem transferir uma loja para outra conta. A administração de ACC e alteração de `acc_code` é reservada a DEV.

## Configuração atual do banco

O `application.properties` recebido usa `jdbc:h2:mem:testdb`, ou seja, a aplicação inicializa com H2 em memória, não com MySQL. Esta implementação mantém H2 em memória e acrescenta apenas a migration aditiva V6. Pedidos antigos inseridos por migrations não recebem eventos retroativos fictícios; a primeira alteração/exclusão após a V6 é registrada normalmente. Para usar MySQL será necessário configurar o driver e a URL/credenciais correspondentes.


# PI v8 — Alteração e exclusão de pedidos

## Funcionalidade entregue

- `detalhes-pedidos.html` apresenta o botão **Alterar pedido** apenas para perfis `DEV`, `ADMIN` e `GREEN`.
- O botão abre `editar-pedido.html?id={idInterno}`. A página reaproveita o layout de `novo-pedido.html`, carrega os dados atuais e permite editar loja vinculada, cliente, nome/descrição do produto, quantidade, valor, modelo, tecido, status, etapa e previsão.
- O botão **Alterar pedido** envia `PUT /pedidos/{id}`.
- O botão **Deletar pedido** abre uma confirmação visual com o título “Excluir pedido”, texto com o número do pedido e ações “Excluir” e “Cancelar”. A confirmação envia `DELETE /pedidos/{id}`.
- A ação de exclusão não é executada até o usuário confirmar no modal.

## Autorização

A interface usa `acc_code` retornado pelo login para exibir ou ocultar o botão de alteração. A autorização efetiva é feita no backend: `ACCController` cria uma sessão HTTP no login; `PedidoPermissaoService` lê o ID da conta dessa sessão, consulta o `acc_code` diretamente no banco e valida o pedido.

- `DEV`: pode gerenciar pedidos de qualquer FACTION.
- `ADMIN` e `GREEN`: podem gerenciar pedidos apenas de FACTIONs vinculadas à própria conta.
- Outros perfis: recebem HTTP 403. Sem sessão válida, a API responde HTTP 401.
- O `PUT` valida tanto a FACTION atual do pedido quanto a FACTION de destino, impedindo transferência para uma loja sem vínculo.
- `PUT /accs/{id}` e `DELETE /accs/{id}` também exigem sessão do perfil `DEV`, para impedir que uma conta altere seu próprio `acc_code` por um endpoint de administração aberto.

A sessão dura 30 minutos sem atividade. O frontend envia cookies de sessão (`credentials: include`) e usa o mesmo host do Live Server para chamar a API (`127.0.0.1` ou `localhost`). O logout invalida a sessão no servidor.

## Histórico

O serviço de pedidos grava os eventos `UPDATE` e `DELETE` em `historico_pedido` dentro da mesma transação da alteração/exclusão. O campo `app_usuario_id` recebe o ID da conta autenticada quando compatível com a coluna.

Pedidos de demonstração antigos que não possuem histórico continuam disponíveis para consulta e edição. Não são criados eventos `INSERT` retroativos fictícios. A primeira alteração futura gera `UPDATE`; a exclusão gera `DELETE`.


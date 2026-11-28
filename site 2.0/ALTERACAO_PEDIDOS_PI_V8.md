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
- `PUT /accs/{id}` e `DELETE /accs/{id}` também exigem sessão do perfil `DEV`, para impedir que uma conta altere seu próprio `acc_code` por um endpoint de administração aberto. A gestão de FACTION também exige sessão e vínculo; ADMIN/GREEN não podem transferir uma FACTION para outra conta.

A sessão dura 30 minutos sem atividade. O frontend envia cookies de sessão (`credentials: include`) e usa o mesmo host do Live Server para chamar a API (`127.0.0.1` ou `localhost`). O logout invalida a sessão no servidor.

## Histórico

O serviço de pedidos grava os eventos `UPDATE` e `DELETE` em `historico_pedido` dentro da mesma transação da alteração/exclusão. O campo `app_usuario_id` recebe o ID da conta autenticada quando compatível com a coluna.

Pedidos de demonstração antigos que não possuem histórico continuam disponíveis para consulta e edição. Não são criados eventos `INSERT` retroativos fictícios. A primeira alteração futura gera `UPDATE`; a exclusão gera `DELETE`.

### Campos auditados pela V6

A migration `V6__ampliar_auditoria_pedidos.sql` adiciona valores `old_`/`new_` de número do pedido, código, nome da loja, produto, descrição, cliente, modelo, tecido e tempo. Com os campos originais da V4, o histórico descreve loja/FACTION, responsável, status, processo, quantidade, previsão e custo. As colunas adicionais são anuláveis para preservar os eventos anteriores à migration. `historico.html` e a linha do tempo de detalhes exibem as diferenças dos campos alterados.

Pedidos de demonstração antigos não recebem eventos retroativos artificiais. Quando um deles for alterado, o evento `UPDATE` passa a guardar o estado anterior e o novo; se for excluído, o evento `DELETE` guarda o estado imediatamente anterior à exclusão.

## Testes necessários no VS Code

1. Reiniciar a API após a alteração, confirmar compilação com Java 17 e verificar que o Flyway aplica a migration V6.
2. Fazer login com uma conta `ADMIN`, `GREEN` ou `DEV`; abrir detalhes e verificar o botão **Alterar pedido**.
3. Alterar um campo (por exemplo, quantidade/status) e conferir `PUT /pedidos/{id}`; verificar o novo evento `UPDATE` em `GET /historicos/pedidos?id_registro={id}`.
4. Abrir novamente a página de edição, clicar em **Deletar pedido**, cancelar e confirmar que o pedido permanece.
5. Repetir e confirmar a exclusão; verificar `204 No Content`, evento `DELETE` no histórico e `404 Not Found` ao consultar o pedido removido.
6. Fazer login com uma conta de perfil diferente de `DEV`, `ADMIN` e `GREEN`; confirmar que o botão não aparece e que chamadas diretas `PUT`/`DELETE` recebem HTTP 403.
7. Testar `ADMIN`/`GREEN` tentando alterar um pedido de FACTION não vinculada; confirmar HTTP 403.

## Ambiente

- Java 17, Spring Boot 4.1.1, porta 8080.
- Banco H2 em memória, mantido conforme orientação do projeto.
- Frontend HTML/CSS/JavaScript via Live Server (porta 5500).

A compilação Maven não foi concluída neste ambiente porque o Maven Wrapper não conseguiu baixar a distribuição Maven 3.10.0. A validação JavaScript com `node --check` e a verificação estrutural dos arquivos frontend serão registradas separadamente; a compilação integrada e os cenários acima ainda devem ser executados no computador da equipe.

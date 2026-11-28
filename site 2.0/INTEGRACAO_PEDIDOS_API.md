# Vestis Express — Integração Beta v1.4 + API v15 corrigida

## Fluxo de loja e origem do pedido

A tela `lojas.html` agora consulta `GET /factions` e grava lojas por `POST /factions`. O backend associa a nova loja à conta autenticada; o navegador não escolhe nem envia o `id_account`.

O formulário persiste nome, responsável, e-mail, CNPJ, telefone, cidade e endereço. A FACTION recebe `faction_id` sequencial, `faction_score=0` e status `ATIVA` no servidor.

A tela `novo-pedido.html` continua carregando as lojas por `GET /dashboard/{idAccount}`. O pedido envia `id_faction`, mas o backend confirma a sessão, verifica o vínculo da FACTION com a conta e obtém `nome_da_loja` diretamente do cadastro real. O nome da origem não é mais confiado ao texto enviado pelo navegador.

A lista `pedidos.html` aceita `?factionId={id}` para abrir os pedidos de uma loja específica a partir da página Lojas.

## Fluxo automático de prazo

A API verifica os pedidos na inicialização e a cada minuto. Um pedido com `date_p_entrega` anterior ao dia atual e que não esteja entregue recebe `card="Com ocorrência"`. Quando ainda não houver texto de ocorrência, a API grava a causa com a data do prazo vencido em `PEDIDO.ocorrencia`. A ocorrência e seu antes/depois passam a ser armazenados na auditoria.

Pedidos com `card="Entregue"` ou processo `Entregue` são ignorados. A marcação automática só ocorre uma vez enquanto o pedido permanecer com esse status.

## Rotas principais

- `POST /accs/login`: autentica e cria sessão HTTP.
- `GET /factions`: lista FACTIONs da conta autenticada; DEV pode consultar todas.
- `POST /factions`: cria loja para a conta da sessão (perfis DEV, ADMIN e GREEN).
- `GET /dashboard/{idAccount}`: lojas e pedidos vinculados à conta.
- `POST /pedidos`: exige sessão e vínculo com a FACTION de origem.
- `PUT /pedidos/{id}` / `DELETE /pedidos/{id}`: exigem perfil e vínculo autorizados, com auditoria.
- `GET /historicos/pedidos`: histórico de pedidos, incluindo ocorrência.

## Migrações novas

- V8: adiciona `PEDIDO.ocorrencia` e campos `old_ocorrencia` / `new_ocorrencia` em `historico_pedido`.
- V9: adiciona responsável, CNPJ, telefone, cidade, endereço e status à FACTION; aumenta o tamanho do e-mail para 128 caracteres.

Não edite V1–V7 já aplicadas. Em bancos persistentes, faça backup antes de aplicar as novas migrações. O arquivo `application.properties` enviado continua apontando para H2 em memória.

## Limites desta integração

O cadastro/listagem de lojas foi conectado ao backend. O módulo de funcionários, convites, salários e vínculo de pedidos a funcionários dentro de `lojas.html` ainda permanece demonstrativo e usa `localStorage`; ele não cria contas nem permissões no banco. CNPJ/telefone/endereço agora ficam persistidos na FACTION, mas não são usados como credenciais.

A exclusão de uma loja pela rota existente continua protegida por sessão e perfil. Recomenda-se não excluir FACTIONs com pedidos associados; o sistema preserva `id_faction` no pedido para manter a origem histórica.

## Como testar

1. Inicie a API na pasta `VestisExpress` com `./mvnw.cmd clean spring-boot:run`.
2. Confirme no log que Flyway aplicou V8 e V9.
3. Abra o site pelo Live Server em `http://127.0.0.1:5500` ou `http://localhost:5500`.
4. Entre novamente para criar a sessão HTTP.
5. Em Lojas, confira as lojas vindas da API e cadastre uma loja de teste.
6. Confirme que a loja aparece na lista e em Novo pedido.
7. Cadastre um pedido escolhendo essa loja e confira `id_faction` + `nome_da_loja` na resposta de `GET /pedidos`.
8. Para testar prazo, use um pedido não entregue com `date_p_entrega` anterior a hoje; confira o status, o texto `ocorrencia` e o evento UPDATE em Histórico.
9. Repita com um pedido entregue e confirme que ele não recebe ocorrência automática.

Os funcionários e convites continuam sendo um protótipo local, sem integração de backend nesta entrega.

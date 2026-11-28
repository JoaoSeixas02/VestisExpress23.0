# Beta v1.7 — equipe da loja e convites

## `lojas.html`
- Remove os dados fictícios de funcionários/pedidos que antes eram mantidos em `localStorage`.
- Carrega os funcionários pelo endpoint `GET /factions/{idFaction}/funcionarios`.
- Permite ao responsável da loja ou DEV alterar nível de acesso e salário-base via `PUT /factions/{idFaction}/funcionarios/{vinculoId}`.
- Exibe nome, e-mail, nível, pedidos sob responsabilidade, soma dos custos dos pedidos concluídos e total a pagar.
- O indicador considera somente pedidos da FACTION e do funcionário selecionados, com `card=FINALIZADO` e `process_name=Entregue`.
- Convida uma conta já cadastrada com `POST /factions/{idFaction}/convites`.

## Dashboard
- Consulta `GET /convites/me`.
- Exibe convite pendente com loja, responsável, nível e salário-base.
- Os botões Aceitar/Recusar chamam `POST /convites/{id}/aceitar` e `POST /convites/{id}/recusar`.

## Permissões por loja
- A interface consulta `GET /factions/{id}/permissoes` para controlar os botões de pedido.
- A API continua sendo a autoridade final: GREEN/YELLOW vinculados podem escrever pedidos na loja; RED pode consultar.
- Apenas responsável da loja ou DEV recebe a área de gestão da equipe/convites.

## Compatibilidade
- Os níveis usados na interface são GREEN, YELLOW e RED. O alias `GRREN` do documento é normalizado para GREEN no backend.
- As mensagens de erro aceitam o campo `mensagem` da API, além de `detail`, `message` e `error`.
- Convites são exibidos dentro da Dashboard; esta etapa não envia e-mail externo.

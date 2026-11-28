# API v18 — Funcionários e convites por loja

## O que mudou
- Migration V10 cria `faction_funcionario` e `faction_convite`.
- Vínculos armazenam nível de acesso por loja e salário-base por loja; não alteram `ACC.acc_code` global.
- A lista de FACTIONs, pedidos e Dashboard inclui lojas em que a conta é proprietária ou funcionária vinculada.
- GREEN e YELLOW podem escrever pedidos na loja vinculada; RED tem acesso somente de leitura. DEV conserva acesso total. A gestão de funcionários/convites é exclusiva do responsável da loja ou DEV.
- A primeira loja pode ser cadastrada por qualquer conta autenticada. A partir da segunda, exige `premium_check=true` ou `acc_code=DEV/ADMIN`.
- Convites são identificados por e-mail de uma conta já cadastrada. Uma conta só mantém um convite pendente; convite novo substitui o anterior.
- Aceitar cria o vínculo; recusar marca o convite como recusado.
- `GRREN` aparece como provável erro de digitação no documento de requisitos; a aplicação aceita esse alias e normaliza para `GREEN`, que é o código usado no modelo ACC existente.

## Endpoints
- `GET /factions/{idFaction}/funcionarios` — lista equipe e indicadores.
- `PUT /factions/{idFaction}/funcionarios/{vinculoId}` — atualiza nível e salário-base.
- `POST /factions/{idFaction}/convites` — convida uma conta por e-mail existente.
- `GET /convites/me` — lista convites pendentes da conta autenticada.
- `POST /convites/{id}/aceitar` — aceita e cria vínculo.
- `POST /convites/{id}/recusar` — recusa convite.

## Indicadores
- Pedidos sob responsabilidade: quantidade de pedidos da loja com `id_responsavel` igual ao ID da ACC.
- Pedidos concluídos (R$): soma de `custo` dos pedidos da loja, daquela ACC, com `card=FINALIZADO` e `process_name=Entregue`.
- A pagar (R$): salário-base do vínculo + soma dos custos desses pedidos concluídos, seguindo literalmente a fórmula do documento recebido.

## Observações
- O campo `id_responsavel` em PEDIDO é INT; portanto, IDs de ACC usados como responsáveis devem caber nesse tipo.
- A exclusão de funcionário não foi implementada, pois o documento pede alteração dos dados e não descreve a regra de remoção.
- Convites são enviados para contas já cadastradas. Não há envio de e-mail externo nessa etapa; o convite aparece na Dashboard após login.

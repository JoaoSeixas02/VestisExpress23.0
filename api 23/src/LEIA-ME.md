# VestisExpress — API v18

API integrada ao Website Beta v1.7. Abra esta pasta no IntelliJ IDEA e carregue o projeto Maven pelo `pom.xml`.

## Executar no IntelliJ / Windows

1. Abra a pasta `API` (ou o `pom.xml`) no IntelliJ.
2. Abra `src/main/java/com/brotherhood/VestisExpress/VestisExpressApplication.java`.
3. Execute `VestisExpressApplication`.
4. Confirme no console `Tomcat started on port 8080` e `Successfully applied 10 migrations` na primeira execução deste banco.

Também é possível usar o wrapper no terminal do Windows:

```powershell
.\mvnw.cmd clean spring-boot:run
```

## Novidade da V10 — funcionários e convites por loja

- `faction_funcionario` guarda o vínculo entre uma ACC e uma FACTION, com nível e salário-base específicos daquela loja.
- `faction_convite` guarda convites, aceite, recusa e substituição de convites pendentes.
- O vínculo de funcionário não altera `ACC.acc_code` global.

### Endpoints novos

- `GET /factions/{idFaction}/funcionarios`
- `PUT /factions/{idFaction}/funcionarios/{vinculoId}`
- `POST /factions/{idFaction}/convites`
- `GET /convites/me`
- `POST /convites/{id}/aceitar`
- `POST /convites/{id}/recusar`
- `GET /factions/{id}/permissoes`

A gestão de funcionários e convites pertence ao responsável da loja ou ao perfil DEV. GREEN e YELLOW vinculados podem criar/editar/excluir pedidos naquela loja; RED tem acesso somente de leitura. A API confere as permissões no servidor, além dos controles visuais do site.

## Regras de lojas

A primeira loja pode ser cadastrada por uma conta autenticada. A partir da segunda, a conta precisa ter `premium_check=true` ou `acc_code=DEV/ADMIN`.

## Indicadores de funcionários

- Pedidos sob responsabilidade: quantidade de pedidos da FACTION com `id_responsavel` igual à ACC do funcionário.
- Pedidos concluídos: soma de `custo` para essa FACTION e ACC quando `card=FINALIZADO` e `process_name=Entregue`.
- A pagar: salário-base + soma dos custos concluídos, conforme a fórmula literal do documento de requisitos.

## Observações importantes

- O documento de requisitos escreve `GRREN`; a aplicação aceita esse alias, mas salva e exibe o código canônico `GREEN`, compatível com as contas existentes.
- Convites são destinados a contas já cadastradas e aparecem na Dashboard; esta etapa não envia e-mail externo.
- A exclusão de vínculo de funcionário não foi incluída porque o documento não especifica essa operação.
- O perfil atual usa H2 em memória. Ao reiniciar a API, os dados de teste são recriados; convites, vínculos e alterações feitos durante a sessão são perdidos.
- MySQL não foi validado nesta etapa. A migration V10 foi criada para os tipos de chave atuais do projeto; antes de migrar o banco de produção, deve ser testada em uma cópia do schema MySQL.

Consulte `ATUALIZACAO_API_V18_FUNCIONARIOS_CONVITES.md`.

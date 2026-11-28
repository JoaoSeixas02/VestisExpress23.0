# VestisExpress API v15 — revisão de integração com a Beta v1.4

## Correções incluídas

1. **Origem do pedido:** `POST /pedidos` e `PUT /pedidos/{id}` validam a loja (FACTION) contra a sessão autenticada. A API define `id_faction` e `nome_da_loja` a partir do registro real no banco; não confia no nome enviado pelo navegador.
2. **Cadastro das lojas:** `FactionMapper` mapeia corretamente `faction_score`, `id_account`, `nome_da_loja` e `email`. `GET /factions` lista lojas autorizadas e `POST /factions` persiste os dados do formulário Beta v1.4 na FACTION.
3. **Dados adicionais da loja:** entidade/DTO/request incluem responsável, CNPJ, telefone, cidade, endereço e status. A nova migration V9 adiciona as colunas e amplia o e-mail. Os IDs de conta e loja são definidos/validados no backend.
4. **Prazo:** `PedidoPrazoService` copia o campo `ocorrencia` na fotografia anterior, corrige a chamada ao construtor e grava uma descrição automática quando um pedido não entregue ultrapassa a previsão.
5. **Auditoria:** a migration V8 adiciona `PEDIDO.ocorrencia` e os campos `old_ocorrencia` / `new_ocorrencia`; o histórico passa a registrar o texto antes/depois.
6. **Preservação na edição:** quando o formulário não envia `ocorrencia`, o valor existente permanece; uma string vazia permite remoção explícita.
7. **Escopo de conta:** painel, listagem/detalhe de pedidos, lojas e histórico exigem sessão e são limitados às FACTIONs da conta. DEV mantém acesso global. A API bloqueia consultas do dashboard para outra conta por simples troca do ID na URL.
8. **Compatibilidade do front-end:** a Beta v1.4 envia cookies de sessão no dashboard e nas chamadas da API. O módulo compartilhado do site importa, quando possível, cadastros antigos mantidos em `localStorage` para o banco antes de carregar o dashboard/contexto, sem apagar os dados locais.

## Migrations

- `V8__adicionar_ocorrencia_pedido.sql`
- `V9__ampliar_dados_da_loja.sql`

As migrations V1–V7 foram preservadas. A conexão continua usando H2 em memória. A V9 usa sintaxe de H2; a futura migração para MySQL precisará de adaptação e teste específico.

## Validações executadas nesta entrega

- Sintaxe Java: parser do JDK percorreu os 54 arquivos `.java` sem erros de sintaxe.
- Sintaxe JavaScript: `node --check` passou em todos os arquivos `.js` do site.
- Verificações estáticas: presença das migrations V8/V9, cópia de `ocorrencia`, preservação do campo em updates, validação da origem, escopo de sessão para dashboard/pedidos/histórico e importação de lojas locais.

**Limitação:** não foi possível executar `mvn package` neste ambiente porque o Maven Wrapper não conseguiu baixar a distribuição do Maven de `repo.maven.apache.org`. Portanto, o build integrado, as migrations efetivas em H2 e os testes de ponta a ponta precisam ser concluídos no computador de desenvolvimento, com a rede/dependências disponíveis.

## Execução local (Windows / PowerShell)

1. Abra a pasta `VestisExpress`.
2. Execute `.\mvnw.cmd clean spring-boot:run`.
3. Confirme V8 e V9 no log do Flyway.
4. Abra a Beta v1.4 no Live Server, use o mesmo host em toda a sessão e faça login novamente.

Consulte também `INTEGRACAO_PEDIDOS_API.md` na pasta do site para o roteiro completo.

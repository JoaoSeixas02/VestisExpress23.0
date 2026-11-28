# Atualização corretiva — API v15 + Website Beta v1.4

Este pacote corrige a integração entre cadastro de loja, origem dos pedidos e controle de prazo.

Ver `src/main/resources/db/migration/V8__adicionar_ocorrencia_pedido.sql` e `V9__ampliar_dados_da_loja.sql`.
Para instruções de execução e testes, consulte `site PI/INTEGRACAO_PEDIDOS_API.md` no pacote integrado.

A configuração entregue permanece em H2 em memória. A aplicação das migrações em um banco persistente deve ser precedida por backup.

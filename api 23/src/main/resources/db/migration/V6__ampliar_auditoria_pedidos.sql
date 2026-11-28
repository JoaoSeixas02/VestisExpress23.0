-- Amplia a auditoria para registrar o antes/depois dos campos editáveis do pedido.
-- Colunas anuláveis preservam os eventos de histórico anteriores à V6.
ALTER TABLE historico_pedido ADD COLUMN old_pedido_id INT;
ALTER TABLE historico_pedido ADD COLUMN new_pedido_id INT;
ALTER TABLE historico_pedido ADD COLUMN old_code_var INT;
ALTER TABLE historico_pedido ADD COLUMN new_code_var INT;
ALTER TABLE historico_pedido ADD COLUMN old_nome_da_loja VARCHAR(64);
ALTER TABLE historico_pedido ADD COLUMN new_nome_da_loja VARCHAR(64);
ALTER TABLE historico_pedido ADD COLUMN old_nome VARCHAR(64);
ALTER TABLE historico_pedido ADD COLUMN new_nome VARCHAR(64);
ALTER TABLE historico_pedido ADD COLUMN old_pedido_texto VARCHAR(128);
ALTER TABLE historico_pedido ADD COLUMN new_pedido_texto VARCHAR(128);
ALTER TABLE historico_pedido ADD COLUMN old_cliente VARCHAR(32);
ALTER TABLE historico_pedido ADD COLUMN new_cliente VARCHAR(32);
ALTER TABLE historico_pedido ADD COLUMN old_modelo VARCHAR(32);
ALTER TABLE historico_pedido ADD COLUMN new_modelo VARCHAR(32);
ALTER TABLE historico_pedido ADD COLUMN old_tecido VARCHAR(32);
ALTER TABLE historico_pedido ADD COLUMN new_tecido VARCHAR(32);
ALTER TABLE historico_pedido ADD COLUMN old_tempo INT;
ALTER TABLE historico_pedido ADD COLUMN new_tempo INT;

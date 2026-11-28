-- Registra a fotografia inicial dos pedidos antigos que ainda nao possuem auditoria.
-- CARGA_INICIAL identifica que o evento veio dos dados existentes na migracao,
-- e nao de uma acao manual executada nesta versao da aplicacao.
-- A data original do pedido (date_born) e preservada quando estiver disponivel.

INSERT INTO historico_pedido (
    id_registro, operacao, data_hora, usuario_db, app_usuario_id,
    old_id_faction, old_id_responsavel, old_card, old_process_name,
    old_quantidade, old_date_p_entrega, old_custo,
    new_id_faction, new_id_responsavel, new_card, new_process_name,
    new_quantidade, new_date_p_entrega, new_custo,
    new_pedido_id, new_code_var, new_nome_da_loja, new_nome,
    new_pedido_texto, new_cliente, new_modelo, new_tecido, new_tempo
)
SELECT
    p.id, 'INSERT', COALESCE(p.date_born, CURRENT_TIMESTAMP), 'CARGA_INICIAL', NULL,
    NULL, NULL, NULL, NULL, NULL, NULL, NULL,
    p.id_faction, p.id_responsavel, p.card, p.process_name,
    p.quantidade, p.date_p_entrega, p.custo,
    p.pedido_id, p.code_var, p.nome_da_loja, p.nome,
    p.pedido_texto, p.cliente, p.modelo, p.tecido, p.tempo
FROM PEDIDO p
WHERE NOT EXISTS (
    SELECT 1
    FROM historico_pedido h
    WHERE h.id_registro = p.id
);

-- Registra a causa textual da ocorrência e permite auditá-la.
ALTER TABLE PEDIDO ADD COLUMN ocorrencia VARCHAR(512);
ALTER TABLE historico_pedido ADD COLUMN old_ocorrencia VARCHAR(512);
ALTER TABLE historico_pedido ADD COLUMN new_ocorrencia VARCHAR(512);

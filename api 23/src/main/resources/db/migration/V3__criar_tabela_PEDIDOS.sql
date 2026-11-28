/*[TABELA PEDIDOS]___________________________________________________
\__________________________________________________________________*/
CREATE TABLE PEDIDO (
-- CORE VARIABLES ----------------------------------------------
id INT PRIMARY KEY AUTO_INCREMENT,
pedido_id INT NOT NULL, -- #[OTHER ID]
id_faction INT NOT NULL,
id_responsavel INT NOT NULL,
code_var INT NOT NULL,
nome VARCHAR(64) NOT NULL,
-- PEDIDO VARIABLES ---------------------------------------------
nome_da_loja VARCHAR(64) NOT NULL,
--
card VARCHAR(16) NOT NULL, -- #[NONE//A FAZER//EM PRODUÇÃO//FINALIZADO//Com ocorrência//Em trânsito//Entregue]
process_name VARCHAR(16) NOT NULL, -- # [Corte,Costura,Pintura,Acabamento,Concluido,Entregue]
pedido_texto VARCHAR(128) NOT NULL,
-- PRODUCT VARIABLES ---------------------------------------------
cliente VARCHAR(32) NOT NULL,
modelo VARCHAR(32),
tecido VARCHAR(32),
quantidade INT NOT NULL,
-- TIME VARIABLES ---------------------------------------------
date_born TIMESTAMP, -- #[born data]
date_update TIMESTAMP, -- #[update when changed]
date_p_entrega TIMESTAMP, -- #[data estimada]
-- CASH VARIABLES ---------------------------------------------
custo DECIMAL(12,2) NOT NULL, -- #[valor em R$XX,XX]
tempo INT NOT NULL -- #[Tempo em minutos]
);

/*[PEDIDO - INSERTS]________________________________________________
\__________________________________________________________________*/
INSERT INTO PEDIDO (
    pedido_id, id_faction, id_responsavel, code_var, nome, nome_da_loja, card, process_name, pedido_texto, cliente, modelo, tecido, quantidade, date_born, date_update, date_p_entrega, custo, tempo
) VALUES
-- Faction 1 (Super_Blue)
(1, 1, 1, 0, 'Uniforme Esportivo', 'Super_Blue', 'EM PRODUÇÃO', 'Costura', 'Estampa central em silk screen', 'Academia Alpha', 'Camiseta DryFit', 'Poliéster', 100, '2025-05-01 08:00:00', NOW(), '2025-05-20 18:00:00', 2500.00, 480),
(2, 1, 1, 0, 'Jaleco Hospitalar', 'Super_Blue', 'A FAZER', 'Corte', 'Bordado no bolso esquerdo', 'Hospital Central', 'Manga Longa', 'Gabrardine', 50, '2025-05-02 09:30:00', NOW(), '2025-05-25 18:00:00', 3750.00, 360),
(3, 1, 1, 0, 'Camisa Polo Corporate', 'Super_Blue', 'FINALIZADO', 'Entregue', 'Gola retilínea personalizada', 'Tech Solutions', 'Polo Tradicional', 'Piquet', 200, '2025-04-10 10:00:00', NOW(), '2025-05-05 12:00:00', 7000.00, 960),
(4, 1, 1, 0, 'Bermuda Tactel', 'Super_Blue', 'EM PRODUÇÃO', 'Pintura', 'Sublimação total com estampa floral', 'Surf Shop BR', 'Bermuda Praia', 'Tactel', 150, '2025-05-03 14:00:00', NOW(), '2025-05-28 18:00:00', 4200.00, 600),
-- Faction 2 (orange_juicy)
(5, 2, 2, 0, 'Vestido Verão', 'orange_juicy', 'EM PRODUÇÃO', 'Corte', 'Tecido leve com estampa exclusiva', 'Boutique Z', 'Vestido Midi', 'Viscose', 80, '2025-05-04 11:00:00', NOW(), '2025-05-22 18:00:00', 3200.00, 400),
(6, 2, 2, 0, 'Calça Jeans Slim', 'orange_juicy', 'A FAZER', 'Corte', 'Lavagem estonada', 'Moda Urbana', 'Slim Fit', 'Jeans Denim', 120, '2025-05-05 13:15:00', NOW(), '2025-05-30 18:00:00', 6000.00, 720),
(7, 2, 2, 0, 'Jaqueta Jeans', 'orange_juicy', 'EM PRODUÇÃO', 'Acabamento', 'Aplicação de botões de metal', 'Moda Urbana', 'Jaqueta Oversized', 'Jeans Heavy', 40, '2025-04-20 15:30:00', NOW(), '2025-05-15 18:00:00', 4800.00, 540),
(8, 2, 2, 0, 'Saia Plissada', 'orange_juicy', 'FINALIZADO', 'Concluido', 'Acabamento da barra em overloque', 'Boutique Z', 'Saia Evasê', 'Crempe', 60, '2025-04-15 09:00:00', NOW(), '2025-05-10 18:00:00', 2100.00, 300),
-- Faction 3 (Red_Velvet_Store)
(9, 3, 2, 0, 'Moletom Canguru', 'Red_Velvet_Store', 'EM PRODUÇÃO', 'Costura', 'Touro forrado com cadarço grosso', 'StreetWear Co', 'Moletom Com Capuz', 'Algodão Flanelado', 90, '2025-05-02 10:00:00', NOW(), '2025-05-26 18:00:00', 5850.00, 650),
(10, 3, 2, 0, 'Top Fitness Premium', 'Red_Velvet_Store', 'A FAZER', 'Corte', 'Elástico personalizado na base', 'Lia Activewear', 'Top Nadador', 'Suplex', 300, '2025-05-06 08:30:00', NOW(), '2025-06-01 18:00:00', 4500.00, 420),
(11, 3, 2, 0, 'Legging Cós Alto', 'Red_Velvet_Store', 'EM PRODUÇÃO', 'Pintura', 'Estampa lateral refletiva', 'Lia Activewear', 'Legging Ankle', 'Suplex Poliamida', 250, '2025-05-01 16:00:00', NOW(), '2025-05-24 18:00:00', 6250.00, 500),
(12, 3, 2, 0, 'Camiseta Oversized', 'Red_Velvet_Store', 'FINALIZADO', 'Entregue', 'Gola de 3cm em ribana', 'StreetWear Co', 'Streetwear Heavy', 'Algodão 26.1', 500, '2025-04-01 07:00:00', NOW(), '2025-04-30 18:00:00', 12500.00, 1200);

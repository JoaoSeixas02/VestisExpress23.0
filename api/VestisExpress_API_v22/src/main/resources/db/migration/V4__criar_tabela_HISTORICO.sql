/*[TABELA HISTORICO]___________________________________________________
\____________________________________________________________________*/
CREATE TABLE historico_acc (
id_historico INT PRIMARY KEY AUTO_INCREMENT,
-- DADOS DA AUDITORIA
id_registro INT NOT NULL, -- Refere-se ao ID da tabela ACC
operacao VARCHAR(10) NOT NULL, -- INSERT, UPDATE, DELETE
data_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
usuario_db VARCHAR(50), -- Usuário do MySQL
app_usuario_id INT, -- ID do usuário da aplicação (via variável de sessão)

-- VALORES ANTIGOS (OLD)
old_acc_status INT,
old_email VARCHAR(32),
old_acc_password VARCHAR(16),
old_acc_pin VARCHAR(4),
old_acc_code VARCHAR(8),
old_premium_check BOOLEAN,
old_salario DECIMAL(12,2),

-- VALORES NOVOS (NEW)
new_acc_status INT,
new_email VARCHAR(16),
new_acc_password VARCHAR(16),
new_acc_pin VARCHAR(4),
new_acc_code VARCHAR(8),
new_premium_check BOOLEAN,
new_salario DECIMAL(12,2)

-- Nota: Não incluí todos os campos para não onerar o banco inutilmente.
-- Foquei nos dados críticos (status, segurança, permissões e salário).
);
CREATE TABLE historico_faction (
id_historico INT PRIMARY KEY AUTO_INCREMENT,
id_registro INT NOT NULL,
operacao VARCHAR(10) NOT NULL,
data_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
usuario_db VARCHAR(50),
app_usuario_id INT,

-- VALORES ANTIGOS (OLD)
old_nome VARCHAR(64),
old_faction_score INT,
old_id_account INT,
old_nome_da_loja VARCHAR(64),

-- VALORES NOVOS (NEW)
new_nome VARCHAR(64),
new_faction_score INT,
new_id_account INT,
new_nome_da_loja VARCHAR(64)
);
CREATE TABLE historico_pedido (
id_historico INT PRIMARY KEY AUTO_INCREMENT,
id_registro INT NOT NULL,
operacao VARCHAR(10) NOT NULL,
data_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
usuario_db VARCHAR(50),
app_usuario_id INT,

-- VALORES ANTIGOS (OLD)
old_id_faction INT,
old_id_responsavel INT,
old_card VARCHAR(16),
old_process_name VARCHAR(16),
old_quantidade INT,
old_date_p_entrega TIMESTAMP,
old_custo DECIMAL(12,2),

-- VALORES NOVOS (NEW)
new_id_faction INT,
new_id_responsavel INT,
new_card VARCHAR(16),
new_process_name VARCHAR(16),
new_quantidade INT,
new_date_p_entrega TIMESTAMP,
new_custo DECIMAL(12,2)
);
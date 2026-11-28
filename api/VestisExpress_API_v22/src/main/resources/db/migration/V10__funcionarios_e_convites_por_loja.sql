-- V10: vínculos de funcionários e convites por loja.
-- O nível de acesso é específico da FACTION; não altera ACC.acc_code global.
CREATE TABLE faction_funcionario (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    faction_id INT NOT NULL,
    acc_id INT NOT NULL,
    nivel_acesso VARCHAR(8) NOT NULL,
    salario_base DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NULL,
    CONSTRAINT uq_faction_funcionario UNIQUE (faction_id, acc_id),
    CONSTRAINT fk_ff_faction FOREIGN KEY (faction_id) REFERENCES FACTION(id),
    CONSTRAINT fk_ff_acc FOREIGN KEY (acc_id) REFERENCES ACC(id),
    CONSTRAINT ck_ff_nivel CHECK (nivel_acesso IN ('GREEN', 'YELLOW', 'RED')),
    CONSTRAINT ck_ff_salario CHECK (salario_base >= 0)
);

CREATE INDEX idx_ff_acc ON faction_funcionario(acc_id);
CREATE INDEX idx_ff_faction ON faction_funcionario(faction_id);

CREATE TABLE faction_convite (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    faction_id INT NOT NULL,
    id_convidante INT NOT NULL,
    id_convidado INT NOT NULL,
    nivel_acesso VARCHAR(8) NOT NULL,
    salario_base DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(16) NOT NULL DEFAULT 'PENDENTE',
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    respondido_em TIMESTAMP NULL,
    CONSTRAINT fk_fc_faction FOREIGN KEY (faction_id) REFERENCES FACTION(id),
    CONSTRAINT fk_fc_convidante FOREIGN KEY (id_convidante) REFERENCES ACC(id),
    CONSTRAINT fk_fc_convidado FOREIGN KEY (id_convidado) REFERENCES ACC(id),
    CONSTRAINT ck_fc_nivel CHECK (nivel_acesso IN ('GREEN', 'YELLOW', 'RED')),
    CONSTRAINT ck_fc_salario CHECK (salario_base >= 0),
    CONSTRAINT ck_fc_status CHECK (status IN ('PENDENTE', 'ACEITO', 'RECUSADO', 'SUBSTITUIDO'))
);

CREATE INDEX idx_fc_convidado_status ON faction_convite(id_convidado, status);
CREATE INDEX idx_fc_faction_status ON faction_convite(faction_id, status);

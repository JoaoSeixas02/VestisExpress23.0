
/*[TABELA ACCOUNT]______________________________________________________________
\______________________________________________________________________________*/
CREATE TABLE ACC (
    -- CORE VARIABLES ----------------------------------------------
                     id INT PRIMARY KEY AUTO_INCREMENT,
                     codigo_id INT, -- [OTHER ID]
                     acc_status INT, -- [0 = created; 1 = pin Created; 2 = email validate]
    -- PERSON VARIABLES ----------------------------------------------
                     nome VARCHAR(32) NOT NULL,
                     email VARCHAR(32) NOT NULL,
                     telefone VARCHAR(32),
                     birth_datatime TIMESTAMP,
    -- SECURITY VARIABLES --------------------------------------------
                     acc_password VARCHAR(255) NOT NULL,
                     acc_pin VARCHAR(4), -- [from 0000 to 9999 only num from txt]
                     login_datatime TIMESTAMP, -- [update when login]
    -- ACCOUNT VARIABLES ---------------------------------------------
                     acc_var INT NOT NULL, -- [Dummy variable]
                     acc_code VARCHAR(8), -- [DEV,ADMIN,*GRAY*,GREEN,YELLOW,RED]
    -- [DEV] = Dev only full access
    -- [ADMIN] = Full access to own Faction
    -- *GRAY* = *PREMIUM CUSTOM ACCESS*
    -- [GREEN] = Supervisor Grade powerful access
    -- [YELLOW] = Gerente Grade access
    -- [RED] = Only leitura access
                     faction_address VARCHAR(64),
    -- PREMIUM VARIABLES ---------------------------------------------
                     premium_check BOOLEAN,
                     premium_score INT,
                     premium_datetime TIMESTAMP, -- [the expire datatime]

                     salario DECIMAL(12,2)
);


/*[ACC - INSERTS]_______________________________________________________________
\\==============================================================================
[TEMPLATE PARA NOVOS INSERTs NA TABELA ACC]
Copie o bloco abaixo, remova os comentários de linha (--) do INSERT
e substitua as tags <valor> pelos dados reais do novo usuário.
\\==============================================================================

INSERT INTO ACC (
    codigo_id,
    acc_status,
    nome,
    email,
    birth_datatime,
    acc_password,
    acc_pin,
    login_datatime,
    acc_var,
    acc_code,
    faction_address,
    premium_check,
    premium_score,
    premium_datetime,
    salario
) VALUES (
    <int_codigo_id_aqui>,
    <int_status_0_1_ou_2>,
    '<string_nome_max_32_chars>',
    '<string_email_max_32_chars>',
    '<datetime_YYYY-MM-DD HH:MM:SS>',
    '<string_senha_max_16_chars>',
    '<string_pin_4_numeros>',
    NOW(), -- ou <datetime_login> se preferir especificar
    <int_dummy_var_geralmente_0>,
    '<string_nivel_acesso_DEV_ADMIN_GREEN_YELLOW_RED>',
    '<string_endereco_faccao_max_64_chars>',
    <premium_boolean_TRUE_ou_FALSE>,
    <int_pontuacao_premium>,
    '<datetime_expiracao_premium_YYYY-MM-DD HH:MM:SS_ou_NULL>',
    <decimal_salario_ex_1500.50>
);

\______________________________________________________________________________*/

/* 1. Registro ADMIN (Código: DEV) */
INSERT INTO ACC (
    codigo_id, acc_status, nome, email, birth_datatime,
    acc_password, acc_pin, login_datatime, acc_var, acc_code,
    faction_address, premium_check, premium_score, premium_datetime, salario
) VALUES (
             1, 0, 'ADMIN', 'admin@vestis.com', '1991-11-19 00:00:00',
             '12345', '8888', NOW(), 0, 'DEV',
             'Base de Desenvolvimento', TRUE, 9999, '2099-12-31 23:59:59', 15000.00
         );

/* 2. Registro dummy_admin (Código: ADMIN) */
INSERT INTO ACC (
    codigo_id, acc_status, nome, email, birth_datatime,
    acc_password, acc_pin, login_datatime, acc_var, acc_code,
    faction_address, premium_check, premium_score, premium_datetime, salario
) VALUES (
             2, 0, 'dummy_admin', 'adm@vestis.com', '1985-05-15 08:30:00',
             '12345', '8888', NOW(), 0, 'ADMIN',
             'Setor Administrativo', TRUE, 5000, '2027-12-31 23:59:59', 10000.50
         );

/* 3. Registro dummy_green (Código: GREEN) */
INSERT INTO ACC (
    codigo_id, acc_status, nome, email, birth_datatime,
    acc_password, acc_pin, login_datatime, acc_var, acc_code,
    faction_address, premium_check, premium_score, premium_datetime, salario
) VALUES (
             3, 0, 'dummy_green', 'grn@vestis.com', '1990-08-22 14:15:00',
             '12345', '8888', NOW(), 0, 'GREEN',
             'Setor Supervisao', FALSE, 2500, NULL, 7500.00
         );

/* 4. Registro dummy_yellow (Código: YELLOW) */
INSERT INTO ACC (
    codigo_id, acc_status, nome, email, birth_datatime,
    acc_password, acc_pin, login_datatime, acc_var, acc_code,
    faction_address, premium_check, premium_score, premium_datetime, salario
) VALUES (
             4, 0, 'dummy_yellow', 'ylw@vestis.com', '1995-02-10 09:00:00',
             '12345', '8888', NOW(), 0, 'YELLOW',
             'Setor Gerencia', FALSE, 1000, NULL, 4500.00
         );

/* 5. Registro dummy_red (Código: RED) */
INSERT INTO ACC (
    codigo_id, acc_status, nome, email, birth_datatime,
    acc_password, acc_pin, login_datatime, acc_var, acc_code,
    faction_address, premium_check, premium_score, premium_datetime, salario
) VALUES (
             5, 0, 'dummy_red', 'red@vestis.com', '1998-12-05 16:45:00',
             '12345', '8888', NOW(), 0, 'RED',
             'Setor Operacional', FALSE, 150, NULL, 2500.00
         );

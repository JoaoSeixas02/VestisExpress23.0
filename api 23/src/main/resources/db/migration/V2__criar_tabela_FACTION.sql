/*[FACTION - INSERTS]________________________________________________
\__________________________________________________________________*/
CREATE TABLE FACTION (
-- CORE VARIABLES ----------------------------------------------
id INT PRIMARY KEY AUTO_INCREMENT,
faction_id INT NOT NULL, -- #[OTHER ID]
acc_datetime TIMESTAMP, -- #[update when login]
nome VARCHAR(64) NOT NULL,
faction_score INT NOT NULL, -- #[dummy VAR]
-- PERSON VARIABLES --------------------------------------------
id_account INT NOT NULL,
nome_da_loja VARCHAR(64) NOT NULL,
email VARCHAR(16) NOT NULL
);

/*[FACTION - INSERTS]________________________________________________
\__________________________________________________________________*/
INSERT INTO FACTION (
    faction_id, acc_datetime, nome, faction_score, id_account, nome_da_loja, email
) VALUES
-- Faction 1: Super & Blue (Vinculada ao ADMIN)
(
    1,
    NOW(),
    'Super & Blue',
    100,
    (SELECT id FROM ACC WHERE nome = 'ADMIN'),
    'Super_Blue',
    (SELECT email FROM ACC WHERE nome = 'ADMIN')
),
-- Faction 2: Orange Juicy (Vinculada ao dummy_admin)
(
    2,
    NOW(),
    'Orange Juicy',
    150,
    (SELECT id FROM ACC WHERE nome = 'dummy_admin'),
    'orange_juicy',
    (SELECT email FROM ACC WHERE nome = 'dummy_admin')
),
-- Faction 3: Red Velvet (Vinculada ao ADMIN)
(
    3,
    NOW(),
    'Red Velvet',
    200,
    (SELECT id FROM ACC WHERE nome = 'dummy_admin'),
    'Super_Red',
    (SELECT email FROM ACC WHERE nome = 'dummy_admin')
);
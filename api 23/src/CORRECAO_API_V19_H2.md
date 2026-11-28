# API v19 — correção H2

- H2 runtime anterior: 2.4.240
- H2 runtime atual: 2.5.252
- Motivo: H2 2.4.240 apresenta regressão ao avaliar `CHECK (coluna IN (...))` em conexão diferente daquela que criou a restrição. O stack trace reportado (`ConditionInConstantSet`, `SessionLocal.getCompareMode`, `The database has been closed [90098-240]`) corresponde ao defeito upstream.
- A release H2 2.5.250 corrigiu o problema reportado no issue #4302; esta API utiliza a versão 2.5.252.
- Migration V10 permanece inalterada; os níveis válidos continuam GREEN, YELLOW e RED.
- Nenhuma mudança no contrato REST ou no front-end é necessária.

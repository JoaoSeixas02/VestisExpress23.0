# Website Beta v1.6 — mensagens de erro do perfil

A função de requisição de `js/perfil.js` agora:

- lê o corpo HTTP uma única vez;
- aceita respostas JSON e texto simples;
- reconhece `mensagem`, `message`, `detail` e `title`;
- usa uma mensagem de fallback específica para falhas HTTP 400 na troca de senha;
- mantém o tratamento de sessão expirada (HTTP 401).

Com a API v17, senha atual incorreta deve aparecer como **“A senha atual não confere.”**, em vez de apenas “Erro HTTP 400”.

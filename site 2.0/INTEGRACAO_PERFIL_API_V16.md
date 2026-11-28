# Beta v1.5 + API v16 — Perfil

A página `perfil.html` agora consulta os dados da conta autenticada diretamente na API e não usa `localStorage` para persistir dados pessoais.

## Comportamento da tela

- Nome, e-mail e data de nascimento são carregados da API e ficam somente leitura.
- Telefone é o único dado pessoal editável.
- A caixa “Informações profissionais” foi removida.
- O texto que dizia que a alteração real da senha dependia da integração foi removido.
- A troca de senha envia a senha atual e a nova senha para validação no backend.
- A seleção de ícone continua como preferência visual local; não contém dados pessoais.

## Requisições utilizadas

A página usa `credentials: "include"` para enviar o cookie de sessão:

- `GET /accs/me` para carregar o perfil.
- `PUT /accs/me/telefone` com `{ "telefone": "..." }`.
- `PUT /accs/me/senha` com `{ "senhaAtual": "...", "novaSenha": "..." }`.

A API determina a conta pela sessão. A página não envia um ID para escolher qual conta será consultada ou alterada.

## Abrir o site

Use o Live Server e mantenha o mesmo host durante toda a sessão:

- `http://127.0.0.1:5500` com a API em `127.0.0.1:8080`; ou
- `http://localhost:5500` com a API em `localhost:8080`.

Faça login novamente após iniciar a API. No pacote integrado, consulte também o documento `API/ATUALIZACAO_API_V16_PERFIL.md` para o contrato completo e o roteiro de validação.

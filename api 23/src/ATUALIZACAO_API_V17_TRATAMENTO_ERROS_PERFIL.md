# API v17 — mensagens claras para erros de perfil

## Correção

A API agora trata `ResponseStatusException` por meio de `TratadorDeErros`, devolvendo o mesmo formato JSON já usado pelo projeto:

```json
{
  "status": 400,
  "mensagem": "A senha atual não confere.",
  "momento": "2026-11-25T..."
}
```

O endpoint `PUT /accs/me/senha` continua retornando HTTP 400 quando a senha atual estiver incorreta ou quando a nova senha for igual à anterior. A diferença é que a resposta agora inclui a mensagem explicativa no campo `mensagem`.

## Segurança preservada

- A senha atual continua sendo conferida com BCrypt.
- Uma senha incorreta continua sem alterar a credencial.
- A regra de tamanho mínimo/máximo e confirmação permanece no site/DTO.
- Nenhuma rota, migration ou regra de permissão foi removida.

## Teste manual

1. Inicie a API v17 e entre no site Beta v1.6.
2. Abra `perfil.html` > `Alterar senha`.
3. Informe uma senha atual propositalmente incorreta, uma nova senha válida e a confirmação igual à nova senha.
4. A API deve responder HTTP 400 com `mensagem: "A senha atual não confere."`.
5. O site deve exibir: **A senha atual não confere.**
6. Entre novamente com a senha correta para confirmar que a credencial não foi alterada pela tentativa recusada.

A resposta HTTP continua sendo 400 de propósito; agora o motivo fica explícito para a interface.

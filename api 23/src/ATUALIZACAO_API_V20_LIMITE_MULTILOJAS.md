# API v20 — regra de múltiplas lojas

A regra de elegibilidade para criar uma segunda loja agora considera todas as FACTIONs vinculadas à conta, incluindo lojas próprias e lojas em que a conta possui vínculo como funcionária.

- Conta sem loja vinculada: pode cadastrar sua primeira loja.
- Conta com uma ou mais lojas vinculadas: precisa ser Premium, DEV ou ADMIN para cadastrar outra.
- A validação é realizada no backend com base na sessão autenticada; não confia na contagem enviada pelo navegador.

Nenhuma migration nova foi adicionada.

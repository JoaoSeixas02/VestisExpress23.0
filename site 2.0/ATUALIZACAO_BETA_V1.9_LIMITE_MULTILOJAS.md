# Website Beta v1.9 — interface de limite de lojas

A tela de lojas agora calcula a quantidade de FACTIONs vinculadas retornadas pela API (próprias + vínculos de funcionário), em vez de contar somente lojas cujo proprietário é a conta atual.

Quando a conta não é Premium/DEV/ADMIN e já possui uma loja vinculada, o atalho e o formulário de cadastro de outra loja ficam indisponíveis; a página apresenta uma explicação. A API também aplica a mesma regra no POST /factions.

# Beta v2.0 — Interface de permissões por nível

## Comportamento da tela

- GREEN e responsáveis autorizados recebem formulário completo e botão de exclusão.
- YELLOW (SUPERVISOR) recebe campos editáveis: Status, Processo, descrição do pedido, cliente, modelo, tecido, quantidade, previsão de entrega, custo e tempo. O botão de exclusão fica oculto.
- RED recebe somente Status, Processo e previsão/data de entrega editáveis. Não pode cadastrar nem excluir pedidos.
- A página de novo pedido mantém a navegação disponível; para RED, o formulário aparece bloqueado com uma explicação. O seletor de loja permanece disponível caso a conta participe de várias lojas com níveis diferentes.
- A página de detalhes libera o acesso à edição para YELLOW e RED, respeitando os campos do respectivo nível.

A interface melhora a experiência, mas não substitui a autorização feita pela API v21.

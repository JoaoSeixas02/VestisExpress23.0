# Vestis Express — Premium Update

## Arquivos criados
- site/Beta_v2.0/premium-page.html, js/premium.js, assets/LOGO_VestisExpress.png
- api: DTO/ACCPremiumRequest.java, DTO/ACCPremiumResponse.java

## Arquivos modificados
- api: entity/ACC.java, repository/ACCRepository.java, service/ACCService.java, service/PedidoPermissaoService.java, controller/ACCController.java, Mapper/ACCMapper.java, DTO/ACCPerfilResponse.java
- site: login.html, dashboard.html, pedidos.html, novo-pedido.html, lojas.html, historico.html, detalhes-pedidos.html, editar-pedido.html, perfil.html, js/perfil.js, style.css, tema-escuro.css

## Endpoints
- NOVO  POST /accs/me/premium  body {"dias":30|90|180|360}  -> {premium_check, premium_score, premium_datetime, dias_adicionados}
- ALTERADO GET /accs/me (e PUT /accs/me/telefone): ACCPerfilResponse agora inclui premium_check, premium_score, premium_datetime.
- Login: premium_check já reflete a expiração.

## Regras
- Ativação: id só da sessão; dias validados no servidor (400 se inválido); score += dias (nulo=0);
  validade = (Premium vigente ? expiração atual : agora) + dias; @Transactional + PESSIMISTIC_WRITE.
- Expiração: premium_check=true e premium_datetime <= agora -> premium_check=false (score/data preservados).
  Aplicada no login, em GET /accs/me, na ativação e em PedidoPermissaoService.exigirUsuarioAutenticado (usado por FactionController).
- Premium com premium_check=true e premium_datetime nulo não é expirado (dado inconsistente; ACCRequest já impede).

## Testes executados
- Sintaxe: parser do JDK nos 72 arquivos .java da API (0 erros).
- Lógica: ACCService/ACC/ACCMapper reais compilados com stubs mínimos do Spring/Jakarta; 16 verificações passaram
  (extensão, expirado, score nulo, dias inválidos -> 400, conta inexistente -> 401, expiração preservando score/data).
- Front-end (Chromium headless) contra API MOCK em Python: compra, extensão, duplo clique, 401 -> login,
  perfil ativo/inativo, temas claro/escuro, mobile/tablet sem overflow horizontal.

## NÃO executado
- Compilação Maven completa (sem Maven/rede no ambiente) e inicialização do Spring Boot.
- Integração real Site <-> API <-> H2, testes de concorrência reais, teste no Firefox/Dark Reader.

## Observações
- Texto "adiquera" mantido literalmente como no documento oficial.
- Dashboard tem 5 cards em grade de 4 colunas (comportamento anterior, não alterado).
- Pagamento é simulação (MVP); nenhuma cobrança real.

# API v16 — Integração do perfil

A API v16 adiciona operações para o titular consultar e atualizar apenas os dados autorizados do próprio perfil. As operações usam a sessão HTTP criada por `POST /accs/login`; nenhum endpoint aceita o ID da conta no corpo ou na URL para escolher o titular.

## Rotas adicionadas

### `GET /accs/me`

Retorna os dados pessoais da conta autenticada, sem senha ou campos administrativos:

```json
{
  "id": 1,
  "nome": "Nome da conta",
  "email": "conta@exemplo.com",
  "telefone": "(81) 99999-0000",
  "dataNascimento": "1991-11-19"
}
```

### `PUT /accs/me/telefone`

Atualiza somente o telefone da conta da sessão. Para remover o número, envie `null` ou texto vazio.

```json
{ "telefone": "(81) 99999-0000" }
```

Retorna os mesmos dados públicos do perfil. O backend não aceita nome, e-mail, data de nascimento, nível de acesso ou dados administrativos nesta rota.

### `PUT /accs/me/senha`

Confere a senha atual com BCrypt e grava a nova senha em BCrypt. A nova senha deve ter entre 8 e 32 caracteres e ser diferente da atual.

```json
{
  "senhaAtual": "senha-atual",
  "novaSenha": "nova-senha-segura"
}
```

Retorna `204 No Content` quando concluído. Retorna `400` quando a senha atual não confere ou a nova senha é igual à atual; retorna `401` sem uma sessão válida.

## Segurança e compatibilidade

- As rotas usam o atributo de sessão `vestisAccId` criado no login.
- Não confiam em `id` informado pelo navegador.
- O DTO de perfil não contém `acc_password`, hash, PIN, `acc_code`, salário ou dados de premium.
- O telefone é o único campo pessoal editável pela própria conta.
- A rotina de inicialização converte senhas legadas em texto puro para BCrypt apenas quando ainda não estão em formato BCrypt. Senhas já alteradas não são redefinidas.
- Nenhuma migration nova foi necessária: telefone e nascimento já existem na tabela `ACC`. As migrations V1–V9 foram preservadas.

## Limitação do ambiente local

O `application.properties` entregue continua usando H2 em memória (`jdbc:h2:mem:testdb`). A troca de senha persiste enquanto a aplicação estiver em execução, mas todos os dados são recriados a partir das migrations quando a aplicação é encerrada e iniciada novamente. A persistência entre reinicializações exige configurar um banco persistente, como MySQL, com backup antes da migração.

## Teste manual recomendado

1. Inicie a API e autentique-se pela tela de login.
2. Abra `perfil.html`; confirme que nome, e-mail, telefone e nascimento vêm do backend.
3. Tente editar nome, e-mail ou nascimento: os campos devem estar bloqueados para edição.
4. Altere o telefone, salve e atualize a página; o novo telefone deve continuar visível durante a execução da API.
5. Tente trocar a senha com senha atual incorreta: deve retornar erro e não alterar a credencial.
6. Troque usando a senha atual correta e uma nova senha com 8–32 caracteres.
7. Encerre a sessão e entre novamente com a nova senha; confirme também que a senha anterior não autentica.
8. Não reinicie a API entre os passos 5–7: o H2 em memória é reinicializado quando o processo é encerrado.

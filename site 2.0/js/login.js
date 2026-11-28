
/* ==========================================
   VESTIS EXPRESS — INTERAÇÕES DOS LOGINS
   Arquivo: js/login.js
   ========================================== */

"use strict";

(() => {

    // Endereço da API responsável pela autenticação.
    const API_HOST = window.location.hostname === "localhost" ? "localhost" : "127.0.0.1";
    const API_LOGIN = `http://${API_HOST}:8080/accs/login`;

    // Identifica os formulários existentes na página.
    const formularioEmpresa = document.querySelector(
        "#form-login-parceiro"
    );

    const formularioCliente = document.querySelector(
        "#form-login-cliente"
    );

    // Exibe notificações utilizando o sistema já existente.
    function notificar(tipo, mensagem) {
        window.VestisNotificacoes.mostrar(tipo, mensagem);
    }

    // ==========================================
    // LOGIN DO CLIENTE
    // ==========================================

    async function realizarLoginCliente(evento) {

        // Impede o envio tradicional do formulário.
        evento.preventDefault();

        // Executa as validações já implementadas no projeto.
        const formularioValido =
            window.VestisValidacoes.validarFormulario(
                formularioCliente
            );

        if (!formularioValido) {
            return;
        }

        // Captura os valores informados pelo usuário.
        const email = document.querySelector("#email")
            .value.trim();

        const senha = document.querySelector("#senha")
            .value;

        const lembrar = document.querySelector("#lembrar").checked;

        const botao = formularioCliente.querySelector(
            'button[type="submit"]'
        );

        // Guarda o conteúdo original do botão.
        const textoOriginal = botao.innerHTML;

        // Evita múltiplas requisições durante a autenticação.
        botao.disabled = true;
        botao.textContent = "Entrando...";

        try {

            // Envia as credenciais para o backend.
            const resposta = await fetch(API_LOGIN, {
                method: "POST",
                credentials: "include",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email,
                    senha: senha
                })
            });

            // Tenta interpretar a resposta como JSON.
            const dados = await resposta.json().catch(() => null);

            // Trata respostas de erro do servidor.
            if (!resposta.ok) {

                if (resposta.status === 401) {
                    notificar(
                        "error",
                        "E-mail ou senha incorretos."
                    );

                } else if (resposta.status === 403) {
                    notificar(
                        "error",
                        "Sua conta não está autorizada para acessar o sistema."
                    );

                } else if (resposta.status === 400) {
                    notificar(
                        "error",
                        "Verifique os dados informados."
                    );

                } else {
                    notificar(
                        "error",
                        dados?.detail ||
                        dados?.message ||
                        "Não foi possível realizar o login."
                    );
                }

                return;
            }

            // Armazena somente os dados públicos retornados pela API.
            // A senha nunca é armazenada no navegador.
            sessionStorage.setItem(
                "vestisConta",
                JSON.stringify(dados)
            );

            // A opção "Lembrar de mim" guarda somente o e-mail.
            if (lembrar) {
                localStorage.setItem("vestisEmail", email);
            } else {
                localStorage.removeItem("vestisEmail");
            }

            notificar(
                "success",
                "Login realizado com sucesso! Bem-vindo, " + dados.nome + "."
            );

            // Direciona o usuário para o painel.
            window.location.href = "dashboard.html";

        } catch (erro) {

            // Erros de conexão, servidor indisponível ou CORS.
            console.error("Erro ao realizar login:", erro);

            notificar(
                "error",
                "Não foi possível conectar ao servidor. Verifique se o backend está funcionando."
            );

        } finally {

            // Restaura o botão após a tentativa de login.
            botao.disabled = false;
            botao.innerHTML = textoOriginal;

        }
    }

    // Registra o evento de login do cliente.
    if (formularioCliente) {
        formularioCliente.addEventListener(
            "submit",
            realizarLoginCliente
        );
    }

    // ==========================================
    // LOGIN EMPRESARIAL
    // ==========================================

    // Mantém o comportamento anterior até integrarmos
    // o acesso empresarial com seu próprio endpoint.
    function configurarLoginEmpresa(formulario) {

        if (!formulario) {
            return;
        }

        formulario.addEventListener("submit", evento => {

            evento.preventDefault();

            const formularioValido =
                window.VestisValidacoes.validarFormulario(
                    formulario
                );

            if (!formularioValido) {
                return;
            }

            notificar(
                "info",
                "A autenticação empresarial ainda será integrada."
            );

        });
    }

    configurarLoginEmpresa(formularioEmpresa);

    // ==========================================
    // RECUPERAÇÃO DE SENHA
    // ==========================================

    function configurarRecuperacaoSenha(idLink) {

        const link = document.getElementById(idLink);

        if (!link) {
            return;
        }

        link.addEventListener("click", evento => {

            evento.preventDefault();

            notificar(
                "info",
                "A recuperação de senha será disponibilizada em uma próxima etapa."
            );

        });
    }

    configurarRecuperacaoSenha("esqueci-senha-parceiro");
    configurarRecuperacaoSenha("esqueci-senha");

    // ==========================================
    // SOLICITAÇÃO DE ACESSO EMPRESARIAL
    // ==========================================

    const linkSolicitarAcesso = document.getElementById(
        "solicitar-acesso"
    );

    if (linkSolicitarAcesso) {

        linkSolicitarAcesso.addEventListener("click", evento => {

            evento.preventDefault();

            notificar(
                "info",
                "Para solicitar acesso empresarial, entre em contato com a equipe responsável pela Vestis Express."
            );

        });
    }

    // ==========================================
    // LEMBRAR E-MAIL
    // ==========================================

    const campoEmail = document.querySelector("#email");
    const checkboxLembrar = document.querySelector("#lembrar");

    if (campoEmail && checkboxLembrar) {

        const emailSalvo = localStorage.getItem("vestisEmail");

        if (emailSalvo) {
            campoEmail.value = emailSalvo;
            checkboxLembrar.checked = true;
        }
    }

})();


"use strict";

(() => {
    const formulario = document.getElementById("form-cadastro-cliente");
    if (!formulario) return;

    const nome = document.getElementById("nome-cliente");
    const email = document.getElementById("email-cadastro");
    const senha = document.getElementById("senha-cadastro");
    const confirmarSenha = document.getElementById("confirmar-senha");
    const nascimento = document.getElementById("data-nascimento");
    const botaoEnviar = formulario.querySelector('button[type="submit"]');

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        const validacoes = window.VestisValidacoes;
        const notificacoes = window.VestisNotificacoes;

        if (!validacoes) {
            console.error("VestisValidacoes não foi carregado.");
            mostrarNotificacao("erro", "Não foi possível carregar as validações. Atualize a página.");
            return;
        }

        if (!validacoes.validarFormulario(formulario)) return;

        const dadosValidos =
            validacoes.validarNome(nome) &&
            validacoes.validarEmailCadastro(email) &&
            validacoes.validarSenhaCadastro(senha) &&
            validacoes.validarConfirmacaoSenha(senha, confirmarSenha) &&
            validacoes.validarMaioridade(nascimento);

        if (!dadosValidos) {
            mostrarNotificacao("aviso", "Confira os campos destacados e corrija os dados.");
            return;
        }

        // O formulário público envia apenas os dados que o cliente pode definir.
        // Status, código de acesso, salário, PIN e demais valores são definidos no servidor.
        const dadosCadastro = {
            nome: nome.value.trim(),
            email: email.value.trim(),
            telefone: null, // O formulário atual ainda não possui campo de telefone.
            birth_datatime: nascimento.value, // Formato enviado: AAAA-MM-DD.
            acc_password: senha.value
        };

        if (botaoEnviar) botaoEnviar.disabled = true;

        try {
            const resposta = await fetch("http://localhost:8080/accs", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(dadosCadastro)
            });

            // Lê como texto primeiro para evitar JSON.parse em respostas vazias ou HTML.
            const textoResposta = await resposta.text();
            let corpoResposta = null;

            if (textoResposta) {
                try {
                    corpoResposta = JSON.parse(textoResposta);
                } catch {
                    corpoResposta = null;
                }
            }

            if (!resposta.ok) {
                const mensagem = obterMensagemErro(corpoResposta, textoResposta, resposta.status);
                throw new Error(mensagem);
            }

            mostrarNotificacao(
                "sucesso",
                `Conta criada com sucesso! Seu código é ${corpoResposta?.codigo_id ?? corpoResposta?.id}.`
            );

            formulario.reset();
            console.info("ACC criada:", corpoResposta);
        } catch (erro) {
            console.error("Falha ao cadastrar ACC:", erro);
            mostrarNotificacao("erro", erro.message || "Não foi possível concluir o cadastro.");
        } finally {
            if (botaoEnviar) botaoEnviar.disabled = false;
        }
    });

    // Revalida a confirmação quando a senha ou sua confirmação mudar.
    senha.addEventListener("input", () => {
        if (confirmarSenha.value !== "") {
            validacoesLimparErro(confirmarSenha);
        }
    });

    confirmarSenha.addEventListener("input", () => {
        if (confirmarSenha.value !== "") validarConfirmacaoSePreenchida();
    });

    function validacoesLimparErro(campo) {
        window.VestisValidacoes?.limparErro(campo);
    }

    function validarConfirmacaoSePreenchida() {
        if (confirmarSenha.value === "") return;
        window.VestisValidacoes?.validarConfirmacaoSenha(senha, confirmarSenha);
    }

    function mostrarNotificacao(tipo, mensagem) {
        if (window.VestisNotificacoes) {
            window.VestisNotificacoes.mostrar(tipo, mensagem);
        } else {
            alert(mensagem);
        }
    }

    function obterMensagemErro(corpo, texto, status) {
        if (corpo?.detail) return corpo.detail;
        if (corpo?.message) return corpo.message;
        if (Array.isArray(corpo?.errors) && corpo.errors.length > 0) {
            return corpo.errors.map(item => item.defaultMessage || item.message).filter(Boolean).join(" ");
        }
        if (status === 409) return "Este e-mail já está cadastrado.";
        if (status === 400) return "Os dados enviados são inválidos. Confira o formulário.";
        if (texto && !texto.trimStart().startsWith("<")) return texto;
        return `Não foi possível concluir o cadastro (HTTP ${status}).`;
    }
})();

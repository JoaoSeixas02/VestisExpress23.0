
/* ==========================================
   VESTIS EXPRESS — VALIDAÇÕES GERAIS
   Arquivo: js/validacoes.js
   ========================================== */

"use strict";

(() => {
    // Evita registrar o sistema mais de uma vez.
    if (window.VestisValidacoes) {
        return;
    }

    // Adiciona estilos para campos com erro.
    const estilo = document.createElement("style");

    estilo.textContent = `
        .vestis-campo-invalido {
            border-color: #C33D36 !important;
            outline-color: #C33D36 !important;
        }

        .vestis-mensagem-erro {
            margin: 6px 0 0;
            color: #C33D36;
            font-size: 0.85rem;
            line-height: 1.4;
        }
    `;

    document.head.appendChild(estilo);

    // Encontra o campo e sua mensagem de erro.
    function encontrarMensagem(campo) {
        const idMensagem = campo.dataset.vestisErroId;

        if (idMensagem) {
            return document.getElementById(idMensagem);
        }

        return null;
    }

    // Remove o erro visual de um campo.
    function limparErro(campo) {
        const mensagem = encontrarMensagem(campo);

        campo.classList.remove("vestis-campo-invalido");
        campo.removeAttribute("aria-invalid");

        if (mensagem) {
            mensagem.remove();
        }

        delete campo.dataset.vestisErroId;
    }

    // Mostra um erro abaixo de um campo.
    function mostrarErro(campo, mensagemTexto) {
        limparErro(campo);

        campo.classList.add("vestis-campo-invalido");
        campo.setAttribute("aria-invalid", "true");

        const mensagem = document.createElement("p");
        const id = `vestis-erro-${Date.now()}-${Math.random()
            .toString(16).slice(2)}`;

        mensagem.id = id;
        mensagem.className = "vestis-mensagem-erro";
        mensagem.textContent = mensagemTexto;

        campo.dataset.vestisErroId = id;

        // Tenta posicionar a mensagem junto ao campo.
        const container = campo.closest(".campo-formulario")
            || campo.closest(".campo")
            || campo.parentElement;

        container.appendChild(mensagem);

        return false;
    }

    // Verifica se um campo obrigatório foi preenchido.
    function campoObrigatorio(campo) {
        if (!campo || !("value" in campo)) {
            return false;
        }

        const valor = campo.value.trim();

        if (!valor) {
            return mostrarErro(
                campo,
                "Este campo é obrigatório."
            );
        }

        limparErro(campo);
        return true;
    }

    // Valida os campos obrigatórios de um formulário.
    function validarFormulario(formulario) {
        if (!(formulario instanceof HTMLFormElement)) {
            console.error(
                "VestisValidacoes: informe um formulário HTML válido."
            );
            return false;
        }

        const campos = Array.from(formulario.elements).filter(campo => {
            return (
                campo.willValidate &&
                campo.required &&
                !campo.disabled
            );
        });

        let primeiroCampoInvalido = null;

        campos.forEach(campo => {
            // Limpa erros antigos antes de validar novamente.
            limparErro(campo);

            const valor = campo.value.trim();

            if (!valor) {
                mostrarErro(
                    campo,
                    "Este campo é obrigatório."
                );

                if (!primeiroCampoInvalido) {
                    primeiroCampoInvalido = campo;
                }

                return;
            }

            // Aproveita as validações nativas do navegador,
            // como type="email" e minlength/maxlength.
            if (!campo.checkValidity()) {
                mostrarErro(
                    campo,
                    campo.validationMessage ||
                    "Confira o valor informado."
                );

                if (!primeiroCampoInvalido) {
                    primeiroCampoInvalido = campo;
                }
            }
        });

        if (primeiroCampoInvalido) {
            primeiroCampoInvalido.focus();

            if (window.VestisNotificacoes) {
                window.VestisNotificacoes.mostrar(
                    "aviso",
                    "Confira os campos destacados antes de continuar."
                );
            }

            return false;
        }

        return true;
    }

    // Limpa erros enquanto a pessoa corrige o campo.
    document.addEventListener("input", evento => {
        const campo = evento.target;

        if (
            campo instanceof HTMLInputElement ||
            campo instanceof HTMLTextAreaElement ||
            campo instanceof HTMLSelectElement
        ) {
            if (campo.dataset.vestisErroId) {
                limparErro(campo);
            }
        }
    });

    // Disponibiliza as funções para os outros arquivos.
    window.VestisValidacoes = {
    campoObrigatorio,
    mostrarErro,
    limparErro,
    validarFormulario,
    validarNome,
    validarEmailCadastro,
    validarSenhaCadastro,
    validarConfirmacaoSenha,
    validarMaioridade
};
    
    // Valida o nome: mínimo de 3 e máximo de 32 caracteres.
    function validarNome(campo) {
        if (!campo) return false;

        const nome = campo.value.trim();

        if (nome.length < 3 || nome.length > 32) {
            return mostrarErro(
                campo,
                "O nome deve ter entre 3 e 32 caracteres."
            );
        }

        limparErro(campo);
        return true;
    }

    // Valida o e-mail conforme os requisitos do projeto.
    function validarEmailCadastro(campo) {
        if (!campo) return false;

        const email = campo.value.trim();
        const posicaoArroba = email.indexOf("@");
        const posicaoPonto = email.indexOf(".", posicaoArroba + 1);

        if (
            email.length <= 3 ||
            email.length > 32 ||
            posicaoArroba < 0 ||
            posicaoPonto < 0
        ) {
            return mostrarErro(
                campo,
                "Informe um e-mail de 4 a 32 caracteres, com @ e um ponto depois dele."
            );
        }

        limparErro(campo);
        return true;
    }

    // Valida a senha: mínimo de 8 e máximo de 32 caracteres.
    function validarSenhaCadastro(campo) {
        if (!campo) return false;

        const senha = campo.value;

        if (senha.length < 8 || senha.length > 32) {
            return mostrarErro(
                campo,
                "A senha deve ter entre 8 e 32 caracteres."
            );
        }

        limparErro(campo);
        return true;
    }

    // Confere se a confirmação é idêntica à senha original.
    function validarConfirmacaoSenha(campoSenha, campoConfirmacao) {
        if (!campoSenha || !campoConfirmacao) return false;

        if (campoConfirmacao.value !== campoSenha.value) {
            return mostrarErro(
                campoConfirmacao,
                "As senhas não coincidem."
            );
        }

        limparErro(campoConfirmacao);
        return true;
    }

    // Verifica se a pessoa já completou 18 anos.
    function validarMaioridade(campo) {
        if (!campo) return false;

        if (!campo.value) {
            return mostrarErro(
                campo,
                "Informe sua data de nascimento."
            );
        }

        const nascimento = new Date(`${campo.value}T00:00:00`);

        if (Number.isNaN(nascimento.getTime())) {
            return mostrarErro(
                campo,
                "Informe uma data de nascimento válida."
            );
        }

        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        if (nascimento > hoje) {
            return mostrarErro(
                campo,
                "A data de nascimento não pode ser futura."
            );
        }

        let idade = hoje.getFullYear() - nascimento.getFullYear();

        const aindaNaoFezAniversario =
            hoje.getMonth() < nascimento.getMonth() ||
            (
                hoje.getMonth() === nascimento.getMonth() &&
                hoje.getDate() < nascimento.getDate()
            );

        if (aindaNaoFezAniversario) {
            idade--;
        }

        if (idade < 18) {
            return mostrarErro(
                campo,
                "É necessário ter pelo menos 18 anos."
            );
        }

        limparErro(campo);
        return true;
    }

})();

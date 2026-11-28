/* ==========================================
   VESTIS EXPRESS — PERFIL DA CONTA
   Dados pessoais e senha integrados à API.
   Somente o telefone pode ser editado.
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const API_HOST = window.location.hostname === "localhost"
        ? "localhost"
        : "127.0.0.1";
    const API_BASE = `http://${API_HOST}:8080`;
    const CHAVE_PREFERENCIAS_PERFIL = "vestisExpressPerfil";

    const formulario = document.getElementById("form-perfil");
    const formularioSenha = document.getElementById("form-alterar-senha");

    const campoNome = document.getElementById("nome-usuario");
    const campoEmail = document.getElementById("email-usuario");
    const campoTelefone = document.getElementById("telefone-usuario");
    const campoNascimento = document.getElementById("nascimento-usuario");

    const nomeExibicao = document.getElementById("nome-exibicao");
    const emailExibicao = document.getElementById("email-exibicao");
    const iniciaisPerfil = document.getElementById("iniciais-perfil");

    const botaoAlterarIcone = document.getElementById("alterar-icone");
    const botaoRemoverIcone = document.getElementById("remover-icone");
    const seletorIcones = document.getElementById("seletor-icones");
    const imagemPerfil = document.getElementById("imagem-perfil");

    const campoSenhaAtual = document.getElementById("senha-atual");
    const campoNovaSenha = document.getElementById("nova-senha");
    const campoConfirmarSenha = document.getElementById("confirmar-senha");

    const botaoSalvarPerfil = formulario?.querySelector('button[type="submit"]');
    const botaoAlterarSenha = formularioSenha?.querySelector('button[type="submit"]');

    let perfilAtual = null;
    let fotoAtual = "";

    function avisar(tipo, mensagem) {
        if (window.VestisNotificacoes && typeof window.VestisNotificacoes.mostrar === "function") {
            window.VestisNotificacoes.mostrar(tipo, mensagem);
        } else {
            alert(mensagem);
        }
    }

    async function requisitar(caminho, opcoes = {}) {
        const cabecalhos = new Headers(opcoes.headers || {});
        if (opcoes.body && !cabecalhos.has("Content-Type")) {
            cabecalhos.set("Content-Type", "application/json");
        }

        const resposta = await fetch(`${API_BASE}${caminho}`, {
            ...opcoes,
            headers: cabecalhos,
            credentials: "include"
        });

        let dados = null;
        if (resposta.status !== 204) {
            // Lê o corpo uma única vez. Aceita JSON padronizado e texto simples,
            // evitando esconder a mensagem real atrás de um genérico "HTTP 400".
            const corpo = await resposta.text();
            if (corpo) {
                try {
                    dados = JSON.parse(corpo);
                } catch {
                    dados = { mensagem: corpo.trim() };
                }
            }
        }

        if (!resposta.ok) {
            const mensagemApi = dados?.mensagem || dados?.message || dados?.detail || dados?.title;
            const mensagemFallback = resposta.status === 400 && caminho === "/accs/me/senha"
                ? "Não foi possível alterar a senha. Confira a senha atual e os requisitos da nova senha."
                : `Não foi possível concluir a operação (HTTP ${resposta.status}).`;
            const erro = new Error(mensagemApi || mensagemFallback);
            erro.status = resposta.status;
            throw erro;
        }

        return dados;
    }

    function tratarErro(erro, mensagemPadrao) {
        console.error(mensagemPadrao, erro);
        if (erro?.status === 401) {
            avisar("aviso", "Sua sessão expirou. Entre novamente para acessar seu perfil.");
            window.location.href = "login.html";
            return;
        }
        avisar("erro", erro?.message || mensagemPadrao);
    }

    function obterIniciais(nome) {
        const partes = (nome || "").trim().split(/\s+/).filter(Boolean);
        if (partes.length === 0) return "US";
        if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
        return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
    }

    function atualizarResumo() {
        const nome = perfilAtual?.nome || "Usuário do sistema";
        if (nomeExibicao) nomeExibicao.textContent = nome;
        if (emailExibicao) emailExibicao.textContent = perfilAtual?.email || "";
        if (iniciaisPerfil) iniciaisPerfil.textContent = obterIniciais(nome);
    }

    // Preserva apenas a personalização visual do avatar no navegador.
    // Dados pessoais nunca são lidos nem gravados no localStorage.
    function carregarIconeSalvo() {
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_PREFERENCIAS_PERFIL) || "{}");
            const iconesPermitidos = new Set(
                Array.from(seletorIcones?.querySelectorAll(".icone-opcao") || [])
                    .map(opcao => opcao.dataset.icone)
            );
            fotoAtual = iconesPermitidos.has(salvo.icone) ? salvo.icone : "";
        } catch (erro) {
            console.warn("Não foi possível recuperar o ícone do perfil:", erro);
            fotoAtual = "";
        }
        salvarIconeLocalmente();
        atualizarFotoNaTela();
        marcarIconeSelecionado();
    }

    function salvarIconeLocalmente() {
        try {
            // Regrava um objeto mínimo para remover dados pessoais antigos
            // que versões anteriores armazenavam indevidamente no navegador.
            localStorage.setItem(CHAVE_PREFERENCIAS_PERFIL, JSON.stringify({
                icone: fotoAtual,
                atualizadoEm: new Date().toISOString()
            }));
        } catch (erro) {
            console.error("Não foi possível salvar a preferência do ícone:", erro);
            avisar("erro", "Não foi possível salvar a personalização do ícone neste navegador.");
        }
    }

    function atualizarFotoNaTela() {
        const iniciais = iniciaisPerfil;
        if (!imagemPerfil || !iniciais) return;

        if (fotoAtual) {
            imagemPerfil.src = fotoAtual;
            imagemPerfil.hidden = false;
            iniciais.hidden = true;
        } else {
            imagemPerfil.removeAttribute("src");
            imagemPerfil.hidden = true;
            iniciais.hidden = false;
        }
    }

    function marcarIconeSelecionado() {
        seletorIcones?.querySelectorAll(".icone-opcao").forEach(opcao => {
            opcao.classList.toggle("selecionado", opcao.dataset.icone === fotoAtual);
        });
    }

    function alternarSeletorIcones(abrir) {
        if (!seletorIcones || !botaoAlterarIcone) return;
        seletorIcones.hidden = !abrir;
        botaoAlterarIcone.setAttribute("aria-expanded", String(abrir));
    }

    async function carregarPerfil() {
        if (botaoSalvarPerfil) botaoSalvarPerfil.disabled = true;
        try {
            perfilAtual = await requisitar("/accs/me");

            campoNome.value = perfilAtual.nome || "";
            campoEmail.value = perfilAtual.email || "";
            campoTelefone.value = perfilAtual.telefone || "";
            campoNascimento.value = perfilAtual.dataNascimento || "";

            atualizarResumo();
            carregarIconeSalvo();

            // Box Premium: exibe exatamente o que a API devolveu (premium_check / premium_datetime).
            if (window.VestisPremium) window.VestisPremium.renderizarBoxPerfil(perfilAtual);
        } catch (erro) {
            if (window.VestisPremium) window.VestisPremium.erroBoxPerfil();
            tratarErro(erro, "Não foi possível carregar as informações da conta.");
        } finally {
            if (botaoSalvarPerfil) botaoSalvarPerfil.disabled = false;
        }
    }

    // Selecionar um ícone altera apenas a preferência visual local.
    if (botaoAlterarIcone) {
        botaoAlterarIcone.addEventListener("click", () => {
            alternarSeletorIcones(seletorIcones?.hidden ?? false);
        });
    }

    if (seletorIcones) {
        seletorIcones.addEventListener("click", evento => {
            const opcao = evento.target.closest(".icone-opcao");
            if (!opcao) return;

            const iconesPermitidos = new Set(
                Array.from(seletorIcones.querySelectorAll(".icone-opcao"))
                    .map(item => item.dataset.icone)
            );
            if (!iconesPermitidos.has(opcao.dataset.icone)) return;

            fotoAtual = opcao.dataset.icone;
            salvarIconeLocalmente();
            atualizarFotoNaTela();
            marcarIconeSelecionado();
            alternarSeletorIcones(false);
            avisar("sucesso", "Ícone de perfil atualizado!");
        });
    }

    if (botaoRemoverIcone) {
        botaoRemoverIcone.addEventListener("click", () => {
            fotoAtual = "";
            salvarIconeLocalmente();
            atualizarFotoNaTela();
            marcarIconeSelecionado();
            avisar("sucesso", "Ícone de perfil removido.");
        });
    }

    // O servidor recebe somente o telefone; nome, e-mail e nascimento são somente leitura.
    if (formulario) {
        formulario.addEventListener("submit", async evento => {
            evento.preventDefault();
            if (!perfilAtual || !formulario.reportValidity()) return;

            if (botaoSalvarPerfil) {
                botaoSalvarPerfil.disabled = true;
                botaoSalvarPerfil.textContent = "Salvando...";
            }

            try {
                perfilAtual = await requisitar("/accs/me/telefone", {
                    method: "PUT",
                    body: JSON.stringify({ telefone: campoTelefone.value.trim() })
                });
                campoTelefone.value = perfilAtual.telefone || "";
                avisar("sucesso", "Telefone atualizado com sucesso.");
            } catch (erro) {
                tratarErro(erro, "Não foi possível atualizar o telefone.");
            } finally {
                if (botaoSalvarPerfil) {
                    botaoSalvarPerfil.disabled = false;
                    botaoSalvarPerfil.textContent = "Salvar alterações";
                }
            }
        });

        formulario.addEventListener("reset", evento => {
            evento.preventDefault();
            if (perfilAtual) campoTelefone.value = perfilAtual.telefone || "";
            avisar("info", "O telefone foi restaurado para o último valor salvo.");
        });
    }

    if (formularioSenha) {
        formularioSenha.addEventListener("submit", async evento => {
            evento.preventDefault();
            if (!formularioSenha.reportValidity()) return;

            const senhaAtual = campoSenhaAtual.value;
            const novaSenha = campoNovaSenha.value;
            const confirmarSenha = campoConfirmarSenha.value;

            if (novaSenha.length < 8 || novaSenha.length > 32) {
                avisar("aviso", "A nova senha deve ter entre 8 e 32 caracteres.");
                campoNovaSenha.focus();
                return;
            }
            if (novaSenha !== confirmarSenha) {
                avisar("aviso", "A nova senha e a confirmação são diferentes.");
                campoConfirmarSenha.focus();
                return;
            }

            if (botaoAlterarSenha) {
                botaoAlterarSenha.disabled = true;
                botaoAlterarSenha.textContent = "Atualizando...";
            }

            try {
                await requisitar("/accs/me/senha", {
                    method: "PUT",
                    body: JSON.stringify({ senhaAtual, novaSenha })
                });
                formularioSenha.reset();
                avisar("sucesso", "Senha alterada com sucesso.");
            } catch (erro) {
                tratarErro(erro, "Não foi possível alterar a senha.");
            } finally {
                if (botaoAlterarSenha) {
                    botaoAlterarSenha.disabled = false;
                    botaoAlterarSenha.textContent = "Atualizar senha";
                }
            }
        });
    }

    carregarPerfil();
});

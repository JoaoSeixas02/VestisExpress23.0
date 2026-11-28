/* ==========================================
   VESTIS EXPRESS — PREMIUM (página premium-page.html + box do perfil)
   Integração real com a API (sessão HTTP, credentials: "include").

   Regras importantes:
   - O navegador envia SOMENTE a duração do plano ({ "dias": 30|90|180|360 }).
     O id da conta vem da sessão do servidor; preço, score e validade são
     calculados e gravados pela API (POST /accs/me/premium).
   - O sucesso só é exibido depois de uma resposta HTTP bem-sucedida.
   - Expiração: quem decide é a API. Este arquivo apenas exibe o que ela devolve.
   - Fase MVP: é uma SIMULAÇÃO de ativação, sem cobrança real.
   ========================================== */

(function () {
    "use strict";

    // Mesma estratégia de endereço usada por login.js e perfil.js.
    var API_HOST = window.location.hostname === "localhost" ? "localhost" : "127.0.0.1";
    var API_BASE = "http://" + API_HOST + ":8080";

    // Somente para validação visual no navegador; a API valida novamente.
    var DIAS_VALIDOS = [30, 90, 180, 360];

    function avisar(tipo, mensagem, duracao) {
        if (window.VestisNotificacoes && typeof window.VestisNotificacoes.mostrar === "function") {
            window.VestisNotificacoes.mostrar(tipo, mensagem, duracao);
        } else {
            window.alert(mensagem);
        }
    }

    function doisDigitos(n) {
        return String(n).padStart(2, "0");
    }

    // premium_datetime chega como LocalDateTime ISO (sem fuso), ex.: 2026-11-26T14:30:00.
    // Lido por regex para não sofrer deslocamento de fuso horário no navegador.
    function extrairPartes(iso) {
        if (typeof iso !== "string") return null;
        var m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(iso);
        if (!m) return null;
        return { ano: m[1], mes: m[2], dia: m[3], hora: m[4], minuto: m[5] };
    }

    // "HH:mm dd/MM/yyyy"
    function formatarDataHora(iso) {
        var p = extrairPartes(iso);
        return p ? p.hora + ":" + p.minuto + " " + p.dia + "/" + p.mes + "/" + p.ano : "";
    }

    // "dd/MM/yyyy"
    function formatarData(iso) {
        var p = extrairPartes(iso);
        return p ? p.dia + "/" + p.mes + "/" + p.ano : "";
    }

    async function requisitar(caminho, opcoes) {
        opcoes = opcoes || {};
        var cabecalhos = new Headers(opcoes.headers || {});
        if (opcoes.body && !cabecalhos.has("Content-Type")) {
            cabecalhos.set("Content-Type", "application/json");
        }

        var resposta = await fetch(API_BASE + caminho, Object.assign({}, opcoes, {
            headers: cabecalhos,
            credentials: "include"
        }));

        var dados = null;
        if (resposta.status !== 204) {
            var corpo = await resposta.text();
            if (corpo) {
                try { dados = JSON.parse(corpo); } catch (e) { dados = { mensagem: corpo.trim() }; }
            }
        }

        if (!resposta.ok) {
            var msg = dados && (dados.mensagem || dados.message || dados.detail || dados.title);
            var erro = new Error(msg || "Não foi possível concluir a operação (HTTP " + resposta.status + ").");
            erro.status = resposta.status;
            throw erro;
        }
        return dados;
    }

    function irParaLogin() {
        window.location.href = "login.html";
    }

    /* ---------- Box Premium do perfil (perfil.html) ---------- */

    // Recebe o objeto devolvido por GET /accs/me (a API é a fonte da verdade).
    function renderizarBoxPerfil(perfil) {
        var texto = document.getElementById("perfil-premium-texto");
        var link = document.getElementById("perfil-premium-link");
        var caixa = document.getElementById("perfil-premium");
        if (!texto || !caixa) return;

        var ativo = !!perfil && perfil.premium_check === true;
        var dataFormatada = ativo ? formatarDataHora(perfil.premium_datetime) : "";

        if (ativo && dataFormatada) {
            texto.textContent = "Tempo de duração do Premium: " + dataFormatada;
            caixa.classList.add("perfil-premium-ativo");
            if (link) {
                link.hidden = false;
                link.textContent = "Estender meu Premium";
            }
        } else {
            texto.textContent = "Considere comprar acesso Premium e adiquera benefícios incríveis!";
            caixa.classList.remove("perfil-premium-ativo");
            if (link) {
                link.hidden = false;
                link.textContent = "Conhecer o Premium Time!";
            }
        }
    }

    function erroBoxPerfil() {
        var texto = document.getElementById("perfil-premium-texto");
        if (texto) texto.textContent = "Não foi possível carregar as informações do Premium agora.";
    }

    /* ---------- Página premium-page.html ---------- */

    function iniciarPaginaPremium() {
        var botoes = Array.prototype.slice.call(document.querySelectorAll(".btn-premium-comprar"));
        var estado = document.getElementById("premium-status");
        if (!botoes.length) return;

        var emAndamento = false;
        var sessaoValida = false;

        function atualizarEstado(perfilOuResposta) {
            if (!estado) return;
            var ativo = perfilOuResposta && perfilOuResposta.premium_check === true;
            var data = ativo ? formatarDataHora(perfilOuResposta.premium_datetime) : "";
            if (ativo && data) {
                estado.textContent = "Seu Premium está ativo. Tempo de duração do Premium: " + data;
                estado.classList.add("premium-status-ativo");
            } else {
                estado.textContent = "Você ainda não possui Premium ativo.";
                estado.classList.remove("premium-status-ativo");
            }
        }

        function definirBotoesDesabilitados(desabilitar) {
            botoes.forEach(function (b) { b.disabled = desabilitar; });
        }

        // A sessão é validada na API; sessionStorage/localStorage não decidem nada.
        async function verificarSessao() {
            definirBotoesDesabilitados(true);
            try {
                var perfil = await requisitar("/accs/me");
                sessaoValida = true;
                atualizarEstado(perfil);
                definirBotoesDesabilitados(false);
            } catch (erro) {
                if (erro && erro.status === 401) {
                    avisar("aviso", "Sua sessão expirou. Entre novamente para acessar o Premium.");
                    irParaLogin();
                    return;
                }
                console.error("Premium: falha ao verificar a sessão.", erro);
                if (estado) estado.textContent = "Não foi possível verificar sua conta agora.";
                avisar("erro", erro instanceof TypeError
                    ? "Não foi possível conectar à API do Vestis Express. Verifique se ela está em execução."
                    : (erro.message || "Não foi possível verificar sua conta."));
                // Mantém os botões desabilitados: sem sessão confirmada não há compra.
            }
        }

        async function comprar(botao) {
            if (emAndamento || !sessaoValida) return;

            var dias = parseInt(botao.getAttribute("data-dias"), 10);
            if (DIAS_VALIDOS.indexOf(dias) === -1) {
                avisar("erro", "Plano inválido.");
                return;
            }

            emAndamento = true;
            var textoOriginal = botao.textContent;
            definirBotoesDesabilitados(true);
            botao.textContent = "Processando...";
            botao.setAttribute("aria-busy", "true");

            try {
                var dados = await requisitar("/accs/me/premium", {
                    method: "POST",
                    body: JSON.stringify({ dias: dias })
                });

                // Não assume sucesso sem uma resposta válida da API.
                var dataLegivel = dados ? formatarData(dados.premium_datetime) : "";
                var horaLegivel = dados ? formatarDataHora(dados.premium_datetime).slice(0, 5) : "";
                if (!dados || dados.premium_check !== true || !dataLegivel) {
                    throw new Error("A API devolveu uma resposta inesperada. Atualize a página e confira seu perfil.");
                }

                atualizarEstado(dados);
                avisar(
                    "sucesso",
                    "Premium ativado com sucesso! Sua assinatura estará disponível até "
                        + dataLegivel + " às " + horaLegivel + ".",
                    9000
                );
            } catch (erro) {
                if (erro && erro.status === 401) {
                    avisar("aviso", "Sua sessão expirou. Entre novamente para continuar.");
                    irParaLogin();
                    return;
                }
                console.error("Premium: falha na ativação.", erro);
                if (erro instanceof TypeError) {
                    avisar("erro", "Falha de conexão com a API. Nada foi alterado na sua conta.");
                } else if (erro && erro.status >= 500) {
                    avisar("erro", "Erro interno da API. Tente novamente em instantes.");
                } else {
                    avisar("erro", (erro && erro.message) || "Não foi possível ativar o Premium.");
                }
            } finally {
                botao.textContent = textoOriginal;
                botao.removeAttribute("aria-busy");
                emAndamento = false;
                definirBotoesDesabilitados(!sessaoValida);
            }
        }

        botoes.forEach(function (botao) {
            botao.addEventListener("click", function () { comprar(botao); });
        });

        verificarSessao();
    }

    window.VestisPremium = {
        formatarDataHora: formatarDataHora,
        formatarData: formatarData,
        renderizarBoxPerfil: renderizarBoxPerfil,
        erroBoxPerfil: erroBoxPerfil
    };

    document.addEventListener("DOMContentLoaded", function () {
        if (document.querySelector(".premium-planos")) iniciarPaginaPremium();
    });
})();

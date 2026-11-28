/* ==========================================
   VESTIS EXPRESS — TEMA CLARO / ESCURO
   Arquivo: js/tema.js

   Arquitetura (igual em TODAS as páginas):
   - style.css        → estrutura + tema claro (sempre ativo).
   - tema-escuro.css  → camada de sobrescritas do tema escuro.
                        É o <link id="tema-escuro-css"> do <head>;
                        este script o liga/desliga pela propriedade
                        "disabled", então ele nunca é carregado duas vezes.
   - <html data-theme="dark"> espelha o estado (usado pelo CSS escuro).
   - localStorage["vestis-tema"] = "claro" | "escuro" guarda a escolha.

   SEM "FLASH" DO TEMA ERRADO:
   Este script é carregado SEM defer, logo depois dos <link> de CSS e
   ainda dentro do <head>. Ele roda antes do <body> ser pintado e já
   aplica a preferência salva. Não troque por defer/async.
   ========================================== */

(function () {
    "use strict";

    var CHAVE = "vestis-tema";
    var ID_LINK = "tema-escuro-css";
    var raiz = document.documentElement;

    function lerPreferencia() {
        try {
            return localStorage.getItem(CHAVE) === "escuro" ? "escuro" : "claro";
        } catch (erro) {
            return "claro"; // armazenamento indisponível: segue o tema claro
        }
    }

    function salvarPreferencia(tema) {
        try {
            localStorage.setItem(CHAVE, tema);
        } catch (erro) {
            /* sem armazenamento: o tema vale só nesta página */
        }
    }

    // Garante que exista um (e apenas um) <link> do tema escuro.
    function obterLink() {
        var link = document.getElementById(ID_LINK);
        if (link) return link;

        var base = document.querySelector('link[rel="stylesheet"][href$="style.css"]');
        link = document.createElement("link");
        link.rel = "stylesheet";
        link.id = ID_LINK;
        link.href = base
            ? base.getAttribute("href").replace(/style\.css$/, "tema-escuro.css")
            : "tema-escuro.css";

        if (base && base.parentNode) {
            base.parentNode.insertBefore(link, base.nextSibling);
        } else {
            document.head.appendChild(link);
        }
        return link;
    }

    function temaAtual() {
        return raiz.getAttribute("data-theme") === "dark" ? "escuro" : "claro";
    }

    function aplicar(tema) {
        var escuro = tema === "escuro";
        obterLink().disabled = !escuro;

        if (escuro) {
            raiz.setAttribute("data-theme", "dark");
        } else {
            raiz.removeAttribute("data-theme");
        }

        atualizarBotao();
    }

    // ---------- Botão de alternância ----------
    var botao = null;

    function atualizarBotao() {
        if (!botao) return;
        var escuro = temaAtual() === "escuro";
        botao.textContent = escuro ? "☀️  Modo claro" : "🌙  Modo escuro";
        botao.setAttribute("aria-pressed", escuro ? "true" : "false");
    }

    function alternar() {
        var proximo = temaAtual() === "escuro" ? "claro" : "escuro";
        salvarPreferencia(proximo);
        aplicar(proximo);
    }

    function criarBotao() {
        if (botao || document.querySelector(".botao-tema")) return;

        botao = document.createElement("button");
        botao.type = "button";
        botao.className = "botao-tema";
        botao.setAttribute("aria-label", "Alternar tema claro e escuro");
        botao.addEventListener("click", alternar);
        document.body.appendChild(botao);
        atualizarBotao();
    }

    // 1) Aplica a preferência salva imediatamente (antes da primeira pintura).
    aplicar(lerPreferencia());

    // 2) Cria o botão quando o <body> existir.
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", criarBotao);
    } else {
        criarBotao();
    }

    // 3) Mantém tudo sincronizado: voltar pelo histórico (bfcache) e outras abas.
    window.addEventListener("pageshow", function () {
        aplicar(lerPreferencia());
    });
    window.addEventListener("storage", function (evento) {
        if (evento.key === CHAVE) aplicar(lerPreferencia());
    });

    window.VestisTema = { atual: temaAtual, alternar: alternar, definir: function (t) {
        t = t === "escuro" ? "escuro" : "claro";
        salvarPreferencia(t);
        aplicar(t);
    } };
})();

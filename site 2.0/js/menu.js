/* ==========================================
   VESTIS EXPRESS — MENU HAMBÚRGUER
   Arquivo: js/menu.js

   Em telas de até 900px o menu lateral vira um
   painel deslizante, aberto por um botão hambúrguer.
   O botão e o fundo escuro (overlay) são criados aqui,
   então basta incluir este script nas páginas que
   possuem o .menu-lateral.
   ========================================== */

"use strict";

(() => {
    const LARGURA_MOBILE = 900; // Deve ser igual ao @media do style.css

    function iniciarMenu() {
        const menu = document.querySelector(".menu-lateral");

        // Páginas sem menu lateral (login, cadastro, index) ignoram este script.
        if (!menu || document.querySelector(".menu-hamburger")) return;

        if (!menu.id) menu.id = "menu-lateral";

        // Botão hambúrguer.
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "menu-hamburger";
        botao.setAttribute("aria-label", "Abrir menu de navegação");
        botao.setAttribute("aria-controls", menu.id);
        botao.setAttribute("aria-expanded", "false");
        botao.innerHTML = "<span></span><span></span><span></span>";

        // Fundo escuro atrás do menu aberto.
        const overlay = document.createElement("div");
        overlay.className = "menu-overlay";
        overlay.setAttribute("aria-hidden", "true");

        document.body.prepend(overlay);
        document.body.prepend(botao);

        function estaAberto() {
            return document.body.classList.contains("menu-aberto");
        }

        function abrir() {
            document.body.classList.add("menu-aberto");
            botao.setAttribute("aria-expanded", "true");
            botao.setAttribute("aria-label", "Fechar menu de navegação");
        }

        function fechar() {
            document.body.classList.remove("menu-aberto");
            botao.setAttribute("aria-expanded", "false");
            botao.setAttribute("aria-label", "Abrir menu de navegação");
        }

        botao.addEventListener("click", () => {
            estaAberto() ? fechar() : abrir();
        });

        // Fecha ao clicar no fundo escuro.
        overlay.addEventListener("click", fechar);

        // Fecha com a tecla Esc e devolve o foco ao botão.
        document.addEventListener("keydown", (evento) => {
            if (evento.key === "Escape" && estaAberto()) {
                fechar();
                botao.focus();
            }
        });

        // Fecha ao escolher um link (ex.: link da página atual).
        menu.addEventListener("click", (evento) => {
            if (evento.target.closest("a")) fechar();
        });

        // Ao voltar para tela grande, garante o estado limpo.
        window.addEventListener("resize", () => {
            if (window.innerWidth > LARGURA_MOBILE && estaAberto()) fechar();
        });

        // Ao voltar pelo histórico do navegador, o menu não deve aparecer aberto.
        window.addEventListener("pageshow", fechar);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciarMenu);
    } else {
        iniciarMenu();
    }
})();

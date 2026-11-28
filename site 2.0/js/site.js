
/* ==========================================
   VESTIS EXPRESS — JAVASCRIPT GERAL
   Arquivo: js/site.js
   ========================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
    iniciarCarregamento();
});

function iniciarCarregamento() {
    // Não cria outra tela caso ela já exista.
    if (document.querySelector("#tela-carregamento")) {
        return;
    }

    // Cria a estrutura da tela.
    const tela = document.createElement("div");
    tela.id = "tela-carregamento";
    tela.setAttribute("role", "status");
    tela.setAttribute("aria-live", "polite");
    tela.setAttribute("aria-label", "Carregando página");

    tela.innerHTML = `
        <div class="carregamento-conteudo">
            <div class="carregamento-logo">
                Vestis <span>Express</span>
            </div>

            <div class="carregamento-spinner"></div>

            <p>Preparando sua experiência...</p>
        </div>
    `;

    // Aparência inicial da tela.
    Object.assign(tela.style, {
        position: "fixed",
        inset: "0",
        zIndex: "99999",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--cor-creme, #F5F0E6)",
        color: "var(--cor-indigo, #24365B)",
        opacity: "0",
        visibility: "hidden",
        transition: "opacity 0.25s ease, visibility 0.25s ease"
    });

    // Insere a tela no documento.
    document.body.appendChild(tela);

    // Estiliza o conteúdo da tela.
    const estilo = document.createElement("style");

    estilo.textContent = `
        #tela-carregamento .carregamento-conteudo {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 18px;
            padding: 24px;
            text-align: center;
            font-family: var(--fonte-texto, sans-serif);
        }

        #tela-carregamento .carregamento-logo {
            font-family: var(--fonte-titulo, sans-serif);
            font-size: 2.4rem;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        #tela-carregamento .carregamento-logo span {
            color: var(--cor-azul-medio, #4789B8);
        }

        #tela-carregamento .carregamento-spinner {
            width: 42px;
            height: 42px;
            border: 4px solid rgba(36, 54, 91, 0.18);
            border-top-color: var(--cor-indigo, #24365B);
            border-radius: 50%;
            animation: vestis-girar 0.8s linear infinite;
        }

        #tela-carregamento p {
            margin: 0;
            font-size: 0.95rem;
        }

        @keyframes vestis-girar {
            to {
                transform: rotate(360deg);
            }
        }

        @media (prefers-reduced-motion: reduce) {
            #tela-carregamento,
            #tela-carregamento .carregamento-spinner {
                animation: none;
                transition: none;
            }
        }
    `;

    document.head.appendChild(estilo);

    // Mostra a tela de carregamento.
    function mostrarCarregamento() {
        tela.style.visibility = "visible";
        tela.style.opacity = "1";
    }

    // Oculta a tela quando o usuário volta para esta página.
    window.addEventListener("pageshow", () => {
        tela.style.opacity = "0";

        window.setTimeout(() => {
            tela.style.visibility = "hidden";
        }, 250);
    });

    // Intercepta apenas links para páginas internas do projeto.
    document.addEventListener("click", async (evento) => {
        const link = evento.target.closest("a[href]");

        if (!link) return;

        const linkSair = link.matches('.menu-rodape a[href="login.html"]');
        if (linkSair) {
            evento.preventDefault();
            try {
                const apiHost = window.location.hostname === "localhost" ? "localhost" : "127.0.0.1";
                await fetch(`http://${apiHost}:8080/accs/logout`, {
                    method: "POST",
                    credentials: "include"
                });
            } catch (erro) {
                console.warn("Não foi possível confirmar o encerramento da sessão no servidor:", erro);
            } finally {
                sessionStorage.removeItem("vestisConta");
                window.location.href = "login.html";
            }
            return;
        }

        // Preserva o comportamento normal de cliques especiais.
        if (
            evento.defaultPrevented ||
            evento.button !== 0 ||
            evento.ctrlKey ||
            evento.shiftKey ||
            evento.altKey ||
            evento.metaKey
        ) {
            return;
        }

        // Não interfere em novas abas, downloads ou links de âncora.
        if (
            link.target && link.target !== "_self" ||
            link.hasAttribute("download")
        ) {
            return;
        }

        const destino = new URL(link.href, window.location.href);

        if (
            destino.origin !== window.location.origin ||
            destino.pathname === window.location.pathname &&
            destino.search === window.location.search
        ) {
            return;
        }

        // Exibe a transição e segue para o destino.
        evento.preventDefault();
        mostrarCarregamento();

        window.setTimeout(() => {
            window.location.href = destino.href;
        }, 250);
    });
}

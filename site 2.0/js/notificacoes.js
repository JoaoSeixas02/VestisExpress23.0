
/* ==========================================
   VESTIS EXPRESS — NOTIFICAÇÕES GLOBAIS
   Arquivo: js/notificacoes.js
   ========================================== */

"use strict";

(() => {
    // Evita criar o sistema duas vezes na mesma página.
    if (window.VestisNotificacoes) {
        return;
    }

    // Cria a área onde as notificações serão exibidas.
    const areaNotificacoes = document.createElement("div");

    areaNotificacoes.id = "vestis-notificacoes";
    areaNotificacoes.setAttribute("aria-label", "Notificações");

    Object.assign(areaNotificacoes.style, {
        position: "fixed",
        top: "20px",
        right: "20px",
        zIndex: "100000",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        width: "min(380px, calc(100vw - 32px))",
        pointerEvents: "none"
    });

    // Adiciona os estilos visuais das mensagens.
    const estilo = document.createElement("style");

    estilo.textContent = `
        .vestis-notificacao {
            display: flex;
            align-items: flex-start;
            gap: 12px;
            padding: 16px;
            border: 1px solid #D9D5CC;
            border-left: 5px solid var(--cor-azul-medio, #4789B8);
            border-radius: 10px;
            background: var(--cor-creme-claro, #FFFDF7);
            color: var(--cor-texto, #252525);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);
            font-family: var(--fonte-texto, sans-serif);
            opacity: 0;
            transform: translateX(20px);
            transition: opacity 0.2s ease, transform 0.2s ease;
            pointer-events: auto;
        }

        .vestis-notificacao.visivel {
            opacity: 1;
            transform: translateX(0);
        }

        .vestis-notificacao.sucesso {
            border-left-color: #27834A;
        }

        .vestis-notificacao.erro {
            border-left-color: #C33D36;
        }

        .vestis-notificacao.aviso {
            border-left-color: #D28A16;
        }

        .vestis-notificacao.info {
            border-left-color: var(--cor-azul-medio, #4789B8);
        }

        .vestis-notificacao-conteudo {
            flex: 1;
            min-width: 0;
        }

        .vestis-notificacao-titulo {
            margin: 0 0 5px;
            font-weight: 700;
            font-size: 0.95rem;
        }

        .vestis-notificacao-mensagem {
            margin: 0;
            font-size: 0.9rem;
            line-height: 1.45;
            overflow-wrap: anywhere;
        }

        .vestis-notificacao-fechar {
            border: 0;
            background: transparent;
            color: inherit;
            font-size: 1.25rem;
            line-height: 1;
            cursor: pointer;
            padding: 0 2px;
        }

        .vestis-notificacao-fechar:focus-visible {
            outline: 2px solid currentColor;
            outline-offset: 3px;
        }

        @media (prefers-reduced-motion: reduce) {
            .vestis-notificacao {
                transition: none;
            }
        }
    `;

    document.head.appendChild(estilo);

    // Adiciona a área ao documento quando o HTML estiver pronto.
    function prepararNotificacoes() {
        if (!areaNotificacoes.isConnected) {
            document.body.appendChild(areaNotificacoes);
        }
    }

    if (document.body) {
        prepararNotificacoes();
    } else {
        document.addEventListener(
            "DOMContentLoaded",
            prepararNotificacoes,
            { once: true }
        );
    }

    // Títulos usados em cada tipo de mensagem.
    const titulos = {
        sucesso: "Tudo certo!",
        erro: "Ops! Algo deu errado",
        aviso: "Atenção",
        info: "Informação"
    };

    // Função pública para criar notificações.
    function mostrar(tipo, mensagem, duracao = 4000) {
        const tiposPermitidos = ["sucesso", "erro", "aviso", "info"];

        if (!tiposPermitidos.includes(tipo)) {
            tipo = "info";
        }

        if (typeof mensagem !== "string" || !mensagem.trim()) {
            console.warn(
                "VestisNotificacoes: informe uma mensagem válida."
            );
            return;
        }

        prepararNotificacoes();

        const notificacao = document.createElement("div");

        notificacao.className = `vestis-notificacao ${tipo}`;
        notificacao.setAttribute(
            "role",
            tipo === "erro" ? "alert" : "status"
        );
        notificacao.setAttribute("aria-atomic", "true");

        const conteudo = document.createElement("div");
        conteudo.className = "vestis-notificacao-conteudo";

        const titulo = document.createElement("p");
        titulo.className = "vestis-notificacao-titulo";
        titulo.textContent = titulos[tipo];

        const texto = document.createElement("p");
        texto.className = "vestis-notificacao-mensagem";

        // textContent exibe o texto sem interpretar HTML enviado na mensagem.
        texto.textContent = mensagem;

        conteudo.append(titulo, texto);

        const botaoFechar = document.createElement("button");
        botaoFechar.type = "button";
        botaoFechar.className = "vestis-notificacao-fechar";
        botaoFechar.textContent = "×";
        botaoFechar.setAttribute(
            "aria-label",
            "Fechar notificação"
        );

        notificacao.append(conteudo, botaoFechar);
        areaNotificacoes.appendChild(notificacao);

        let temporizador;

        function fechar() {
            window.clearTimeout(temporizador);

            notificacao.classList.remove("visivel");

            window.setTimeout(() => {
                notificacao.remove();
            }, 220);
        }

        botaoFechar.addEventListener("click", fechar);

        // Anima a entrada da mensagem.
        requestAnimationFrame(() => {
            notificacao.classList.add("visivel");
        });

        // Duração zero mantém a mensagem até que seja fechada manualmente.
        if (Number.isFinite(duracao) && duracao > 0) {
            temporizador = window.setTimeout(fechar, duracao);
        }

        return notificacao;
    }

    // Disponibiliza a função para os outros arquivos JavaScript.
    window.VestisNotificacoes = {
        mostrar
    };
})();

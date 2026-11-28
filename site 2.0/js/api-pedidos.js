/* ==========================================================
   VESTIS EXPRESS — INTEGRAÇÃO DAS PÁGINAS DE PEDIDOS
   Contrato atual: API Spring Boot em http://127.0.0.1:8080
   A conta autenticada é obtida de sessionStorage.vestisConta.
   ========================================================== */
"use strict";

(() => {
    const API_HOST = window.location.hostname === "localhost" ? "localhost" : "127.0.0.1";
    const API_BASE = `http://${API_HOST}:8080`;
    const CHAVE_CONTA = "vestisConta";

    function obterConta() {
        let conta = null;

        try {
            conta = JSON.parse(sessionStorage.getItem(CHAVE_CONTA) || "null");
        } catch (erro) {
            console.error("Sessão Vestis inválida:", erro);
        }

        if (!conta || !conta.id) {
            window.location.replace("login.html");
            throw new Error("Sessão não encontrada. Entre novamente.");
        }

        return conta;
    }

    async function requisitar(caminho, opcoes = {}) {
        const headers = {
            "Accept": "application/json",
            ...(opcoes.headers || {})
        };

        if (opcoes.body != null) {
            headers["Content-Type"] = "application/json";
        }

        let resposta;

        try {
            resposta = await fetch(`${API_BASE}${caminho}`, {
                credentials: "include",
                ...opcoes,
                headers
            });
        } catch (erro) {
            throw new Error(
                "Não foi possível conectar à API. Confira se o backend está ativo e se o site foi aberto pelo Live Server (porta 5500)."
            );
        }

        const texto = await resposta.text();
        let dados = null;

        if (texto) {
            try {
                dados = JSON.parse(texto);
            } catch {
                dados = texto;
            }
        }

        if (!resposta.ok) {
            const mensagem =
                dados?.mensagem ||
                dados?.detail ||
                dados?.message ||
                dados?.error ||
                (typeof dados === "string" ? dados : null) ||
                `A API respondeu com HTTP ${resposta.status}.`;

            throw new Error(mensagem);
        }

        return dados;
    }

    async function migrarLojasLegadas(conta = obterConta()) {
        const CHAVE_LOJAS = "vestisExpressLojas";
        const CHAVE_MIGRACAO = "vestisExpressLojasMigradasApiV14";

        if (!podeImportarLojasLegadas(conta) || localStorage.getItem(CHAVE_MIGRACAO) === "1") {
            return { importadas: 0, pendentes: 0 };
        }

        let legadas;
        try {
            legadas = JSON.parse(localStorage.getItem(CHAVE_LOJAS) || "[]");
        } catch (erro) {
            console.error("Não foi possível ler as lojas antigas do navegador:", erro);
            return { importadas: 0, pendentes: 0 };
        }
        if (!Array.isArray(legadas) || legadas.length === 0) {
            localStorage.setItem(CHAVE_MIGRACAO, "1");
            return { importadas: 0, pendentes: 0 };
        }

        const existentes = await requisitar("/factions");
        const lojasExistentes = Array.isArray(existentes) ? existentes : [];
        let importadas = 0;
        let pendentes = 0;

        for (const loja of legadas) {
            const nome = String(loja?.nome ?? "").trim();
            const responsavel = String(loja?.responsavel ?? "").trim();
            const email = String(loja?.email ?? "").trim();
            const cidade = String(loja?.cidade ?? "").trim();

            if (!nome || !responsavel || !email || !cidade) {
                pendentes++;
                continue;
            }

            const normalNome = normalizar(nome);
            const normalEmail = normalizar(email);
            const jaExiste = lojasExistentes.some(item =>
                normalizar(item.nome_da_loja || item.nome) === normalNome
                || normalizar(item.email) === normalEmail
            );
            if (jaExiste) continue;

            const statusLegado = normalizar(loja.status);
            const status = ["PENDENTE", "INATIVA"].includes(statusLegado)
                ? statusLegado
                : "ATIVA";

            try {
                const criada = await requisitar("/factions", {
                    method: "POST",
                    body: JSON.stringify({
                        nome,
                        responsavel,
                        email,
                        cnpj: String(loja.cnpj ?? "").trim() || null,
                        telefone: String(loja.telefone ?? "").trim() || null,
                        cidade,
                        endereco: String(loja.endereco ?? "").trim() || null,
                        status
                    })
                });
                lojasExistentes.push(criada);
                importadas++;
            } catch (erro) {
                console.warn(`Não foi possível importar a loja "${nome}":`, erro);
                pendentes++;
            }
        }

        if (pendentes === 0) localStorage.setItem(CHAVE_MIGRACAO, "1");
        if (importadas > 0) {
            notificar("sucesso", `${importadas} loja(s) antiga(s) foram transferidas para o cadastro da API.`);
        }
        if (pendentes > 0) {
            notificar("aviso", `${pendentes} loja(s) antiga(s) precisam de conferência. Os dados locais foram preservados.`);
        }
        return { importadas, pendentes };
    }

    async function carregarContexto() {
        const conta = obterConta();
        await migrarLojasLegadas(conta);
        const dashboard = await requisitar(
            `/dashboard/${encodeURIComponent(conta.id)}`
        );

        const lojas = Array.isArray(dashboard?.lojas)
            ? dashboard.lojas
            : [];

        const idsFaction = new Set(
            lojas.map(loja => Number(loja.id)).filter(Number.isFinite)
        );

        // O endpoint /dashboard/{idAccount} já retorna os pedidos das lojas
        // vinculadas à conta. O filtro abaixo reforça essa associação na tela.
        const pedidos = (Array.isArray(dashboard?.pedidos)
            ? dashboard.pedidos
            : []).filter(pedido => idsFaction.has(Number(pedido.id_faction)));

        return { conta, dashboard, lojas, idsFaction, pedidos };
    }

    function podeGerenciarPedidos(conta = obterConta()) {
        const perfil = normalizar(conta?.acc_code);
        return ["DEV", "ADMIN", "GREEN"].includes(perfil);
    }

    function podeImportarLojasLegadas(conta = obterConta()) {
        const perfil = normalizar(conta?.acc_code);
        return ["DEV", "ADMIN", "GREEN"].includes(perfil);
    }

    async function obterPermissoesLoja(idFaction) {
        if (!Number.isInteger(Number(idFaction)) || Number(idFaction) <= 0) {
            throw new Error("Identificador de loja inválido.");
        }
        return requisitar(`/factions/${encodeURIComponent(Number(idFaction))}/permissoes`);
    }

    function podeCriarLoja(conta = obterConta(), quantidadeLojas = 0) {
        if (Number(quantidadeLojas) < 1) return true;
        const perfil = normalizar(conta?.acc_code);
        const premium = conta?.premium_check === true || String(conta?.premium_check).toLowerCase() === "true";
        return premium || ["DEV", "ADMIN"].includes(perfil);
    }

    function normalizar(valor) {
        return String(valor ?? "")
            .trim()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toUpperCase();
    }

    function obterStatus(pedido) {
        const card = normalizar(pedido?.card);
        const processo = normalizar(pedido?.process_name);

        if (card.includes("OCORRENCIA")) {
            return { chave: "com-ocorrencia", texto: "Com ocorrência" };
        }
        if (card === "EM TRANSITO") {
            return { chave: "em-transito", texto: "Em trânsito" };
        }
        // O Status (PEDIDO.card) é a informação principal exibida na listagem.
        // A etapa (process_name) não deve sobrescrever um status explicitamente salvo.
        if (card === "ENTREGUE") {
            return { chave: "entregue", texto: "Entregue" };
        }
        if (card === "FINALIZADO") {
            return { chave: "finalizado", texto: "Finalizado" };
        }
        if (card === "EM PRODUCAO") {
            return { chave: "em-producao", texto: "Em produção" };
        }
        if (card === "A FAZER") {
            return { chave: "a-fazer", texto: "A fazer" };
        }
        if (card === "NONE" || !card) {
            if (processo === "ENTREGUE") return { chave: "entregue", texto: "Entregue" };
            if (processo === "CONCLUIDO") return { chave: "finalizado", texto: "Finalizado" };
            return { chave: "sem-status", texto: "Sem status" };
        }
        // Compatibilidade com dados antigos que não seguiam os valores padronizados.
        if (processo === "ENTREGUE") return { chave: "entregue", texto: "Entregue" };
        if (processo === "CONCLUIDO") return { chave: "finalizado", texto: "Finalizado" };
        if (processo === "EM TRANSITO") return { chave: "em-transito", texto: "Em trânsito" };
        if (["CORTE", "COSTURA", "PINTURA", "ACABAMENTO"].includes(processo)) {
            return { chave: "em-producao", texto: "Em produção" };
        }
        return { chave: "sem-status", texto: pedido?.card || "Sem status" };
    }

    function rotuloProcesso(processo) {
        const chave = normalizar(processo);
        const rotulos = {
            "CORTE": "Corte",
            "COSTURA": "Costura",
            "PINTURA": "Pintura",
            "ACABAMENTO": "Acabamento",
            "CONCLUIDO": "Concluído",
            "ENTREGUE": "Entregue"
        };
        return rotulos[chave] || processo || "Não informado";
    }

    function formatarTempo(minutos) {
        if (minutos == null || minutos === "") return "Não informado";
        const total = Number(minutos);
        if (!Number.isFinite(total) || total < 0) return "Não informado";
        if (total === 0) return "0 min (não estimado)";
        const horas = Math.floor(total / 60);
        const resto = total % 60;
        if (horas && resto) return `${total} min (${horas} h ${resto} min)`;
        if (horas) return `${total} min (${horas} h)`;
        return `${total} min`;
    }

    function formatarData(valor) {
        if (!valor) return "Não informada";

        const data = new Date(valor);
        if (Number.isNaN(data.getTime())) return "Não informada";

        return data.toLocaleDateString("pt-BR");
    }

    function formatarDataHora(valor) {
        if (!valor) return "Data não informada";

        const data = new Date(valor);
        if (Number.isNaN(data.getTime())) return "Data não informada";

        return data.toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function formatarMoeda(valor) {
        if (valor == null || valor === "") return "Não informado";
        const numero = Number(valor);
        if (!Number.isFinite(numero)) return "Não informado";

        return new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL"
        }).format(numero);
    }

    function responsavelDoPedido(pedido, conta) {
        if (Number(pedido?.id_responsavel) === Number(conta?.id)) {
            return conta?.nome || `Usuário #${pedido.id_responsavel}`;
        }

        return pedido?.id_responsavel != null
            ? `Usuário #${pedido.id_responsavel}`
            : "Não informado";
    }

    function proximaEtapa(processo) {
        const etapas = [
            "Corte",
            "Costura",
            "Pintura",
            "Acabamento",
            "Concluído",
            "Entregue"
        ];

        const indice = etapas.findIndex(
            etapa => normalizar(etapa) === normalizar(processo)
        );

        if (indice < 0) return "Aguardando atualização";

        return etapas[Math.min(indice + 1, etapas.length - 1)];
    }

    function notificar(tipo, mensagem) {
        if (window.VestisNotificacoes?.mostrar) {
            window.VestisNotificacoes.mostrar(tipo, mensagem);
        } else {
            window.alert(mensagem);
        }
    }

    window.VestisPedidosAPI = Object.freeze({
        API_BASE,
        obterConta,
        podeGerenciarPedidos,
        podeImportarLojasLegadas,
        obterPermissoesLoja,
        podeCriarLoja,
        requisitar,
        carregarContexto,
        migrarLojasLegadas,
        normalizar,
        obterStatus,
        formatarData,
        formatarDataHora,
        formatarMoeda,
        formatarTempo,
        rotuloProcesso,
        responsavelDoPedido,
        proximaEtapa,
        notificar
    });
})();

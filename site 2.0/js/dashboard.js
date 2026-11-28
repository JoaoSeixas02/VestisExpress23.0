
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /*----------------------------------------------------
    [CONFIGURAÇÕES]
    ----------------------------------------------------*/

const api = window.VestisPedidosAPI;
    const areaConvites = document.getElementById("area-convites");
    const listaConvites = document.getElementById("lista-convites");

    const tabela = document.querySelector(
        ".dashboard-pedidos tbody"
    );

    const campoBusca = document.getElementById("buscar-pedido");
    const botaoBusca = document.getElementById("btn-buscar-pedido");

    const listaLojas = document.getElementById("lista-lojas");

    const listaAtualizacoes = document.querySelector(
        ".dashboard-atualizacoes .lista-atualizacoes"
    );

    let pedidosDashboard = [];

    /*----------------------------------------------------
    [CONTA LOGADA]
    ----------------------------------------------------*/

    function obterContaLogada() {

        try {

            const conta = JSON.parse(
                sessionStorage.getItem("vestisConta")
            );

            if (!conta || !conta.id) {
                throw new Error("Conta não encontrada na sessão.");
            }

            return conta;

        } catch (erro) {

            console.error("Erro ao obter conta:", erro);

            window.location.href = "login.html";

            return null;
        }
    }

    /*----------------------------------------------------
    [FORMATAÇÃO]
    ----------------------------------------------------*/

    function escaparTexto(valor) {
        return String(valor ?? "");
    }

    function formatarData(valor) {

        if (!valor) return "Não informada";

        const data = new Date(valor);

        if (Number.isNaN(data.getTime())) {
            return "Não informada";
        }

        return data.toLocaleDateString("pt-BR");
    }

    function formatarDataHora(valor) {

        if (!valor) return "Data não informada";

        const data = new Date(valor);

        if (Number.isNaN(data.getTime())) {
            return "Data não informada";
        }

        return data.toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function lerData(valor) {

        if (!valor) return 0;

        const data = new Date(valor);

        return Number.isNaN(data.getTime())
            ? 0
            : data.getTime();
    }

    function criarCelula(texto) {

        const celula = document.createElement("td");

        celula.textContent = escaparTexto(texto);

        return celula;
    }

    /*----------------------------------------------------
    [STATUS DOS PEDIDOS]
    ----------------------------------------------------*/

    function obterStatus(card) {

        const status = String(card ?? "")
            .trim()
            .toUpperCase();

        const mapa = {

            "EM PRODUÇÃO": {
                texto: "Em produção",
                classe: "em-preparacao"
            },

            "A FAZER": {
                texto: "A fazer",
                classe: ""
            },

            "FINALIZADO": {
                texto: "Finalizado",
                classe: "entregue"
            },

            "ENTREGUE": {
                texto: "Entregue",
                classe: "entregue"
            },

            "EM TRÂNSITO": {
                texto: "Em trânsito",
                classe: "em-transito"
            },

            "COM OCORRÊNCIA": {
                texto: "Com ocorrência",
                classe: "com-ocorrencia"
            }

        };

        return mapa[status] || {
            texto: card || "Não informado",
            classe: ""
        };
    }

    /*----------------------------------------------------
    [CABEÇALHO]
    ----------------------------------------------------*/

    function atualizarCabecalho(conta) {

        const nomeUsuario = document.getElementById(
            "nome-usuario"
        );

        const avatar = document.getElementById(
            "avatar-usuario"
        );

        const dataHoje = document.getElementById(
            "data-hoje"
        );

        if (nomeUsuario) {
            nomeUsuario.textContent = conta.nome || "Usuário";
        }

        if (avatar) {

            const nome = String(conta.nome || "VE").trim();

            avatar.textContent = nome
                .split(/\s+/)
                .slice(0, 2)
                .map(parte => parte.charAt(0))
                .join("")
                .toUpperCase();
        }

        if (dataHoje) {

            dataHoje.textContent = new Date().toLocaleDateString(
                "pt-BR",
                {
                    day: "2-digit",
                    month: "long",
                    year: "numeric"
                }
            );
        }
    }

    /*----------------------------------------------------
    [LOJAS]
    ----------------------------------------------------*/

    function atualizarLojas(lojas) {

        if (!listaLojas) return;

        listaLojas.replaceChildren();

        if (!Array.isArray(lojas) || lojas.length === 0) {

            const item = document.createElement("li");

            item.textContent = "Nenhuma loja cadastrada.";

            listaLojas.appendChild(item);

            return;
        }

        lojas.forEach(loja => {

            const item = document.createElement("li");

            item.textContent = loja.nomeDaLoja || "Loja sem nome";

            listaLojas.appendChild(item);
        });
    }

    /*----------------------------------------------------
    [INDICADORES]
    ----------------------------------------------------*/

    function atualizarIndicadores(dados) {

        const indicadores = {

            total: document.getElementById("indicador-total"),

            producao: document.getElementById(
                "indicador-producao"
            ),

            concluidos: document.getElementById(
                "indicador-concluidos"
            ),

            entregues: document.getElementById(
                "indicador-entregues"
            ),

            ocorrencias: document.getElementById(
                "indicador-ocorrencias"
            )

        };

        if (indicadores.total) {
            indicadores.total.textContent = dados.totalPedidos ?? 0;
        }

        if (indicadores.producao) {
            indicadores.producao.textContent = dados.emProducao ?? 0;
        }

        if (indicadores.concluidos) {
            indicadores.concluidos.textContent = dados.concluidos ?? 0;
        }

        if (indicadores.entregues) {
            indicadores.entregues.textContent = dados.entregues ?? 0;
        }

        // Conta pedidos com uma descrição de ocorrência preenchida.
        if (indicadores.ocorrencias) {
            indicadores.ocorrencias.textContent = pedidosDashboard.filter(
                pedido => String(pedido.ocorrencia ?? "").trim().length > 0
                    || String(pedido.card ?? "").toLocaleUpperCase("pt-BR").includes("OCORRÊNCIA")
            ).length;
        }
    }

    /*----------------------------------------------------
    [TABELA DE PEDIDOS]
    ----------------------------------------------------*/

    function criarLinhaPedido(pedido) {

        const linha = document.createElement("tr");

        const codigo = escaparTexto(pedido.pedido_id);

        const status = obterStatus(pedido.card);

        const produto = escaparTexto(pedido.nome);

        linha.append(

            criarCelula(
                codigo ? `#${codigo}` : "Sem código"
            ),

            criarCelula(
                produto || "Não informado"
            ),

            criarCelula(
                pedido.cliente || "Não informado"
            ),

            criarCelula(
                formatarData(pedido.date_born)
            )

        );

        // Status visual do pedido.
        const celulaStatus = document.createElement("td");

        const etiqueta = document.createElement("span");

        etiqueta.classList.add("status");

        if (status.classe) {
            etiqueta.classList.add(status.classe);
        }

        etiqueta.textContent = status.texto;

        celulaStatus.appendChild(etiqueta);

        linha.appendChild(celulaStatus);

        // Descrição opcional da ocorrência registrada no pedido.
        const celulaOcorrencia = criarCelula(
            String(pedido.ocorrencia ?? "").trim() || "—"
        );
        celulaOcorrencia.classList.add("celula-ocorrencia");
        linha.appendChild(celulaOcorrencia);

        // Etapa atual da produção.
        linha.appendChild(
            criarCelula(pedido.process_name || "Não informada")
        );

        // Previsão de entrega.
        linha.appendChild(
            criarCelula(formatarData(pedido.date_p_entrega))
        );

        // Link para detalhes.
        const celulaAcao = document.createElement("td");

        const link = document.createElement("a");

        link.href =
            `detalhes-pedidos.html?id=${encodeURIComponent(pedido.id)}`;

        link.textContent = "Detalhes";

        celulaAcao.appendChild(link);

        linha.appendChild(celulaAcao);

        return linha;
    }

    /*----------------------------------------------------
    [PESQUISA]
    ----------------------------------------------------*/

    function aplicarBusca() {

        if (!tabela) return;

        const termo = (campoBusca?.value || "")
            .trim()
            .toLocaleLowerCase("pt-BR");

        const filtrados = pedidosDashboard.filter(pedido => {

            const codigo = escaparTexto(pedido.pedido_id)
                .toLocaleLowerCase("pt-BR");

            const cliente = escaparTexto(pedido.cliente)
                .toLocaleLowerCase("pt-BR");

            const loja = escaparTexto(pedido.nome_da_loja)
                .toLocaleLowerCase("pt-BR");

            const produto = escaparTexto(pedido.nome)
                .toLocaleLowerCase("pt-BR");

            const ocorrencia = escaparTexto(pedido.ocorrencia)
                .toLocaleLowerCase("pt-BR");

            return codigo.includes(termo)
                || cliente.includes(termo)
                || loja.includes(termo)
                || produto.includes(termo)
                || ocorrencia.includes(termo);
        });

        // Pedidos mais recentes primeiro.
        filtrados.sort(
            (a, b) => lerData(b.date_born) - lerData(a.date_born)
        );

        tabela.replaceChildren();

        if (filtrados.length === 0) {

            const linha = document.createElement("tr");

            const celula = document.createElement("td");

            celula.colSpan = 9;

            celula.textContent = "Nenhum pedido encontrado.";

            linha.appendChild(celula);

            tabela.appendChild(linha);

            return;
        }

        filtrados.forEach(pedido => {

            tabela.appendChild(
                criarLinhaPedido(pedido)
            );
        });
    }

    /*----------------------------------------------------
    [ÚLTIMAS ATUALIZAÇÕES]
    ----------------------------------------------------*/

    function atualizarListaAtualizacoes(pedidos) {

        if (!listaAtualizacoes) return;

        listaAtualizacoes.replaceChildren();

        const recentes = [...pedidos]
            .sort(
                (a, b) => lerData(b.date_update) - lerData(a.date_update)
            )
            .slice(0, 3);

        if (recentes.length === 0) {

            const mensagem = document.createElement("p");

            mensagem.textContent = "Nenhum pedido atualizado.";

            listaAtualizacoes.appendChild(mensagem);

            return;
        }

        recentes.forEach(pedido => {

            const artigo = document.createElement("article");

            artigo.className = "atualizacao-item";

            const ponto = document.createElement("span");

            ponto.className = "atualizacao-ponto";

            const info = document.createElement("div");

            info.className = "atualizacao-info";

            const titulo = document.createElement("h3");

            titulo.textContent =
                `Pedido #${pedido.pedido_id} — ${pedido.nome || "Produto"}`;

            const descricao = document.createElement("p");

            descricao.textContent =
                `Etapa: ${pedido.process_name || "Não informada"} | ` +
                `Status: ${obterStatus(pedido.card).texto}`;

            const data = document.createElement("span");

            data.textContent = formatarDataHora(pedido.date_update);

            info.append(titulo, descricao, data);

            artigo.append(ponto, info);

            listaAtualizacoes.appendChild(artigo);
        });
    }

    /*----------------------------------------------------
    [CONVITES DE FUNCIONÁRIOS]
    ----------------------------------------------------*/

    async function carregarConvites() {
        if (!areaConvites || !listaConvites || !api) return;
        try {
            const convites = await api.requisitar("/convites/me");
            listaConvites.replaceChildren();
            if (!Array.isArray(convites) || convites.length === 0) {
                areaConvites.hidden = true;
                return;
            }
            areaConvites.hidden = false;
            convites.forEach(convite => {
                const card = document.createElement("article");
                card.className = "convite-card";
                const textoConvite = document.createElement("p");
                textoConvite.textContent = `Você foi convidado para participar da loja ${convite.nomeDaLoja}, pelo responsável ${convite.nomeResponsavel} (conta #${convite.responsavelId}). Nível: ${convite.nivelAcesso}. Salário-base: ${api.formatarMoeda(convite.salarioBase)}.`;
                const acoes = document.createElement("div");
                acoes.className = "convite-acoes";
                const aceitar = document.createElement("button");
                aceitar.type = "button";
                aceitar.className = "btn btn-primario";
                aceitar.textContent = "Aceitar";
                const recusar = document.createElement("button");
                recusar.type = "button";
                recusar.className = "btn btn-secundario";
                recusar.textContent = "Recusar";
                aceitar.addEventListener("click", async () => {
                    aceitar.disabled = true; recusar.disabled = true;
                    try {
                        await api.requisitar(`/convites/${convite.id}/aceitar`, { method: "POST" });
                        api.notificar("sucesso", `Agora você faz parte da loja ${convite.nomeDaLoja}.`);
                        await carregarDashboard();
                    } catch (erro) {
                        api.notificar("erro", erro.message || "Não foi possível aceitar o convite.");
                        aceitar.disabled = false; recusar.disabled = false;
                    }
                });
                recusar.addEventListener("click", async () => {
                    aceitar.disabled = true; recusar.disabled = true;
                    try {
                        await api.requisitar(`/convites/${convite.id}/recusar`, { method: "POST" });
                        api.notificar("sucesso", "Convite recusado.");
                        await carregarConvites();
                    } catch (erro) {
                        api.notificar("erro", erro.message || "Não foi possível recusar o convite.");
                        aceitar.disabled = false; recusar.disabled = false;
                    }
                });
                acoes.append(aceitar, recusar);
                card.append(textoConvite, acoes);
                listaConvites.appendChild(card);
            });
        } catch (erro) {
            console.error("Não foi possível carregar os convites:", erro);
            areaConvites.hidden = true;
        }
    }

    /*----------------------------------------------------
    [CARREGAMENTO DO DASHBOARD]
    ----------------------------------------------------*/

    async function carregarDashboard() {

        const conta = obterContaLogada();

        if (!conta) return;

        atualizarCabecalho(conta);

        try {

            if (!api) {
                throw new Error("O módulo de integração com a API não foi carregado.");
            }

            const contexto = await api.carregarContexto();
            await carregarConvites();
            const dados = contexto.dashboard;

            // Guarda os pedidos e as lojas já limitados pela sessão autenticada.
            pedidosDashboard = contexto.pedidos;

            // Atualiza cada parte do Dashboard.
            atualizarLojas(contexto.lojas);

            atualizarIndicadores(dados);

            aplicarBusca();

            atualizarListaAtualizacoes(pedidosDashboard);

        } catch (erro) {

            console.error("Erro ao carregar Dashboard:", erro);

            if (listaLojas) {
                listaLojas.textContent = "Não foi possível carregar as lojas.";
            }

            if (tabela) {

                const linha = document.createElement("tr");

                const celula = document.createElement("td");

                celula.colSpan = 9;

                celula.textContent =
                    "Não foi possível carregar os pedidos. Verifique a conexão com o servidor.";

                linha.appendChild(celula);

                tabela.replaceChildren(linha);
            }

            if (listaAtualizacoes) {
                listaAtualizacoes.textContent =
                    "Não foi possível carregar as atualizações.";
            }
        }
    }

    /*----------------------------------------------------
    [EVENTOS]
    ----------------------------------------------------*/

    botaoBusca?.addEventListener("click", aplicarBusca);

    campoBusca?.addEventListener("keydown", evento => {

        if (evento.key === "Enter") {

            evento.preventDefault();

            aplicarBusca();
        }
    });

    campoBusca?.addEventListener("input", aplicarBusca);

    /*----------------------------------------------------
    [INICIALIZAÇÃO]
    ----------------------------------------------------*/

    carregarDashboard();

});


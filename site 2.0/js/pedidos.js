/* ==========================================================
   VESTIS EXPRESS — PEDIDOS
   Lista somente pedidos das FACTIONs vinculadas à conta.
   Exibe status, processo, produto, modelo, tecido e prazo.
   ========================================================== */
"use strict";

(() => {
    const api = window.VestisPedidosAPI;
    const tabela = document.getElementById("lista-pedidos");
    const campoBusca = document.getElementById("buscar-pedido");
    const botaoBuscar = document.getElementById("btn-buscar-pedido");
    const filtroStatus = document.getElementById("filtro-status");
    const mensagemVazia = document.getElementById("mensagem-sem-resultados");
    if (!api || !tabela) return;

    let contexto = null;
    let pedidos = [];
    const parametros = new URLSearchParams(window.location.search);
    const factionIdSolicitada = parametros.get("factionId");

    function criarCelula(texto) {
        const celula = document.createElement("td");
        celula.textContent = texto ?? "—";
        return celula;
    }

    function criarLinha(pedido) {
        const linha = document.createElement("tr");
        const status = api.obterStatus(pedido);
        const produto = [pedido.nome, pedido.modelo].filter(Boolean).join(" / ") || "Não informado";

        linha.append(
            criarCelula(`#${pedido.pedido_id ?? pedido.id ?? "—"}`),
            criarCelula(api.responsavelDoPedido(pedido, contexto.conta)),
            criarCelula(pedido.cliente || "Não informado"),
            criarCelula(produto),
            criarCelula(pedido.tecido || "Não informado"),
            criarCelula(api.formatarData(pedido.date_born))
        );

        const celulaStatus = document.createElement("td");
        const etiqueta = document.createElement("span");
        etiqueta.className = `status ${status.chave}`;
        etiqueta.textContent = status.texto;
        celulaStatus.appendChild(etiqueta);
        linha.appendChild(celulaStatus);

        linha.append(
            criarCelula(api.rotuloProcesso(pedido.process_name)),
            criarCelula(api.formatarData(pedido.date_p_entrega))
        );

        const acao = document.createElement("td");
        const link = document.createElement("a");
        link.href = `detalhes-pedidos.html?id=${encodeURIComponent(pedido.id)}`;
        link.textContent = "Ver detalhes";
        acao.appendChild(link);
        linha.appendChild(acao);
        return linha;
    }

    function atualizarIndicadores(lista) {
        const status = lista.map(p => api.obterStatus(p).chave);
        const totais = {
            total: lista.length,
            preparacao: status.filter(chave => ["a-fazer", "em-producao"].includes(chave)).length,
            transito: status.filter(chave => chave === "em-transito").length,
            ocorrencias: status.filter(chave => chave === "com-ocorrencia").length
        };
        const elementos = {
            total: document.getElementById("indicador-total"),
            preparacao: document.getElementById("indicador-preparacao"),
            transito: document.getElementById("indicador-transito"),
            ocorrencias: document.getElementById("indicador-ocorrencias")
        };
        Object.entries(totais).forEach(([chave, valor]) => {
            if (elementos[chave]) elementos[chave].textContent = valor;
        });
    }

    function renderizar() {
        const termo = (campoBusca?.value || "").trim().toLocaleLowerCase("pt-BR");
        const statusSelecionado = filtroStatus?.value || "todos";
        const filtrados = pedidos.filter(pedido => {
            if (factionIdSolicitada && Number(pedido.id_faction) !== Number(factionIdSolicitada)) {
                return false;
            }
            const campos = [
                pedido.pedido_id, pedido.id, pedido.cliente, pedido.nome_da_loja,
                pedido.nome, pedido.pedido_texto, pedido.modelo, pedido.tecido,
                pedido.card, pedido.process_name
            ].map(valor => String(valor ?? "").toLocaleLowerCase("pt-BR"));
            const correspondeBusca = !termo || campos.some(valor => valor.includes(termo));
            const correspondeStatus = statusSelecionado === "todos" ||
                api.obterStatus(pedido).chave === statusSelecionado;
            return correspondeBusca && correspondeStatus;
        }).sort((a, b) => {
            const dataA = new Date(a.date_born || 0).getTime() || 0;
            const dataB = new Date(b.date_born || 0).getTime() || 0;
            return dataB - dataA;
        });

        tabela.replaceChildren();
        filtrados.forEach(pedido => tabela.appendChild(criarLinha(pedido)));

        if (mensagemVazia) {
            mensagemVazia.hidden = filtrados.length > 0;
            mensagemVazia.textContent = pedidos.length === 0
                ? "Nenhum pedido está vinculado às lojas desta conta."
                : (factionIdSolicitada
                    ? "Esta loja ainda não possui pedidos ou nenhum pedido corresponde aos filtros."
                    : "Nenhum pedido encontrado com os filtros informados.");
        }
        atualizarIndicadores(pedidos);
    }

    async function iniciar() {
        try {
            contexto = await api.carregarContexto();
            pedidos = contexto.pedidos;
            renderizar();
        } catch (erro) {
            console.error("Erro ao carregar pedidos:", erro);
            tabela.replaceChildren();
            if (mensagemVazia) {
                mensagemVazia.hidden = false;
                mensagemVazia.textContent = erro.message;
            }
            api.notificar("erro", erro.message);
            atualizarIndicadores([]);
        }
    }

    campoBusca?.addEventListener("input", renderizar);
    botaoBuscar?.addEventListener("click", renderizar);
    filtroStatus?.addEventListener("change", renderizar);
    campoBusca?.addEventListener("keydown", evento => {
        if (evento.key === "Enter") {
            evento.preventDefault();
            renderizar();
        }
    });
    iniciar();
})();

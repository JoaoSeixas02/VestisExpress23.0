/* ==========================================================
   VESTIS EXPRESS — HISTÓRICO DE PEDIDOS
   Mostra apenas movimentações das FACTIONS da conta logada.
   Ocorrências por atraso são registradas na auditoria de pedidos.
   ========================================================== */
"use strict";

(() => {
    const api = window.VestisPedidosAPI;
    const formulario = document.getElementById("form-busca-historico");
    const campoBusca = document.getElementById("buscar-historico");
    const filtroTipo = document.getElementById("filtro-tipo");
    const tabela = document.getElementById("lista-historico");
    const mensagemVazia = document.getElementById("mensagem-sem-historico");

    if (!api || !tabela) return;

    const parametros = new URLSearchParams(window.location.search);
    const pedidoFiltrado = parametros.get("pedidoId");

    let contexto = null;
    let movimentacoes = [];

    function dataMillis(valor) {
        const data = new Date(valor);
        return Number.isNaN(data.getTime()) ? 0 : data.getTime();
    }

    function descrever(registro) {
        const operacao = api.normalizar(registro.operacao);
        if (operacao === "INSERT" && api.normalizar(registro.usuario_db) === "CARGA_INICIAL") {
            return { tipo: "pedido-importado", texto: "Registro inicial importado", detalhe: "Dados demonstrativos migrados para o histórico." };
        }
        if (operacao === "INSERT") return { tipo: "pedido-criado", texto: "Pedido criado", detalhe: "Cadastro realizado na aplicação." };
        if (operacao === "DELETE") return { tipo: "pedido-excluido", texto: "Pedido excluído", detalhe: "Últimos dados preservados na auditoria." };

        const novoCard = api.normalizar(registro.new_card);
        const novoProcesso = api.normalizar(registro.new_process_name);
        const statusOuEtapaMudou = registro.old_card !== registro.new_card ||
            registro.old_process_name !== registro.new_process_name;

        if (statusOuEtapaMudou && (novoCard.includes("OCORRENCIA") || novoProcesso.includes("OCORRENCIA"))) {
            return {
                tipo: "ocorrencia",
                texto: "Ocorrência registrada",
                detalhe: registro.new_ocorrencia || "O prazo de entrega venceu e o pedido não constava como entregue."
            };
        }
        if (statusOuEtapaMudou && (
            novoCard === "ENTREGUE" || novoProcesso === "ENTREGUE"
        )) {
            return { tipo: "entrega", texto: "Entrega / pedido concluído", detalhe: "Status ou etapa do pedido avançou para conclusão/entrega." };
        }

        const partes = [];
        const compararTexto = (rotulo, antigo, novo) => {
            if (String(antigo ?? "") !== String(novo ?? "")) {
                partes.push(`${rotulo}: ${antigo || "—"} → ${novo || "—"}`);
            }
        };
        compararTexto("Loja", registro.old_nome_da_loja, registro.new_nome_da_loja);
        compararTexto("Ocorrência", registro.old_ocorrencia, registro.new_ocorrencia);
        compararTexto("Cliente", registro.old_cliente, registro.new_cliente);
        compararTexto("Produto", registro.old_nome, registro.new_nome);
        compararTexto("Descrição", registro.old_pedido_texto, registro.new_pedido_texto);
        compararTexto("Modelo", registro.old_modelo, registro.new_modelo);
        compararTexto("Tecido", registro.old_tecido, registro.new_tecido);
        compararTexto("Status", registro.old_card, registro.new_card);
        compararTexto("Etapa", registro.old_process_name, registro.new_process_name);
        if (registro.old_quantidade !== registro.new_quantidade) {
            partes.push(`Quantidade: ${registro.old_quantidade ?? "—"} → ${registro.new_quantidade ?? "—"}`);
        }
        if (String(registro.old_custo ?? "") !== String(registro.new_custo ?? "")) {
            partes.push(`Valor: ${api.formatarMoeda(registro.old_custo)} → ${api.formatarMoeda(registro.new_custo)}`);
        }
        if (String(registro.old_date_p_entrega ?? "") !== String(registro.new_date_p_entrega ?? "")) {
            partes.push(`Previsão: ${api.formatarData(registro.old_date_p_entrega)} → ${api.formatarData(registro.new_date_p_entrega)}`);
        }
        if (registro.old_tempo !== registro.new_tempo) {
            partes.push(`Tempo: ${api.formatarTempo(registro.old_tempo)} → ${api.formatarTempo(registro.new_tempo)}`);
        }

        const mudouStatus = registro.old_card !== registro.new_card || registro.old_process_name !== registro.new_process_name;
        return {
            tipo: mudouStatus ? "status-atualizado" : "dados-atualizados",
            texto: mudouStatus ? "Status / processo atualizado" : "Dados do pedido atualizados",
            detalhe: partes.length ? partes.join(" | ") : "Nenhuma diferença textual disponível neste registro."
        };
    }

    function classeTipo(tipo) {
        return {
            "pedido-criado": "status-criacao",
            "pedido-importado": "status-criacao",
            "status-atualizado": "status-atualizacao",
            "dados-atualizados": "status-atualizacao",
            "entrega": "status-entrega",
            "ocorrencia": "status-ocorrencia",
            "pedido-excluido": "status-exclusao"
        }[tipo] || "status-atualizacao";
    }

    function celula(texto) {
        const td = document.createElement("td");
        td.textContent = texto || "—";
        return td;
    }

    function obterNomeLoja(registro) {
        const factionId = registro.new_id_faction ?? registro.old_id_faction;
        const loja = contexto.lojas.find(
            item => Number(item.id) === Number(factionId)
        );
        return loja?.nomeDaLoja || registro.new_nome_da_loja || registro.old_nome_da_loja || `Loja #${factionId ?? "—"}`;
    }

    function montarLinha(registro) {
        const linha = document.createElement("tr");
        const pedido = contexto.pedidos.find(
            item => Number(item.id) === Number(registro.id_registro)
        );
        const tipo = descrever(registro);
        const numeroPedido = pedido?.pedido_id ?? registro.old_pedido_id ?? registro.new_pedido_id ?? registro.id_registro;

        linha.appendChild(celula(api.formatarDataHora(registro.data_hora)));

        const tdPedido = document.createElement("td");
        const forte = document.createElement("strong");
        forte.textContent = `#${numeroPedido}`;
        tdPedido.appendChild(forte);
        linha.appendChild(tdPedido);

        linha.appendChild(celula(obterNomeLoja(registro)));

        const tdMovimentacao = document.createElement("td");
        const etiqueta = document.createElement("span");
        etiqueta.className = `historico-tipo ${classeTipo(tipo.tipo)}`;
        etiqueta.textContent = tipo.texto;
        tdMovimentacao.appendChild(etiqueta);
        if (tipo.detalhe) {
            const detalhe = document.createElement("small");
            detalhe.className = "historico-movimentacao-detalhe";
            detalhe.textContent = tipo.detalhe;
            tdMovimentacao.appendChild(detalhe);
        }
        linha.appendChild(tdMovimentacao);

        const responsavel = registro.app_usuario_id != null
            ? `Usuário #${registro.app_usuario_id}`
            : `Sistema (${registro.usuario_db || "API"})`;
        linha.appendChild(celula(responsavel));

        const tdAcao = document.createElement("td");
        if (pedido) {
            const link = document.createElement("a");
            link.href = `detalhes-pedidos.html?id=${encodeURIComponent(pedido.id)}`;
            link.className = "historico-link";
            link.textContent = "Ver detalhes";
            tdAcao.appendChild(link);
        } else if (tipo.tipo === "pedido-excluido") {
            tdAcao.textContent = "Pedido excluído";
        } else {
            tdAcao.textContent = "Detalhes indisponíveis";
        }
        linha.appendChild(tdAcao);

        return linha;
    }

    function atualizarIndicadores(listaCompleta) {
        const total = document.getElementById("indicador-movimentacoes-total");
        const recentesElemento = document.getElementById("indicador-movimentacoes-recentes");
        const ocorrencias = document.getElementById("indicador-ocorrencias");
        const quantidadeOcorrencias = listaCompleta.filter(item => descrever(item).tipo === "ocorrencia").length;

        const agora = Date.now();
        const limite = agora - 7 * 24 * 60 * 60 * 1000;
        const recentes = listaCompleta.filter(
            item => dataMillis(item.data_hora) >= limite &&
                dataMillis(item.data_hora) <= agora
        );

        if (total) total.textContent = listaCompleta.length;
        if (recentesElemento) recentesElemento.textContent = recentes.length;
        // Conta os eventos de auditoria em que o sistema marcou prazo vencido.
        if (ocorrencias) ocorrencias.textContent = quantidadeOcorrencias;
    }

    function renderizar() {
        const termo = (campoBusca?.value || "").trim().toLocaleLowerCase("pt-BR");
        const tipoSelecionado = filtroTipo?.value || "todos";

        let filtradas = movimentacoes.filter(item => {
            const pedido = contexto.pedidos.find(
                p => Number(p.id) === Number(item.id_registro)
            );

            const tipo = descrever(item);
            const loja = obterNomeLoja(item);
            const campos = [
                item.id_registro,
                pedido?.pedido_id,
                pedido?.cliente,
                pedido?.nome,
                item.old_pedido_id,
                item.new_pedido_id,
                item.old_cliente,
                item.new_cliente,
                item.old_nome,
                item.new_nome,
                item.old_pedido_texto,
                item.new_pedido_texto,
                item.old_modelo,
                item.new_modelo,
                item.old_tecido,
                item.new_tecido,
                item.old_card,
                item.new_card,
                item.old_process_name,
                item.new_process_name,
                loja
            ].map(valor => String(valor ?? "").toLocaleLowerCase("pt-BR"));

            const correspondeBusca = !termo || campos.some(valor => valor.includes(termo));
            const correspondeTipo = tipoSelecionado === "todos" ||
                tipo.tipo === tipoSelecionado;

            return correspondeBusca && correspondeTipo;
        });

        filtradas.sort((a, b) => dataMillis(b.data_hora) - dataMillis(a.data_hora));

        const totalAntesDoLimite = filtradas.length;
        filtradas = filtradas.slice(0, 30);

        tabela.replaceChildren();
        filtradas.forEach(item => tabela.appendChild(montarLinha(item)));

        if (mensagemVazia) {
            mensagemVazia.hidden = filtradas.length > 0;
            mensagemVazia.textContent = movimentacoes.length
                ? "Nenhuma movimentação encontrada com os filtros informados."
                : "Ainda não existem movimentações registradas para as lojas desta conta.";
        }

        const notaLimite = document.getElementById("nota-limite-historico");
        if (notaLimite) {
            notaLimite.textContent = totalAntesDoLimite > 30
                ? "Exibindo os 30 registros mais recentes."
                : `Exibindo ${filtradas.length} registro(s).`;
        }
    }

    async function iniciar() {
        try {
            contexto = await api.carregarContexto();

            const todos = await api.requisitar("/historicos/pedidos");
            const idsFaction = contexto.idsFaction;

            // O backend já limita o histórico às Factions autorizadas pela sessão.
            // A tela repete o filtro como uma defesa adicional de apresentação.
            movimentacoes = (Array.isArray(todos) ? todos : []).filter(registro =>
                idsFaction.has(Number(registro.old_id_faction)) ||
                idsFaction.has(Number(registro.new_id_faction))
            );

            if (pedidoFiltrado) {
                movimentacoes = movimentacoes.filter(
                    registro => String(registro.id_registro) === String(pedidoFiltrado)
                );
            }

            atualizarIndicadores(movimentacoes);
            renderizar();
        } catch (erro) {
            console.error("Erro ao carregar histórico:", erro);
            tabela.replaceChildren();
            if (mensagemVazia) {
                mensagemVazia.hidden = false;
                mensagemVazia.textContent = erro.message;
            }
            api.notificar("erro", erro.message);
            atualizarIndicadores([]);
        }
    }

    formulario?.addEventListener("submit", evento => {
        evento.preventDefault();
        renderizar();
    });
    campoBusca?.addEventListener("input", renderizar);
    filtroTipo?.addEventListener("change", renderizar);

    iniciar();
})();

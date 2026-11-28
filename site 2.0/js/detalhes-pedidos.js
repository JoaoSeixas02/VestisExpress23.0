/* ==========================================================
   VESTIS EXPRESS — DETALHES DO PEDIDO
   Consulta pedido e movimentações diretamente na API.
   ========================================================== */
"use strict";

(() => {
    const api = window.VestisPedidosAPI;
    if (!api) return;

    const parametros = new URLSearchParams(window.location.search);
    const idSolicitado = parametros.get("id");
    const codigoSolicitado = parametros.get("codigo");

    const mensagem = document.getElementById("mensagem-detalhes");
    const listaHistorico = document.getElementById("lista-historico-pedido");

    function definirTexto(id, valor, padrao = "Não informado") {
        const elemento = document.getElementById(id);
        if (elemento) elemento.textContent = valor ?? padrao;
    }

    function exibirErro(texto) {
        if (mensagem) {
            mensagem.hidden = false;
            mensagem.textContent = texto;
        } else {
            api.notificar("erro", texto);
        }
    }

    function descricaoHistorico(registro) {
        const operacao = api.normalizar(registro.operacao);
        if (operacao === "INSERT" && api.normalizar(registro.usuario_db) === "CARGA_INICIAL") {
            return "Registro inicial importado para preservar a linha do tempo deste pedido.";
        }
        if (operacao === "INSERT") return "Pedido cadastrado no sistema.";
        if (operacao === "DELETE") return "Pedido excluído do sistema. Os dados abaixo representam o último estado registrado.";

        const mudancas = [];
        const compararTexto = (rotulo, antigo, novo) => {
            if (String(antigo ?? "") !== String(novo ?? "")) {
                mudancas.push(`${rotulo} alterado de "${antigo || "—"}" para "${novo || "—"}".`);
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
            mudancas.push(`Quantidade alterada de ${registro.old_quantidade ?? "—"} para ${registro.new_quantidade ?? "—"}.`);
        }
        if (String(registro.old_custo ?? "") !== String(registro.new_custo ?? "")) {
            mudancas.push(`Valor alterado de ${api.formatarMoeda(registro.old_custo)} para ${api.formatarMoeda(registro.new_custo)}.`);
        }
        if (String(registro.old_date_p_entrega ?? "") !== String(registro.new_date_p_entrega ?? "")) {
            mudancas.push(`Previsão de entrega alterada de ${api.formatarData(registro.old_date_p_entrega)} para ${api.formatarData(registro.new_date_p_entrega)}.`);
        }
        if (registro.old_tempo !== registro.new_tempo) {
            mudancas.push(`Tempo estimado alterado de ${api.formatarTempo(registro.old_tempo)} para ${api.formatarTempo(registro.new_tempo)}.`);
        }
        return mudancas.length ? mudancas.join(" ") : "Dados do pedido atualizados.";
    }

    function renderizarHistorico(registros, mensagemVazia = null) {
        if (!listaHistorico) return;
        listaHistorico.replaceChildren();

        if (!registros.length) {
            const item = document.createElement("li");
            const texto = document.createElement("p");
            texto.textContent = mensagemVazia || "Este pedido não possui movimentações anteriores registradas. Se foi criado antes da auditoria automática, nenhuma entrada retroativa será inventada; as próximas alterações serão registradas normalmente.";
            item.appendChild(texto);
            listaHistorico.appendChild(item);
            return;
        }

        registros.slice(0, 10).forEach(registro => {
            const item = document.createElement("li");
            const data = document.createElement("p");
            const forte = document.createElement("strong");
            forte.textContent = api.formatarDataHora(registro.data_hora);
            data.appendChild(forte);

            const descricao = document.createElement("p");
            descricao.textContent = descricaoHistorico(registro);

            const ator = document.createElement("p");
            ator.textContent = registro.app_usuario_id != null
                ? `Usuário da aplicação #${registro.app_usuario_id}`
                : `Registrado por ${registro.usuario_db || "Sistema"}`;

            item.append(data, descricao, ator);
            listaHistorico.appendChild(item);
        });
    }

    async function iniciar() {
        try {
            const contexto = await api.carregarContexto();

            let pedido = null;
            if (idSolicitado) {
                pedido = contexto.pedidos.find(
                    item => Number(item.id) === Number(idSolicitado)
                );
            } else if (codigoSolicitado) {
                pedido = contexto.pedidos.find(
                    item => String(item.pedido_id) === String(codigoSolicitado)
                );
            }

            if (!pedido) {
                exibirErro(
                    "Pedido não encontrado entre as lojas vinculadas a esta conta. Ele pode ter sido excluído ou o link pode estar desatualizado."
                );
                return;
            }

            const status = api.obterStatus(pedido);
            document.title = `Pedido #${pedido.pedido_id} | Vestis Express`;

            const botaoAlterar = document.getElementById("btn-alterar-pedido");
            if (botaoAlterar) {
                try {
                    const permissao = await api.obterPermissoesLoja(Number(pedido.id_faction));
                    if (permissao?.podeEditarPedido === true) {
                        botaoAlterar.href = `editar-pedido.html?id=${encodeURIComponent(pedido.id)}`;
                        botaoAlterar.hidden = false;
                    }
                } catch (erroPermissao) {
                    console.info("Conta em modo de consulta para este pedido.", erroPermissao);
                }
            }

            definirTexto("codigo-pedido", `#${pedido.pedido_id ?? pedido.id}`);
            definirTexto("data-pedido", api.formatarData(pedido.date_born));
            definirTexto("etapa-atual", pedido.process_name || "Aguardando atualização");
            definirTexto("proxima-etapa", api.proximaEtapa(pedido.process_name));
            definirTexto("previsao-entrega", api.formatarData(pedido.date_p_entrega));
        definirTexto("tempo-pedido", api.formatarTempo(pedido.tempo));
        definirTexto("ultima-atualizacao-pedido", api.formatarDataHora(pedido.date_update));
            definirTexto("nome-cliente", pedido.cliente);
            definirTexto("loja-pedido", pedido.nome_da_loja);
            definirTexto("responsavel-pedido", api.responsavelDoPedido(pedido, contexto.conta));
            definirTexto("nome-produto", pedido.nome);
            definirTexto("descricao-pedido", pedido.pedido_texto);
            definirTexto("quantidade-pedido", pedido.quantidade);
            definirTexto("valor-pedido", api.formatarMoeda(pedido.custo));
            definirTexto("modelo-pedido", pedido.modelo || "Não informado");
            definirTexto("tecido-pedido", pedido.tecido || "Não informado");

            const etiqueta = document.getElementById("status-pedido");
            if (etiqueta) {
                etiqueta.textContent = status.texto;
                etiqueta.className = `status ${status.chave}`;
            }

            const resumo = document.getElementById("resumo-status-pedido");
            if (resumo) {
                resumo.textContent = status.chave === "com-ocorrencia"
                    ? `${pedido.ocorrencia || "Prazo de entrega ultrapassado. O sistema marcou este pedido automaticamente como ocorrência."} Etapa atual: ${api.rotuloProcesso(pedido.process_name)}.`
                    : `${status.texto}. Etapa atual da produção: ${api.rotuloProcesso(pedido.process_name)}.`;
            }

            const linkHistorico = document.getElementById("link-historico-completo");
            if (linkHistorico) {
                linkHistorico.href =
                    `historico.html?pedidoId=${encodeURIComponent(pedido.id)}`;
            }

            try {
                const historico = await api.requisitar(
                    `/historicos/pedidos?id_registro=${encodeURIComponent(pedido.id)}`
                );
                renderizarHistorico(Array.isArray(historico) ? historico : []);
            } catch (erroHistorico) {
                console.error("Erro ao carregar histórico do pedido:", erroHistorico);
                renderizarHistorico([], "O histórico não pôde ser consultado neste momento.");
                api.notificar("aviso", "Os dados do pedido foram carregados, mas o histórico não pôde ser consultado.");
            }
        } catch (erro) {
            console.error("Erro ao carregar detalhes do pedido:", erro);
            exibirErro(erro.message);
        }
    }

    iniciar();
})();

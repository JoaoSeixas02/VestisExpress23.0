/* ==========================================================
   VESTIS EXPRESS — ALTERAÇÃO E EXCLUSÃO DE PEDIDOS
   PUT /pedidos/{id} e DELETE /pedidos/{id}.
   A API valida novamente o perfil e o vínculo com a FACTION.
   ========================================================== */
"use strict";

(() => {
    const api = window.VestisPedidosAPI;
    const formulario = document.getElementById("form-editar-pedido");
    if (!api || !formulario) return;

    const parametros = new URLSearchParams(window.location.search);
    const idPedido = Number(parametros.get("id"));
    const campoFaction = document.getElementById("faction-id");
    const campoData = document.getElementById("data-pedido");
    const campoCliente = document.getElementById("nome-cliente");
    const campoResponsavel = document.getElementById("nome-responsavel");
    const campoNome = document.getElementById("nome-produto");
    const campoDescricao = document.getElementById("descricao-produtos");
    const campoQuantidade = document.getElementById("quantidade-produtos");
    const campoValor = document.getElementById("valor-pedido");
    const campoModelo = document.getElementById("modelo-produto");
    const campoTecido = document.getElementById("tecido-produto");
    const campoTempo = document.getElementById("tempo-producao");
    const campoStatus = document.getElementById("status-pedido-edicao");
    const campoProcesso = document.getElementById("processo-pedido-edicao");
    const campoPrevisao = document.getElementById("previsao-entrega");
    const botaoSalvar = document.getElementById("btn-salvar-alteracoes");
    const botaoExcluir = document.getElementById("btn-excluir-pedido");
    const modal = document.getElementById("modal-excluir-pedido");
    const confirmarExclusao = document.getElementById("confirmar-exclusao-pedido");
    const cancelarExclusao = document.getElementById("cancelar-exclusao-pedido");

    let contexto = null;
    let pedido = null;
    let permissaoAtual = null;
    let exclusaoEmAndamento = false;

    function definirValor(campo, valor) {
        if (campo) campo.value = valor == null ? "" : String(valor);
    }

    function dataParaInput(valor) {
        if (!valor) return "";
        const texto = String(valor);
        return texto.length >= 10 ? texto.slice(0, 10) : "";
    }

    function preencherSelectFaction(lojas) {
        campoFaction.replaceChildren();
        lojas.forEach(loja => {
            const opcao = document.createElement("option");
            opcao.value = String(loja.id);
            opcao.textContent = loja.nomeDaLoja || `Loja #${loja.id}`;
            campoFaction.appendChild(opcao);
        });
    }

    function garantirOpcao(select, valor) {
        const atual = String(valor ?? "");
        if (!atual) return;
        const existe = Array.from(select.options).some(opcao => opcao.value === atual);
        if (!existe) {
            const opcao = document.createElement("option");
            opcao.value = atual;
            opcao.textContent = atual;
            select.appendChild(opcao);
        }
        select.value = atual;
    }

    function aplicarPermissoesDeEdicao(permissao) {
        permissaoAtual = permissao;
        const campos = new Set(Array.isArray(permissao?.camposEditaveis)
            ? permissao.camposEditaveis
            : []);
        const edicaoCompleta = campos.has("*");
        const podeEditarCampo = nome => edicaoCompleta || campos.has(nome);

        const controles = [
            [campoFaction, "id_faction"],
            [campoCliente, "cliente"],
            [campoNome, "nome"],
            [campoDescricao, "pedido_texto"],
            [campoQuantidade, "quantidade"],
            [campoValor, "custo"],
            [campoModelo, "modelo"],
            [campoTecido, "tecido"],
            [campoTempo, "tempo"],
            [campoStatus, "card"],
            [campoProcesso, "process_name"],
            [campoPrevisao, "date_p_entrega"]
        ];

        controles.forEach(([campo, nome]) => {
            if (campo) campo.disabled = !podeEditarCampo(nome);
        });
        if (campoData) campoData.readOnly = true;
        if (campoResponsavel) campoResponsavel.readOnly = true;

        const podeEditar = permissao?.podeEditarPedido === true;
        const podeExcluir = permissao?.podeExcluirPedido === true;
        if (botaoSalvar) botaoSalvar.disabled = !podeEditar;
        if (botaoExcluir) {
            botaoExcluir.hidden = !podeExcluir;
            botaoExcluir.disabled = !podeExcluir;
        }
        if (modal && !podeExcluir) modal.hidden = true;

        const aviso = document.getElementById("aviso-permissoes-pedido");
        if (aviso) {
            const mensagens = {
                GREEN: "GREEN — acesso completo: pode criar, editar e excluir pedidos.",
                YELLOW: "YELLOW (SUPERVISOR) — pode criar pedidos e editar status, processo, descrição, cliente, modelo, tecido, quantidade, previsão de entrega, custo e tempo. Não pode excluir.",
                RED: "RED — pode alterar somente status, processo e previsão/data de entrega. Não pode criar nem excluir pedidos."
            };
            aviso.textContent = mensagens[String(permissao?.nivelAcesso || "").toUpperCase()]
                || "Seu nível de acesso define quais campos podem ser alterados neste pedido.";
            aviso.hidden = false;
        }
    }

    function preencherFormulario() {
        preencherSelectFaction(contexto.lojas);
        definirValor(campoFaction, pedido.id_faction);
        definirValor(campoData, dataParaInput(pedido.date_born));
        definirValor(campoCliente, pedido.cliente);
        definirValor(campoResponsavel, api.responsavelDoPedido(pedido, contexto.conta));
        definirValor(campoNome, pedido.nome);
        definirValor(campoDescricao, pedido.pedido_texto);
        definirValor(campoQuantidade, pedido.quantidade);
        definirValor(campoValor, pedido.custo);
        definirValor(campoModelo, pedido.modelo);
        definirValor(campoTecido, pedido.tecido);
        definirValor(campoTempo, pedido.tempo);
        definirValor(campoPrevisao, dataParaInput(pedido.date_p_entrega));
        garantirOpcao(campoStatus, pedido.card);
        garantirOpcao(campoProcesso, pedido.process_name);
        document.title = `Alterar pedido #${pedido.pedido_id} | Vestis Express`;
    }

    function abrirModal() {
        if (!modal || exclusaoEmAndamento || permissaoAtual?.podeExcluirPedido !== true) return;
        document.getElementById("texto-modal-exclusao").textContent =
            `Deseja excluir permanentemente o pedido #${pedido.pedido_id}? Esta ação não poderá ser desfeita.`;
        modal.hidden = false;
        confirmarExclusao.focus();
    }

    function fecharModal() {
        if (modal) modal.hidden = true;
        botaoExcluir?.focus();
    }

    async function iniciar() {
        try {
            api.obterConta();

            if (!Number.isInteger(idPedido) || idPedido <= 0) {
                throw new Error("Identificador do pedido inválido ou ausente.");
            }

            contexto = await api.carregarContexto();
            pedido = contexto.pedidos.find(item => Number(item.id) === idPedido);

            if (!pedido) {
                throw new Error("Pedido não encontrado entre as lojas vinculadas à sua conta.");
            }
            const permissao = await api.obterPermissoesLoja(Number(pedido.id_faction));
            if (permissao?.podeEditarPedido !== true) {
                throw new Error("Seu nível de acesso nesta loja permite apenas consultar pedidos.");
            }

            preencherFormulario();
            aplicarPermissoesDeEdicao(permissao);
        } catch (erro) {
            console.error("Erro ao carregar pedido para alteração:", erro);
            api.notificar("erro", erro.message || "Não foi possível carregar o pedido.");
            botaoSalvar.disabled = true;
            botaoExcluir.disabled = true;
        }
    }

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();
        if (!pedido || !contexto) return;

        if (!formulario.checkValidity()) {
            formulario.reportValidity();
            return;
        }

        const faction = contexto.lojas.find(loja => Number(loja.id) === Number(campoFaction.value));
        if (!faction) {
            api.notificar("aviso", "Selecione uma loja/FACTION vinculada à sua conta.");
            campoFaction.focus();
            return;
        }

        const quantidade = Number(campoQuantidade.value);
        const custo = Number(campoValor.value);
        if (!Number.isInteger(quantidade) || quantidade < 1 || !Number.isFinite(custo) || custo < 0) {
            api.notificar("aviso", "Confira a quantidade e o valor total informados.");
            return;
        }

        const descricao = campoDescricao.value.trim();
        const nome = campoNome.value.trim();
        const cliente = campoCliente.value.trim();
        const modelo = campoModelo.value.trim();
        const tecido = campoTecido.value.trim();
        const tempo = Number(campoTempo.value);
        if (!nome || nome.length > 64 || !descricao || descricao.length > 128 || !cliente || cliente.length > 32) {
            api.notificar("aviso", "Confira os limites dos campos: nome até 64, descrição até 128 e cliente até 32 caracteres.");
            return;
        }
        if (modelo.length > 32 || tecido.length > 32 || !Number.isInteger(tempo) || tempo < 0) {
            api.notificar("aviso", "Confira modelo, tecido (máximo 32 caracteres) e tempo em minutos (inteiro a partir de zero).");
            return;
        }

        const payload = {
            pedido_id: pedido.pedido_id,
            id_faction: Number(faction.id),
            id_responsavel: pedido.id_responsavel,
            code_var: pedido.code_var ?? 0,
            nome,
            nome_da_loja: faction.nomeDaLoja,
            card: campoStatus.value,
            process_name: campoProcesso.value,
            pedido_texto: descricao,
            cliente,
            modelo: modelo || null,
            tecido: tecido || null,
            quantidade,
            date_p_entrega: campoPrevisao.value ? `${campoPrevisao.value}T18:00:00` : null,
            custo,
            tempo
        };

        botaoSalvar.disabled = true;
        if (botaoExcluir) botaoExcluir.disabled = true;
        const textoOriginal = botaoSalvar.textContent;
        botaoSalvar.textContent = "Salvando alterações...";

        try {
            await api.requisitar(`/pedidos/${idPedido}`, {
                method: "PUT",
                body: JSON.stringify(payload)
            });
            api.notificar("sucesso", `Pedido #${pedido.pedido_id} atualizado. A alteração foi registrada no histórico.`);
            window.setTimeout(() => {
                window.location.href = `detalhes-pedidos.html?id=${encodeURIComponent(idPedido)}`;
            }, 650);
        } catch (erro) {
            console.error("Erro ao atualizar pedido:", erro);
            api.notificar("erro", erro.message || "Não foi possível atualizar o pedido.");
            botaoSalvar.disabled = permissaoAtual?.podeEditarPedido !== true;
            if (botaoExcluir) botaoExcluir.disabled = permissaoAtual?.podeExcluirPedido !== true;
            botaoSalvar.textContent = textoOriginal;
        }
    });

    // Status (card) e etapa (process_name) são independentes.
    // A regra financeira da loja exige card=FINALIZADO e process_name=Entregue.

    botaoExcluir?.addEventListener("click", abrirModal);
    cancelarExclusao?.addEventListener("click", fecharModal);
    modal?.addEventListener("click", evento => {
        if (evento.target === modal) fecharModal();
    });
    document.addEventListener("keydown", evento => {
        if (evento.key === "Escape" && modal && !modal.hidden) fecharModal();
    });

    confirmarExclusao?.addEventListener("click", async () => {
        if (!pedido || exclusaoEmAndamento || permissaoAtual?.podeExcluirPedido !== true) return;
        exclusaoEmAndamento = true;
        confirmarExclusao.disabled = true;
        cancelarExclusao.disabled = true;
        confirmarExclusao.textContent = "Excluindo...";

        try {
            await api.requisitar(`/pedidos/${idPedido}`, { method: "DELETE" });
            modal.hidden = true;
            api.notificar("sucesso", `Pedido #${pedido.pedido_id} excluído. A operação foi registrada no histórico.`);
            window.setTimeout(() => {
                window.location.href = "pedidos.html";
            }, 650);
        } catch (erro) {
            console.error("Erro ao excluir pedido:", erro);
            api.notificar("erro", erro.message || "Não foi possível excluir o pedido.");
            exclusaoEmAndamento = false;
            confirmarExclusao.disabled = false;
            cancelarExclusao.disabled = false;
            confirmarExclusao.textContent = "Excluir";
        }
    });

    iniciar();
})();

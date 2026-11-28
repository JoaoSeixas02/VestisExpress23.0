/* ==========================================================
   VESTIS EXPRESS — NOVO PEDIDO
   Integra todos os campos comerciais/operacionais de PEDIDO.
   Envia o cadastro para POST /pedidos.
   ========================================================== */
"use strict";

(() => {
    const api = window.VestisPedidosAPI;
    const formulario = document.getElementById("form-novo-pedido");
    if (!api || !formulario) return;

    const campoLoja = document.getElementById("faction-id");
    const campoData = document.getElementById("data-pedido");
    const campoCliente = document.getElementById("nome-cliente");
    const campoResponsavel = document.getElementById("nome-responsavel");
    const campoNome = document.getElementById("nome-produto");
    const campoDescricao = document.getElementById("descricao-produtos");
    const campoModelo = document.getElementById("modelo-produto");
    const campoTecido = document.getElementById("tecido-produto");
    const campoStatus = document.getElementById("status-pedido");
    const campoProcesso = document.getElementById("processo-pedido");
    const campoQuantidade = document.getElementById("quantidade-produtos");
    const campoValor = document.getElementById("valor-pedido");
    const campoTempo = document.getElementById("tempo-producao");
    const campoPrevisao = document.getElementById("previsao-entrega");
    const botaoEnviar = formulario.querySelector('button[type="submit"]');

    let contexto = null;
    let podeCriarNestePedido = false;

    async function atualizarPermissaoDaLoja() {
        const idFaction = Number(campoLoja?.value);
        if (!idFaction) {
            podeCriarNestePedido = false;
            if (botaoEnviar) botaoEnviar.disabled = true;
            return;
        }
        try {
            const permissao = await api.obterPermissoesLoja(idFaction);
            if (Number(campoLoja.value) !== idFaction) return; // ignora resposta de seleção anterior
            podeCriarNestePedido = permissao?.podeCriarPedido === true;
            if (botaoEnviar) botaoEnviar.disabled = !podeCriarNestePedido;

            const avisoPermissao = document.getElementById("aviso-permissoes-novo-pedido");
            if (avisoPermissao) {
                if (podeCriarNestePedido) {
                    avisoPermissao.hidden = true;
                    avisoPermissao.textContent = "";
                } else {
                    const nivel = String(permissao?.nivelAcesso || "").toUpperCase();
                    avisoPermissao.textContent = nivel === "RED"
                        ? "Nível RED: você pode consultar pedidos e atualizar status, processo e previsão de entrega nos pedidos existentes. O cadastro de novos pedidos não está disponível."
                        : "Seu nível de acesso nesta loja não permite cadastrar pedidos.";
                    avisoPermissao.hidden = false;
                }
            }
            if (!podeCriarNestePedido) {
                formulario.querySelectorAll("input, select, textarea").forEach(campo => {
                    // Mantém a seleção da loja disponível para quem participa de mais de uma FACTION.
                    if (campo !== campoLoja) campo.disabled = true;
                });
                api.notificar("aviso", "Seu nível de acesso nesta loja não permite cadastrar pedidos.");
            } else {
                formulario.querySelectorAll("input, select, textarea").forEach(campo => {
                    campo.disabled = false;
                });
            }
        } catch (erro) {
            podeCriarNestePedido = false;
            if (botaoEnviar) botaoEnviar.disabled = true;
            console.warn("Não foi possível validar o acesso à loja:", erro);
        }
    }

    function dataLocalISO() {
        const agora = new Date();
        const ano = agora.getFullYear();
        const mes = String(agora.getMonth() + 1).padStart(2, "0");
        const dia = String(agora.getDate()).padStart(2, "0");
        return `${ano}-${mes}-${dia}`;
    }

    function preencherLojas(lojas) {
        campoLoja.replaceChildren();
        const instrucao = document.createElement("option");
        instrucao.value = "";
        instrucao.textContent = lojas.length
            ? "Selecione a loja vinculada"
            : "Nenhuma loja vinculada à conta";
        campoLoja.appendChild(instrucao);

        lojas.forEach(loja => {
            const opcao = document.createElement("option");
            opcao.value = String(loja.id);
            opcao.textContent = loja.nomeDaLoja || `Loja #${loja.id}`;
            campoLoja.appendChild(opcao);
        });

        if (lojas.length === 1) campoLoja.value = String(lojas[0].id);
        campoLoja.disabled = lojas.length === 0;
        if (botaoEnviar) botaoEnviar.disabled = lojas.length === 0;
    }

    async function proximoNumeroPedido() {
        try {
            const [todos, historicos] = await Promise.all([
                api.requisitar("/pedidos"),
                api.requisitar("/historicos/pedidos")
            ]);
            const maiorPedido = (Array.isArray(todos) ? todos : []).reduce((maximo, pedido) => {
                const valor = Number(pedido.pedido_id);
                return Number.isFinite(valor) ? Math.max(maximo, valor) : maximo;
            }, 0);
            // O histórico guarda id_registro (ID interno) e, desde a V6,
            // old/new_pedido_id (identificador público). Preferimos o público
            // para não misturar as duas sequências quando forem diferentes.
            const maiorHistorico = (Array.isArray(historicos) ? historicos : []).reduce((maximo, registro) => {
                const idsPublicos = [Number(registro.old_pedido_id), Number(registro.new_pedido_id)]
                    .filter(valor => Number.isFinite(valor) && valor > 0);
                const valores = idsPublicos.length ? idsPublicos : [Number(registro.id_registro)];
                return Math.max(maximo, ...valores.filter(Number.isFinite));
            }, 0);
            return Math.max(maiorPedido, maiorHistorico) + 1;
        } catch (erro) {
            console.warn("Não foi possível consultar os IDs globais:", erro);
            return contexto.pedidos.reduce((maximo, pedido) => {
                return Math.max(maximo, Number(pedido.id) || 0, Number(pedido.pedido_id) || 0);
            }, 0) + 1;
        }
    }

    function limparErros() {
        if (!window.VestisValidacoes) return;
        formulario.querySelectorAll("input, select, textarea").forEach(campo => {
            if (!campo.disabled) window.VestisValidacoes.limparErro(campo);
        });
    }

    async function iniciar() {
        try {
            contexto = await api.carregarContexto();
            preencherLojas(contexto.lojas);
            campoResponsavel.value = contexto.conta.nome || "";
            campoResponsavel.title = "Responsável associado à conta autenticada.";
            campoData.value = dataLocalISO();
            campoData.max = dataLocalISO();
            campoPrevisao.min = dataLocalISO();
            campoStatus.value = "A FAZER";
            campoProcesso.value = "Corte";

            if (contexto.lojas.length === 0) {
                api.notificar("aviso", "Sua conta ainda não possui uma loja/FACTION vinculada para receber pedidos.");
            } else {
                await atualizarPermissaoDaLoja();
            }
        } catch (erro) {
            console.error("Erro ao preparar cadastro de pedido:", erro);
            api.notificar("erro", erro.message);
            if (botaoEnviar) botaoEnviar.disabled = true;
        }
    }

    campoLoja?.addEventListener("change", atualizarPermissaoDaLoja);
    campoPrevisao?.addEventListener("change", () => {
        if (campoPrevisao.value && campoPrevisao.value < dataLocalISO()) {
            campoPrevisao.value = "";
            api.notificar("aviso", "A previsão de entrega não pode estar no passado.");
        }
    });
    // Status (card) e etapa (process_name) são independentes.
    // A regra financeira da loja exige card=FINALIZADO e process_name=Entregue.

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();
        limparErros();

        if (!contexto) {
            api.notificar("erro", "Os dados da conta ainda não foram carregados.");
            return;
        }
        if (window.VestisValidacoes && !window.VestisValidacoes.validarFormulario(formulario)) return;
        if (!formulario.checkValidity()) {
            formulario.reportValidity();
            return;
        }

        const faction = contexto.lojas.find(loja => Number(loja.id) === Number(campoLoja.value));
        if (!faction) {
            api.notificar("aviso", "Selecione uma loja vinculada à sua conta.");
            campoLoja.focus();
            return;
        }

        await atualizarPermissaoDaLoja();
        if (!podeCriarNestePedido) {
            api.notificar("erro", "Seu nível de acesso nesta loja não permite cadastrar pedidos.");
            return;
        }

        const idResponsavel = Number(contexto.conta.id);
        if (!Number.isInteger(idResponsavel) || idResponsavel <= 0 || idResponsavel > 2147483647) {
            api.notificar("erro", "O identificador da conta não é compatível com id_responsavel.");
            return;
        }

        const nome = campoNome.value.trim();
        const descricao = campoDescricao.value.trim();
        const cliente = campoCliente.value.trim();
        const modelo = campoModelo.value.trim();
        const tecido = campoTecido.value.trim();
        const quantidade = Number(campoQuantidade.value);
        const custo = Number(campoValor.value);
        const tempo = Number(campoTempo.value);

        if (!nome || nome.length > 64 || !descricao || descricao.length > 128 || !cliente || cliente.length > 32) {
            api.notificar("aviso", "Confira os limites: nome até 64, descrição até 128 e cliente até 32 caracteres.");
            return;
        }
        if (modelo.length > 32 || tecido.length > 32) {
            api.notificar("aviso", "Modelo e tecido aceitam no máximo 32 caracteres cada.");
            return;
        }
        if (!Number.isInteger(quantidade) || quantidade < 1) {
            api.notificar("aviso", "A quantidade precisa ser um número inteiro maior que zero.");
            campoQuantidade.focus();
            return;
        }
        if (!Number.isFinite(custo) || custo < 0) {
            api.notificar("aviso", "Informe um valor total válido.");
            campoValor.focus();
            return;
        }
        if (!Number.isInteger(tempo) || tempo < 0) {
            api.notificar("aviso", "O tempo de produção deve ser informado em minutos inteiros, a partir de zero.");
            campoTempo.focus();
            return;
        }

        const textoOriginalBotao = botaoEnviar?.textContent;
        if (botaoEnviar) {
            botaoEnviar.disabled = true;
            botaoEnviar.textContent = "Cadastrando...";
        }

        try {
            const pedidoId = await proximoNumeroPedido();
            const payload = {
                pedido_id: pedidoId,
                id_faction: Number(faction.id),
                id_responsavel: idResponsavel,
                code_var: 0,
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

            const pedidoCriado = await api.requisitar("/pedidos", {
                method: "POST",
                body: JSON.stringify(payload)
            });

            api.notificar("sucesso", `Pedido #${pedidoCriado.pedido_id} cadastrado com sucesso.`);
            window.setTimeout(() => { window.location.href = "pedidos.html"; }, 700);
        } catch (erro) {
            console.error("Erro ao cadastrar pedido:", erro);
            api.notificar("erro", erro.message);
            if (botaoEnviar) botaoEnviar.disabled = false;
        } finally {
            if (botaoEnviar && !botaoEnviar.disabled) {
                botaoEnviar.textContent = textoOriginalBotao || "Cadastrar pedido";
            }
        }
    });

    iniciar();
})();

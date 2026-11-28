"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const api = window.VestisPedidosAPI;
    if (!api) return;

    const conta = api.obterConta();
    const tabela = document.getElementById("lista-lojas");
    const formularioBusca = document.getElementById("form-busca-lojas");
    const campoBusca = document.getElementById("buscar-loja");
    const formularioCadastro = document.getElementById("form-nova-loja");
    const mensagemVazia = document.getElementById("mensagem-sem-lojas");
    const botaoCadastro = formularioCadastro?.querySelector('button[type="submit"]');
    const secaoCadastro = document.getElementById("formulario-nova-loja");
    const linkCadastro = document.querySelector('a[href="#formulario-nova-loja"]');
    const indicadores = document.querySelectorAll(
        ".dashboard-indicadores .indicador p"
    );

    const NIVEIS_ACESSO = ["GREEN", "YELLOW", "RED"];
    const NOMES_STATUS = {
        "em-preparacao": "Em preparação",
        "em-transito": "Em trânsito",
        "entregue": "Entregue",
        "com-ocorrencia": "Com ocorrência"
    };
    if (!tabela || !formularioCadastro) return;

    let lojasDaApi = [];
    let lojasCarregadas = false;
    let avisoLimiteCadastro = null;

    // A quantidade considera lojas próprias e lojas em que a conta é funcionária.
    function quantidadeLojasVinculadas() {
        return lojasDaApi.length;
    }

    function podeCadastrarLoja() {
        return lojasCarregadas && api.podeCriarLoja(conta, quantidadeLojasVinculadas());
    }

    function atualizarPermissaoCadastro() {
        const permitido = podeCadastrarLoja();
        if (linkCadastro) linkCadastro.hidden = !permitido;
        if (formularioCadastro) formularioCadastro.hidden = !permitido;
        if (botaoCadastro) {
            botaoCadastro.disabled = !permitido;
            botaoCadastro.title = permitido ? "" : "Para cadastrar mais de uma loja, sua conta precisa ser Premium ou possuir perfil DEV/ADMIN.";
        }
        if (avisoLimiteCadastro) avisoLimiteCadastro.hidden = permitido;
    }

    if (secaoCadastro && formularioCadastro) {
        avisoLimiteCadastro = document.createElement("p");
        avisoLimiteCadastro.id = "aviso-limite-cadastro-loja";
        avisoLimiteCadastro.className = "aviso-limite-lojas";
        avisoLimiteCadastro.textContent = "Sua conta já está vinculada a uma loja. Para cadastrar outra, é necessário ter Premium ou perfil DEV/ADMIN.";
        avisoLimiteCadastro.hidden = true;
        formularioCadastro.insertAdjacentElement("beforebegin", avisoLimiteCadastro);
    }

    function texto(valor) {
        return String(valor ?? "").trim();
    }

    function normalizar(valor) {
        return texto(valor).toLocaleLowerCase("pt-BR");
    }

    function codigoDaLoja(loja) {
        const id = Number(loja.faction_id ?? loja.id);
        return `LOJ${String(Number.isFinite(id) ? id : 0).padStart(3, "0")}`;
    }

    function obterTodasAsLojas() {
        return lojasDaApi.map(loja => ({
            id: loja.id,
            factionId: loja.faction_id,
            id_account: loja.id_account,
            codigo: codigoDaLoja(loja),
            nome: loja.nome || loja.nome_da_loja,
            nomeDaLoja: loja.nome_da_loja || loja.nome,
            responsavel: loja.responsavel || "Não informado",
            email: loja.email || "Não informado",
            cnpj: loja.cnpj || "",
            telefone: loja.telefone || "",
            cidade: loja.cidade || "Não informada",
            endereco: loja.endereco || "",
            status: loja.status || "ATIVA"
        }));
    }

    function criarCelula(valor) {
        const celula = document.createElement("td");
        celula.textContent = texto(valor) || "—";
        return celula;
    }

    function criarLinha(loja) {
        const linha = document.createElement("tr");
        linha.append(
            criarCelula(loja.codigo),
            criarCelula(loja.nome),
            criarCelula(loja.responsavel),
            criarCelula(loja.email),
            criarCelula(loja.cidade)
        );

        const celulaStatus = document.createElement("td");
        const etiqueta = document.createElement("span");
        etiqueta.classList.add("status");
        const status = texto(loja.status) || "ATIVA";
        etiqueta.textContent = status === "ATIVA" ? "Ativa" : status;
        etiqueta.classList.add(normalizar(status) === "ativa" ? "entregue" : "com-ocorrencia");
        celulaStatus.appendChild(etiqueta);
        linha.appendChild(celulaStatus);

        const celulaAcao = document.createElement("td");
        const link = document.createElement("a");
        link.href = `pedidos.html?factionId=${encodeURIComponent(loja.id)}`;
        link.textContent = "Ver pedidos";
        celulaAcao.appendChild(link);

        if (usuarioPodeGerenciarEquipe(loja)) {
            const linkEquipe = document.createElement("a");
            const totalEquipe = contagemFuncionarios.get(Number(loja.id));
            linkEquipe.href = "#funcionarios-loja";
            linkEquipe.className = "acao-secundaria";
            linkEquipe.dataset.loja = String(loja.id);
            linkEquipe.textContent = totalEquipe == null ? "Funcionários" : `Funcionários (${totalEquipe})`;
            celulaAcao.appendChild(linkEquipe);
        }
        linha.appendChild(celulaAcao);
        return linha;
    }

    function atualizarIndicadores(lojas) {
        if (indicadores.length < 3) return;
        const ativas = lojas.filter(loja => normalizar(loja.status) === "ativa").length;
        const pendentes = lojas.filter(loja => normalizar(loja.status) === "pendente").length;
        indicadores[0].textContent = lojas.length;
        indicadores[1].textContent = ativas;
        indicadores[2].textContent = pendentes;
    }

    function renderizarLojas() {
        const termo = normalizar(campoBusca?.value || "");
        const todas = obterTodasAsLojas();
        const filtradas = todas.filter(loja => [
            loja.codigo, loja.nome, loja.responsavel, loja.cidade, loja.email
        ].some(campo => normalizar(campo).includes(termo)));

        tabela.replaceChildren();
        filtradas.forEach(loja => tabela.appendChild(criarLinha(loja)));
        if (mensagemVazia) {
            mensagemVazia.hidden = filtradas.length > 0;
            if (filtradas.length === 0) {
                mensagemVazia.textContent = todas.length
                    ? "Nenhuma loja encontrada com os filtros informados."
                    : "Sua conta ainda não possui lojas cadastradas.";
            }
        }
        atualizarIndicadores(todas);
        atualizarPermissaoCadastro();
        atualizarSeletoresLojas();
        if (seletorLojaFunc && !seletorLojaFunc.value && seletorLojaFunc.options.length) {
            seletorLojaFunc.selectedIndex = 0;
        }
    }

    async function carregarLojas() {
        await api.migrarLojasLegadas(conta);
        const resposta = await api.requisitar("/factions");
        lojasDaApi = Array.isArray(resposta) ? resposta : [];
        lojasCarregadas = true;
        renderizarLojas();
        await carregarFuncionarios();
    }

    function iniciar() {
        carregarLojas().catch(erro => {
            lojasCarregadas = false;
            atualizarPermissaoCadastro();
            console.error("Erro ao carregar lojas da API:", erro);
            tabela.replaceChildren();
            if (mensagemVazia) {
                mensagemVazia.hidden = false;
                mensagemVazia.textContent = erro.message || "Não foi possível carregar as lojas.";
            }
            api.notificar("erro", erro.message || "Não foi possível carregar as lojas.");
        });

        atualizarPermissaoCadastro();
    }

    formularioBusca?.addEventListener("submit", evento => {
        evento.preventDefault();
        renderizarLojas();
    });
    campoBusca?.addEventListener("input", renderizarLojas);

    formularioCadastro.addEventListener("submit", async evento => {
        evento.preventDefault();
        if (!podeCadastrarLoja()) {
            api.notificar("erro", "Para cadastrar mais de uma loja, sua conta precisa ser Premium ou possuir perfil DEV/ADMIN.");
            return;
        }
        if (!formularioCadastro.reportValidity()) return;

        const nome = texto(document.getElementById("nome-nova-loja").value);
        const responsavel = texto(document.getElementById("responsavel-loja").value);
        const email = texto(document.getElementById("email-loja").value);
        const cidade = texto(document.getElementById("cidade-loja").value);
        const cnpj = texto(document.getElementById("cnpj-loja").value);
        const telefone = texto(document.getElementById("telefone-loja").value);
        const endereco = texto(document.getElementById("endereco-loja").value);
        const todas = obterTodasAsLojas();

        if (todas.some(loja => normalizar(loja.nome) === normalizar(nome))) {
            api.notificar("aviso", "Já existe uma loja cadastrada com esse nome.");
            return;
        }
        if (todas.some(loja => normalizar(loja.email) === normalizar(email))) {
            api.notificar("aviso", "Esse e-mail já está associado a uma loja.");
            return;
        }

        const payload = {
            nome,
            responsavel,
            email,
            cnpj: cnpj || null,
            telefone: telefone || null,
            cidade,
            endereco: endereco || null,
            status: "ATIVA"
        };

        const textoOriginal = botaoCadastro?.textContent;
        if (botaoCadastro) {
            botaoCadastro.disabled = true;
            botaoCadastro.textContent = "Salvando loja...";
        }

        try {
            const criada = await api.requisitar("/factions", {
                method: "POST",
                body: JSON.stringify(payload)
            });
            await carregarLojas();
            formularioCadastro.reset();
            if (campoBusca) campoBusca.value = "";
            api.notificar("sucesso", `Loja "${criada.nome_da_loja || criada.nome}" cadastrada e vinculada à sua conta.`);
            tabela.scrollIntoView({ behavior: "smooth", block: "start" });
        } catch (erro) {
            console.error("Erro ao cadastrar loja:", erro);
            api.notificar("erro", erro.message || "Não foi possível cadastrar a loja.");
        } finally {
            atualizarPermissaoCadastro();
            if (botaoCadastro) botaoCadastro.textContent = textoOriginal || "Cadastrar loja";
        }
    });

    // ==========================================
    // FUNCIONÁRIOS DA LOJA — integração real com a API
    // ==========================================
    const listaFuncionarios = document.getElementById("lista-funcionarios");
    const seletorLojaFunc = document.getElementById("loja-funcionarios");
    const seletorLojaConvite = document.getElementById("loja-convite");
    const mensagemSemFunc = document.getElementById("mensagem-sem-funcionarios");
    const formConvite = document.getElementById("form-convidar-funcionario");
    const contagemFuncionarios = new Map();
    const formatoMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
    let funcionariosAtuais = [];

    function criarOpcao(valor, rotulo) {
        const opcao = document.createElement("option");
        opcao.value = String(valor);
        opcao.textContent = rotulo;
        return opcao;
    }

    function lojaSelecionada() {
        return obterTodasAsLojas().find(loja => Number(loja.id) === Number(seletorLojaFunc?.value));
    }

    function usuarioPodeGerenciarEquipe(loja) {
        if (!loja) return false;
        return normalizar(conta?.acc_code) === "DEV" || Number(loja.id_account) === Number(conta?.id);
    }

    function atualizarSeletoresLojas() {
        const lojas = obterTodasAsLojas();
        const lojasGerenciaveis = lojas.filter(usuarioPodeGerenciarEquipe);
        const atualFunc = seletorLojaFunc?.value;
        const atualConvite = seletorLojaConvite?.value;

        if (seletorLojaFunc) {
            seletorLojaFunc.replaceChildren();
            lojasGerenciaveis.forEach(loja => seletorLojaFunc.appendChild(
                criarOpcao(loja.id, `${loja.codigo} — ${loja.nomeDaLoja}`)
            ));
            if (lojasGerenciaveis.some(l => String(l.id) === atualFunc)) seletorLojaFunc.value = atualFunc;
        }
        if (seletorLojaConvite) {
            seletorLojaConvite.replaceChildren();
            lojasGerenciaveis.forEach(loja => seletorLojaConvite.appendChild(
                criarOpcao(loja.id, `${loja.codigo} — ${loja.nomeDaLoja}`)
            ));
            if (lojasGerenciaveis.some(l => String(l.id) === atualConvite)) seletorLojaConvite.value = atualConvite;
        }

        const linkConvite = document.querySelector('a[href="#convidar-funcionario"]');
        if (linkConvite) linkConvite.hidden = lojasGerenciaveis.length === 0;
        const linkEquipe = document.querySelector('a[href="#funcionarios-loja"]');
        if (linkEquipe) linkEquipe.hidden = lojasGerenciaveis.length === 0;
    }

    function criarCelulaFuncionario(valor) {
        const celula = document.createElement("td");
        celula.textContent = valor == null || valor === "" ? "—" : String(valor);
        return celula;
    }

    async function carregarFuncionarios() {
        if (!listaFuncionarios || !seletorLojaFunc) return;
        const loja = lojaSelecionada();
        listaFuncionarios.replaceChildren();
        funcionariosAtuais = [];
        const painelEquipe = document.getElementById("funcionarios-loja");
        const painelConvite = document.getElementById("convidar-funcionario");

        if (!loja) {
            if (mensagemSemFunc) {
                mensagemSemFunc.hidden = false;
                mensagemSemFunc.textContent = "Cadastre ou selecione uma loja para consultar a equipe.";
            }
            if (painelEquipe) painelEquipe.hidden = true;
            if (painelConvite) painelConvite.hidden = obterTodasAsLojas().filter(usuarioPodeGerenciarEquipe).length === 0;
            return;
        }

        const podeGerenciar = usuarioPodeGerenciarEquipe(loja);
        if (painelEquipe) painelEquipe.hidden = !podeGerenciar;
        if (painelConvite) painelConvite.hidden = obterTodasAsLojas().filter(usuarioPodeGerenciarEquipe).length === 0;
        if (!podeGerenciar) {
            if (mensagemSemFunc) {
                mensagemSemFunc.hidden = false;
                mensagemSemFunc.textContent = "Somente o responsável pela loja pode consultar e administrar a equipe.";
            }
            return;
        }

        try {
            const funcionarios = await api.requisitar(`/factions/${loja.id}/funcionarios`);
            funcionariosAtuais = Array.isArray(funcionarios) ? funcionarios : [];
            contagemFuncionarios.set(Number(loja.id), funcionariosAtuais.length);
            renderizarLojas();

            funcionariosAtuais.forEach(func => {
                const linha = document.createElement("tr");
                const celulaNome = document.createElement("td");
                const nome = document.createElement("strong");
                nome.textContent = func.nome || `Conta #${func.accId}`;
                const email = document.createElement("small");
                email.className = "funcionario-email";
                email.textContent = func.email || "E-mail não informado";
                celulaNome.append(nome, email);

                const celulaNivel = document.createElement("td");
                const seletorNivel = document.createElement("select");
                seletorNivel.className = "funcionario-nivel";
                seletorNivel.setAttribute("aria-label", `Nível de acesso de ${func.nome}`);
                NIVEIS_ACESSO.forEach(nivel => seletorNivel.appendChild(criarOpcao(nivel, nivel)));
                seletorNivel.value = func.nivelAcesso || "RED";
                celulaNivel.appendChild(seletorNivel);

                const campoSalario = document.createElement("input");
                campoSalario.type = "number";
                campoSalario.min = "0";
                campoSalario.step = "0.01";
                campoSalario.className = "funcionario-salario";
                campoSalario.value = Number(func.salarioBase || 0).toFixed(2);
                campoSalario.setAttribute("aria-label", `Salário base de ${func.nome}`);
                const celulaSalario = document.createElement("td");
                celulaSalario.appendChild(campoSalario);

                const acoes = document.createElement("td");
                const salvar = document.createElement("button");
                salvar.type = "button";
                salvar.className = "btn-tabela btn-tabela-primario";
                salvar.textContent = "Salvar";
                salvar.addEventListener("click", async () => {
                    const salario = Number(campoSalario.value);
                    if (!Number.isFinite(salario) || salario < 0) {
                        api.notificar("aviso", "Informe um salário-base válido.");
                        return;
                    }
                    salvar.disabled = true;
                    salvar.textContent = "Salvando...";
                    try {
                        await api.requisitar(`/factions/${loja.id}/funcionarios/${func.vinculoId}`, {
                            method: "PUT",
                            body: JSON.stringify({ nivelAcesso: seletorNivel.value, salarioBase: salario })
                        });
                        api.notificar("sucesso", `Dados de ${func.nome} atualizados.`);
                        await carregarFuncionarios();
                    } catch (erro) {
                        api.notificar("erro", erro.message || "Não foi possível atualizar o funcionário.");
                    } finally {
                        salvar.disabled = false;
                        salvar.textContent = "Salvar";
                    }
                });
                acoes.appendChild(salvar);

                linha.append(
                    celulaNome,
                    celulaNivel,
                    criarCelulaFuncionario(func.pedidosSobResponsabilidade ?? 0),
                    celulaSalario,
                    criarCelulaFuncionario(formatoMoeda.format(Number(func.pedidosConcluidosValor || 0))),
                    criarCelulaFuncionario(formatoMoeda.format(Number(func.totalAPagar || 0))),
                    acoes
                );
                listaFuncionarios.appendChild(linha);
            });

            if (mensagemSemFunc) {
                mensagemSemFunc.hidden = funcionariosAtuais.length > 0;
                mensagemSemFunc.textContent = "Nenhum funcionário vinculado a esta loja.";
            }
        } catch (erro) {
            console.error("Erro ao carregar funcionários da loja:", erro);
            if (mensagemSemFunc) {
                mensagemSemFunc.hidden = false;
                mensagemSemFunc.textContent = erro.message || "Não foi possível carregar os funcionários.";
            }
            api.notificar("erro", erro.message || "Não foi possível carregar os funcionários.");
        }
    }

    seletorLojaFunc?.addEventListener("change", carregarFuncionarios);

    // Atalho Funcionários na tabela de lojas: seleciona e carrega a equipe da loja.
    tabela.addEventListener("click", evento => {
        const link = evento.target.closest("a[data-loja]");
        if (!link || !seletorLojaFunc) return;
        seletorLojaFunc.value = link.dataset.loja;
        carregarFuncionarios();
        document.getElementById("funcionarios-loja")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // O convite é persistido no backend e aparecerá na Dashboard da conta convidada.
    formConvite?.addEventListener("submit", async evento => {
        evento.preventDefault();
        if (!formConvite.reportValidity()) return;
        const lojaId = Number(seletorLojaConvite?.value);
        const email = texto(document.getElementById("email-convite")?.value);
        const nivelAcesso = document.getElementById("acesso-convite")?.value;
        const salarioBase = Number(document.getElementById("salario-convite")?.value || 0);
        if (!lojaId || !NIVEIS_ACESSO.includes(nivelAcesso) || !Number.isFinite(salarioBase) || salarioBase < 0) {
            api.notificar("aviso", "Confira a loja, o nível de acesso e o salário-base.");
            return;
        }
        const botao = formConvite.querySelector('button[type="submit"]');
        const textoOriginal = botao?.textContent;
        if (botao) { botao.disabled = true; botao.textContent = "Enviando convite..."; }
        try {
            const convite = await api.requisitar(`/factions/${lojaId}/convites`, {
                method: "POST",
                body: JSON.stringify({ email, nivelAcesso, salarioBase })
            });
            formConvite.reset();
            if (seletorLojaConvite) seletorLojaConvite.value = String(lojaId);
            api.notificar("sucesso", `Convite enviado para ${email}. O convite mais recente substitui qualquer convite pendente anterior dessa conta.`);
            console.info("Convite registrado:", convite);
        } catch (erro) {
            api.notificar("erro", erro.message || "Não foi possível enviar o convite.");
        } finally {
            if (botao) { botao.disabled = false; botao.textContent = textoOriginal || "Enviar convite"; }
        }
    });

    // Os níveis disponíveis no documento são GREEN, YELLOW e RED.
    const seletorNivelConvite = document.getElementById("acesso-convite");
    if (seletorNivelConvite) {
        seletorNivelConvite.replaceChildren(...NIVEIS_ACESSO.map(nivel => criarOpcao(nivel, nivel)));
        seletorNivelConvite.value = "GREEN";
    }

    // Inicializa os seletores com as lojas retornadas pela API.
    iniciar();
});

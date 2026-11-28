package com.brotherhood.VestisExpress.controller;

import com.brotherhood.VestisExpress.DTO.FactionPermissaoDTO;
import com.brotherhood.VestisExpress.DTO.PedidoDTO;
import com.brotherhood.VestisExpress.DTO.PedidoRequest;
import com.brotherhood.VestisExpress.Mapper.PedidoMapper;
import com.brotherhood.VestisExpress.entity.ACC;
import com.brotherhood.VestisExpress.entity.Faction;
import com.brotherhood.VestisExpress.entity.Pedido;
import com.brotherhood.VestisExpress.service.PedidoPermissaoService;
import com.brotherhood.VestisExpress.service.PedidoService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/pedidos")
public class PedidoController {

    private final PedidoService service;
    private final PedidoPermissaoService permissaoService;

    public PedidoController(PedidoService service, PedidoPermissaoService permissaoService) {
        this.service = service;
        this.permissaoService = permissaoService;
    }

    @GetMapping
    public List<PedidoDTO> listar(HttpSession sessao) {
        List<Integer> idsFaction = permissaoService.idsFactionAcessiveis(sessao);
        return service.listarPorFactions(idsFaction).stream()
                .map(PedidoMapper::paraDTO)
                .toList();
    }

    @GetMapping("/{id}")
    public PedidoDTO buscarPorId(@PathVariable Integer id, HttpSession sessao) {
        Pedido pedido = service.buscarPorId(id);
        permissaoService.exigirAcessoLoja(sessao, pedido.getIdFaction());
        return PedidoMapper.paraDTO(pedido);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoDTO criar(@Valid @RequestBody PedidoRequest request, HttpSession sessao) {
        ACC operador = permissaoService.exigirPermissaoCriar(sessao, request.id_faction());
        Integer responsavelAutenticado = permissaoService.idAuditoria(operador);
        if (responsavelAutenticado == null || !responsavelAutenticado.equals(request.id_responsavel())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "O responsável do pedido deve ser a conta autenticada.");
        }
        Faction origem = permissaoService.exigirAcessoLoja(sessao, request.id_faction());
        return PedidoMapper.paraDTO(service.criar(request, origem));
    }

    @PutMapping("/{id}")
    public PedidoDTO atualizar(@PathVariable Integer id, @Valid @RequestBody PedidoRequest request,
                               HttpSession sessao) {
        Pedido existente = service.buscarPorId(id);
        FactionPermissaoDTO permissao = permissaoService.exigirPermissaoEditar(sessao, existente.getIdFaction());

        if (!Objects.equals(request.id_responsavel(), existente.getIdResponsavel())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "A edição não pode alterar o responsável original do pedido.");
        }

        boolean atualizacaoCompleta = permissao.camposEditaveis().contains("*");
        Faction destino;
        if (atualizacaoCompleta) {
            destino = permissaoService.exigirAcessoLoja(sessao, request.id_faction());
            FactionPermissaoDTO permissaoDestino =
                    permissaoService.exigirPermissaoEditar(sessao, request.id_faction());
            if (!Objects.equals(request.id_faction(), existente.getIdFaction())
                    && !permissaoDestino.camposEditaveis().contains("*")) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "A transferência do pedido exige permissão completa nas duas lojas.");
            }
        } else {
            validarCamposNaoPermitidos(request, existente, permissao.camposEditaveis());
            if (!Objects.equals(request.id_faction(), existente.getIdFaction())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Seu nível de acesso não permite transferir pedidos entre lojas.");
            }
            destino = permissaoService.exigirAcessoLoja(sessao, existente.getIdFaction());
        }

        Pedido atualizado = service.atualizar(
                id, request, permissaoService.idAuditoria(permissaoService.exigirUsuarioAutenticado(sessao)),
                destino, permissao.camposEditaveis()
        );
        return PedidoMapper.paraDTO(atualizado);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Integer id, HttpSession sessao) {
        Pedido existente = service.buscarPorId(id);
        ACC operador = permissaoService.exigirPermissaoExcluir(sessao, existente.getIdFaction());
        service.excluir(id, permissaoService.idAuditoria(operador));
    }

    /** Rejeita qualquer tentativa de alterar campos fora da matriz do vínculo. */
    private void validarCamposNaoPermitidos(PedidoRequest request, Pedido existente, List<String> permitidos) {
        validarCampo("pedido_id", request.pedido_id(), existente.getPedidoId(), permitidos);
        validarCampo("id_faction", request.id_faction(), existente.getIdFaction(), permitidos);
        validarCampo("id_responsavel", request.id_responsavel(), existente.getIdResponsavel(), permitidos);
        validarCampo("code_var", request.code_var(), existente.getCodeVar(), permitidos);
        validarCampo("nome", request.nome(), existente.getNome(), permitidos);
        validarCampo("card", request.card(), existente.getCard(), permitidos);
        validarCampo("process_name", request.process_name(), existente.getProcessName(), permitidos);
        validarCampo("pedido_texto", request.pedido_texto(), existente.getPedidoTexto(), permitidos);
        validarCampo("cliente", request.cliente(), existente.getCliente(), permitidos);
        validarCampo("modelo", request.modelo(), existente.getModelo(), permitidos);
        validarCampo("tecido", request.tecido(), existente.getTecido(), permitidos);
        validarCampo("quantidade", request.quantidade(), existente.getQuantidade(), permitidos);
        validarCampo("date_p_entrega", request.date_p_entrega(), existente.getDatePEntrega(), permitidos);
        validarCampo("custo", request.custo(), existente.getCusto(), permitidos);
        validarCampo("tempo", request.tempo(), existente.getTempo(), permitidos);

        // Ocorrência é controlada pelo serviço de prazos; nunca é editável por funcionários.
        if (request.ocorrencia() != null
                && !Objects.equals(request.ocorrencia(), existente.getOcorrencia())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Seu nível de acesso não permite alterar a ocorrência do pedido.");
        }
    }

    private void validarCampo(String nome, Object recebido, Object atual, List<String> permitidos) {
        if (!permitidos.contains(nome) && !valoresEquivalentes(recebido, atual)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Seu nível de acesso não permite alterar o campo: " + nome + ".");
        }
    }

    /**
     * Compara valores de forma adequada ao tipo.
     * BigDecimal.equals considera a escala (800 != 800.00), embora sejam o mesmo valor monetário.
     * Como o formulário envia o custo via Number/JSON, a escala pode ser removida sem que o usuário
     * tenha alterado o custo. compareTo evita esse falso positivo sem permitir mudança real de valor.
     */
    static boolean valoresEquivalentes(Object recebido, Object atual) {
        if (recebido instanceof BigDecimal valorRecebido && atual instanceof BigDecimal valorAtual) {
            return valorRecebido.compareTo(valorAtual) == 0;
        }
        return Objects.equals(recebido, atual);
    }

}

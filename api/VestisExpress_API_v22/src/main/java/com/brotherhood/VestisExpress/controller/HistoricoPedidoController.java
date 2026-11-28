package com.brotherhood.VestisExpress.controller;

import com.brotherhood.VestisExpress.DTO.HistoricoPedidoDTO;
import com.brotherhood.VestisExpress.Mapper.HistoricoPedidoMapper;
import com.brotherhood.VestisExpress.entity.HistoricoPedido;
import com.brotherhood.VestisExpress.service.HistoricoPedidoService;
import com.brotherhood.VestisExpress.service.PedidoPermissaoService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/historicos/pedidos")
public class HistoricoPedidoController {

    private final HistoricoPedidoService service;
    private final PedidoPermissaoService permissaoService;

    public HistoricoPedidoController(
            HistoricoPedidoService service,
            PedidoPermissaoService permissaoService
    ) {
        this.service = service;
        this.permissaoService = permissaoService;
    }

    /** O histórico é limitado às FACTIONs que a sessão pode consultar. */
    @GetMapping
    public List<HistoricoPedidoDTO> listar(
            @RequestParam(name = "id_registro", required = false) Integer idRegistro,
            HttpSession sessao
    ) {
        List<Integer> idsFaction = permissaoService.idsFactionAcessiveis(sessao);
        List<HistoricoPedido> registros = idRegistro == null
                ? service.listarPorFactions(idsFaction)
                : service.buscarPorPedido(idRegistro).stream()
                    .filter(h -> pertenceAAlgumaLoja(h, idsFaction))
                    .toList();

        return registros.stream().map(HistoricoPedidoMapper::paraDTO).toList();
    }

    @GetMapping("/{idHistorico}")
    public HistoricoPedidoDTO buscarPorId(
            @PathVariable("idHistorico") Integer idHistorico,
            HttpSession sessao
    ) {
        List<Integer> idsFaction = permissaoService.idsFactionAcessiveis(sessao);
        HistoricoPedido historico = service.buscarPorId(idHistorico);
        if (!pertenceAAlgumaLoja(historico, idsFaction)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Registro de histórico não encontrado para as lojas desta conta.");
        }
        return HistoricoPedidoMapper.paraDTO(historico);
    }

    private boolean pertenceAAlgumaLoja(HistoricoPedido h, List<Integer> idsFaction) {
        return (h.getOldIdFaction() != null && idsFaction.contains(h.getOldIdFaction()))
                || (h.getNewIdFaction() != null && idsFaction.contains(h.getNewIdFaction()));
    }
}

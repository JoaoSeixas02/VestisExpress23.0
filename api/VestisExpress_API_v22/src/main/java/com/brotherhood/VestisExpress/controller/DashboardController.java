package com.brotherhood.VestisExpress.controller;

import com.brotherhood.VestisExpress.DTO.DashboardDTO;
import com.brotherhood.VestisExpress.entity.ACC;
import com.brotherhood.VestisExpress.service.DashboardService;
import com.brotherhood.VestisExpress.service.PedidoPermissaoService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.Objects;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {

    private final DashboardService service;
    private final PedidoPermissaoService permissaoService;

    public DashboardController(DashboardService service, PedidoPermissaoService permissaoService) {
        this.service = service;
        this.permissaoService = permissaoService;
    }

    /** Retorna o painel apenas para a conta autenticada; DEV pode consultar outra conta. */
    @GetMapping("/{idAccount}")
    public DashboardDTO buscarPorConta(
            @PathVariable Integer idAccount,
            HttpSession sessao
    ) {
        ACC operador = permissaoService.exigirUsuarioAutenticado(sessao);

        if (!permissaoService.ehDEV(operador)) {
            final Integer idContaSessao;
            try {
                idContaSessao = Math.toIntExact(operador.getId());
            } catch (ArithmeticException ex) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "O identificador da conta não é compatível com o painel.");
            }

            if (!Objects.equals(idContaSessao, idAccount)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Você não possui acesso aos dados desta conta.");
            }
        }

        return service.buscarPorFactions(permissaoService.idsFactionAcessiveis(sessao));
    }
}

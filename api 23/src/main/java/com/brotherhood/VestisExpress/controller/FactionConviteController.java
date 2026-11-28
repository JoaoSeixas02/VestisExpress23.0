package com.brotherhood.VestisExpress.controller;

import com.brotherhood.VestisExpress.DTO.ConviteFuncionarioDTO;
import com.brotherhood.VestisExpress.DTO.ConviteFuncionarioRequest;
import com.brotherhood.VestisExpress.service.FactionConviteService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
public class FactionConviteController {
    private final FactionConviteService service;

    public FactionConviteController(FactionConviteService service) {
        this.service = service;
    }

    @PostMapping("/factions/{idFaction}/convites")
    @ResponseStatus(HttpStatus.CREATED)
    public ConviteFuncionarioDTO convidar(@PathVariable Integer idFaction,
                                           @Valid @RequestBody ConviteFuncionarioRequest request,
                                           HttpSession sessao) {
        return service.convidar(idFaction, request, sessao);
    }

    @GetMapping("/convites/me")
    public List<ConviteFuncionarioDTO> meusConvites(HttpSession sessao) {
        return service.meusConvites(sessao);
    }

    @PostMapping("/convites/{id}/aceitar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void aceitar(@PathVariable Long id, HttpSession sessao) {
        service.aceitar(id, sessao);
    }

    @PostMapping("/convites/{id}/recusar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void recusar(@PathVariable Long id, HttpSession sessao) {
        service.recusar(id, sessao);
    }
}

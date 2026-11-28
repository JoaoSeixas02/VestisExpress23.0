package com.brotherhood.VestisExpress.controller;

import com.brotherhood.VestisExpress.DTO.FuncionarioAtualizarRequest;
import com.brotherhood.VestisExpress.DTO.FuncionarioLojaDTO;
import com.brotherhood.VestisExpress.service.FactionFuncionarioService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/factions/{idFaction}/funcionarios")
public class FactionFuncionarioController {
    private final FactionFuncionarioService service;

    public FactionFuncionarioController(FactionFuncionarioService service) {
        this.service = service;
    }

    @GetMapping
    public List<FuncionarioLojaDTO> listar(@PathVariable Integer idFaction, HttpSession sessao) {
        return service.listar(idFaction, sessao);
    }

    @PutMapping("/{vinculoId}")
    public FuncionarioLojaDTO atualizar(@PathVariable Integer idFaction,
                                        @PathVariable Long vinculoId,
                                        @Valid @RequestBody FuncionarioAtualizarRequest request,
                                        HttpSession sessao) {
        return service.atualizar(idFaction, vinculoId, request, sessao);
    }
}

package com.brotherhood.VestisExpress.controller;

import com.brotherhood.VestisExpress.DTO.FactionDTO;
import com.brotherhood.VestisExpress.DTO.FactionPermissaoDTO;
import com.brotherhood.VestisExpress.DTO.FactionRequest;
import com.brotherhood.VestisExpress.DTO.LojaCadastroRequest;
import com.brotherhood.VestisExpress.Mapper.FactionMapper;
import com.brotherhood.VestisExpress.entity.ACC;
import com.brotherhood.VestisExpress.entity.Faction;
import com.brotherhood.VestisExpress.service.FactionService;
import com.brotherhood.VestisExpress.service.PedidoPermissaoService;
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

import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/factions")
public class FactionController {

    private final FactionService service;
    private final PedidoPermissaoService permissaoService;

    public FactionController(FactionService service, PedidoPermissaoService permissaoService) {
        this.service = service;
        this.permissaoService = permissaoService;
    }

    /** Lista somente lojas da conta atual; DEV pode consultar todas. */
    @GetMapping
    public List<FactionDTO> listar(HttpSession sessao) {
        List<Integer> idsAcessiveis = permissaoService.idsFactionAcessiveis(sessao);
        return service.listarPorIds(idsAcessiveis).stream().map(FactionMapper::paraDTO).toList();
    }

    @GetMapping("/{id}")
    public FactionDTO buscarPorId(@PathVariable Integer id, HttpSession sessao) {
        Faction faction = permissaoService.exigirAcessoLoja(sessao, id);
        return FactionMapper.paraDTO(faction);
    }

    @GetMapping("/{id}/permissoes")
    public FactionPermissaoDTO consultarPermissoes(@PathVariable Integer id, HttpSession sessao) {
        return permissaoService.consultarPermissoes(sessao, id);
    }

    /** Cadastro simplificado da tela Lojas; a conta nunca vem do navegador. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FactionDTO criar(@Valid @RequestBody LojaCadastroRequest request, HttpSession sessao) {
        ACC operador = permissaoService.exigirUsuarioAutenticado(sessao);
        String perfil = operador.getAcc_code() == null ? "" : operador.getAcc_code().trim().toUpperCase(java.util.Locale.ROOT);
        boolean premium = Boolean.TRUE.equals(operador.getPremium_check());
        // A regra de múltiplas lojas considera qualquer FACTION vinculada à conta:
        // tanto lojas próprias quanto lojas em que a conta atua como funcionária.
        int lojasAtuais = permissaoService.idsFactionAcessiveis(sessao).size();
        if (lojasAtuais >= 1 && !premium && !java.util.Set.of("DEV", "ADMIN").contains(perfil)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Para cadastrar mais de uma loja, sua conta precisa ser Premium ou possuir perfil DEV/ADMIN.");
        }
        Faction faction = service.criar(request, paraIdConta(operador));
        return FactionMapper.paraDTO(faction);
    }

    @PutMapping("/{id}")
    public FactionDTO atualizar(
            @PathVariable Integer id,
            @Valid @RequestBody FactionRequest request,
            HttpSession sessao
    ) {
        Faction existente = service.buscarPorId(id);
        permissaoService.exigirResponsavelDaLoja(sessao, id);
        ACC operador = permissaoService.exigirUsuarioAutenticado(sessao);

        if (!permissaoService.ehDEV(operador)
                && !Objects.equals(request.id_account(), existente.getId_account())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Somente o perfil DEV pode transferir uma FACTION para outra conta.");
        }

        return FactionMapper.paraDTO(service.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable Integer id, HttpSession sessao) {
        permissaoService.exigirResponsavelDaLoja(sessao, id);
        service.remover(id);
    }

    private Integer paraIdConta(ACC operador) {
        try {
            return Math.toIntExact(operador.getId());
        } catch (ArithmeticException ex) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "O identificador da conta excede o limite aceito pelo cadastro de lojas.");
        }
    }
}

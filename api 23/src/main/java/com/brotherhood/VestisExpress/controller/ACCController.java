
package com.brotherhood.VestisExpress.controller;

import com.brotherhood.VestisExpress.DTO.ACCCadastroRequest;
import com.brotherhood.VestisExpress.DTO.ACCAlterarSenhaRequest;
import com.brotherhood.VestisExpress.DTO.ACCPerfilResponse;
import com.brotherhood.VestisExpress.DTO.ACCPremiumRequest;
import com.brotherhood.VestisExpress.DTO.ACCPremiumResponse;
import com.brotherhood.VestisExpress.DTO.ACCTelefoneRequest;
import com.brotherhood.VestisExpress.DTO.ACCCadastroResponse;
import com.brotherhood.VestisExpress.DTO.ACCDTO;
import com.brotherhood.VestisExpress.DTO.ACCLoginRequest;
import com.brotherhood.VestisExpress.DTO.ACCLoginResponse;
import com.brotherhood.VestisExpress.DTO.ACCRequest;

import com.brotherhood.VestisExpress.Mapper.ACCMapper;
import com.brotherhood.VestisExpress.entity.ACC;
import com.brotherhood.VestisExpress.service.ACCService;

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
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.server.ResponseStatusException;
import java.util.Locale;

@RestController
@RequestMapping("/accs")
public class ACCController {

    private final ACCService service;

    public ACCController(ACCService service) {
        this.service = service;
    }

    @GetMapping("/{id}")
    public ACCDTO buscarPorId(@PathVariable Long id) {
        return ACCMapper.paraDTO(service.buscarPorId(id));
    }

    // ==================================================
    // PERFIL DA CONTA AUTENTICADA
    // ==================================================

    @GetMapping("/me")
    public ACCPerfilResponse meuPerfil(HttpServletRequest request) {
        Long idConta = obterIdDaSessao(request);
        return ACCMapper.paraPerfilResponse(service.buscarPorIdSincronizandoPremium(idConta));
    }

    @PutMapping("/me/telefone")
    public ACCPerfilResponse atualizarMeuTelefone(
            @Valid @RequestBody ACCTelefoneRequest r,
            HttpServletRequest request
    ) {
        Long idConta = obterIdDaSessao(request);
        return ACCMapper.paraPerfilResponse(
                service.atualizarTelefone(idConta, r.telefone())
        );
    }

    @PutMapping("/me/senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void alterarMinhaSenha(
            @Valid @RequestBody ACCAlterarSenhaRequest r,
            HttpServletRequest request
    ) {
        Long idConta = obterIdDaSessao(request);
        service.alterarSenha(idConta, r);
    }

    // Ativação Premium (MVP, sem cobrança real). O id vem somente da sessão.
    @PostMapping("/me/premium")
    public ACCPremiumResponse ativarMeuPremium(
            @Valid @RequestBody ACCPremiumRequest r,
            HttpServletRequest request
    ) {
        Long idConta = obterIdDaSessao(request);
        return service.ativarPremium(idConta, r.dias());
    }

    private Long obterIdDaSessao(HttpServletRequest request) {
        HttpSession sessao = request.getSession(false);
        if (sessao == null || !(sessao.getAttribute("vestisAccId") instanceof Number id)) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Sua sessão expirou. Entre novamente."
            );
        }
        return id.longValue();
    }

    // Cadastro público.
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ACCCadastroResponse criar(
            @Valid @RequestBody ACCCadastroRequest r
    ) {
        ACC acc = service.criar(r);
        return ACCMapper.paraCadastroResponse(acc);
    }

    // ==================================================
    // LOGIN DA ACC
    // ==================================================

    @PostMapping("/login")
    public ACCLoginResponse login(
            @Valid @RequestBody ACCLoginRequest r,
            HttpServletRequest request
    ) {

        // Autentica a conta e cria uma sessão mantida pelo servidor.
        ACC acc = service.autenticar(r);

        // Evita reutilizar uma sessão anterior (proteção contra session fixation).
        HttpSession sessaoAnterior = request.getSession(false);
        if (sessaoAnterior != null) {
            sessaoAnterior.invalidate();
        }

        HttpSession sessao = request.getSession(true);
        sessao.setMaxInactiveInterval(30 * 60); // 30 minutos sem atividade.
        sessao.setAttribute("vestisAccId", acc.getId());

        // O acc_code é devolvido para controlar a interface; a autorização real
        // dos endpoints PUT/DELETE é sempre conferida novamente no banco.
        return new ACCLoginResponse(
                acc.getId(),
                acc.getCodigo_id(),
                acc.getNome(),
                acc.getEmail(),
                acc.getLogin_datatime(),
                acc.getAcc_code(),
                acc.getPremium_check()
        );
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest request) {
        HttpSession sessao = request.getSession(false);
        if (sessao != null) {
            sessao.invalidate();
        }
    }

    // Atualização de ACC.
    @PutMapping("/{id}")
    public ACCDTO atualizar(
            @PathVariable Long id,
            @Valid @RequestBody ACCRequest r,
            HttpSession sessao
    ) {
        exigirDEV(sessao);
        return ACCMapper.paraDTO(service.atualizar(id, r));
    }

    // Alterações estruturais de contas e papéis são reservadas ao perfil DEV.
    // Isso impede que uma conta comum altere seu próprio acc_code por meio
    // deste endpoint e contorne as permissões de PEDIDO.
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable Long id, HttpSession sessao) {
        exigirDEV(sessao);
        service.remover(id);
    }

    private void exigirDEV(HttpSession sessao) {
        if (sessao == null || !(sessao.getAttribute("vestisAccId") instanceof Number idSessao)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Sua sessão expirou. Entre novamente.");
        }

        ACC operador = service.buscarPorId(idSessao.longValue());
        String perfil = operador.getAcc_code() == null
                ? ""
                : operador.getAcc_code().trim().toUpperCase(Locale.ROOT);

        if (!"DEV".equals(perfil)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Somente o perfil DEV pode administrar contas e alterar códigos de acesso.");
        }
    }
}


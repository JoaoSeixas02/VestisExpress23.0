
package com.brotherhood.VestisExpress.service;

import com.brotherhood.VestisExpress.DTO.ACCCadastroRequest;
import com.brotherhood.VestisExpress.DTO.ACCAlterarSenhaRequest;
import com.brotherhood.VestisExpress.DTO.ACCLoginRequest;
import com.brotherhood.VestisExpress.DTO.ACCPremiumResponse;
import com.brotherhood.VestisExpress.DTO.ACCRequest;
import com.brotherhood.VestisExpress.Mapper.ACCMapper;
import com.brotherhood.VestisExpress.entity.ACC;
import com.brotherhood.VestisExpress.exception.ACCNaoEncontradaException;
import com.brotherhood.VestisExpress.repository.ACCRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;
import java.util.Set;

@Service
public class ACCService {

    // Durações oficiais dos planos Premium (dias). Qualquer outro valor é rejeitado.
    private static final Set<Integer> DIAS_PREMIUM_PERMITIDOS = Set.of(30, 90, 180, 360);

    private final ACCRepository repository;

    // BCrypt compara a senha informada com o hash armazenado.
    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    public ACCService(ACCRepository repository) {
        this.repository = repository;
    }

    // Converte senhas legadas em texto puro para BCrypt uma única vez.
    // Senhas já criptografadas nunca são redefinidas durante a inicialização.
    @Transactional
    public int migrarSenhasLegadasParaBCrypt() {
        int quantidadeAtualizada = 0;

        for (ACC acc : repository.findAll()) {
            String senhaArmazenada = acc.getAcc_password();
            boolean jaEstaEmBCrypt = senhaArmazenada != null
                    && senhaArmazenada.matches("^\\$2[aby]\\$[0-9]{2}\\$[./A-Za-z0-9]{53}$");
            if (!jaEstaEmBCrypt) {
                acc.atualizarSenha(passwordEncoder.encode(senhaArmazenada == null ? "" : senhaArmazenada));
                quantidadeAtualizada++;
            }
        }

        return quantidadeAtualizada;
    }

    @Transactional
    public ACC criar(ACCCadastroRequest r) {

        String emailNormalizado = r.email().trim().toLowerCase();

        if (repository.existsByEmailIgnoreCase(emailNormalizado)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Este e-mail já está cadastrado."
            );
        }

        // Valores administrativos são definidos pelo servidor.
        ACC nova = new ACC(
                null,
                0L,
                r.nome().trim(),
                emailNormalizado,
                r.telefone() == null ? null : r.telefone().trim(),
                r.birth_datatime().atStartOfDay(),
                passwordEncoder.encode(r.acc_password()),
                null,
                null,
                0L,
                "GREEN",
                null,
                false,
                null,
                null,
                BigDecimal.ZERO
        );

        // Primeiro INSERT: o banco gera o id.
        repository.save(nova);

        // codigo_id recebe exatamente o id gerado.
        nova.definirCodigoId(nova.getId());

        return repository.save(nova);
    }

    // ==================================================
    // AUTENTICAÇÃO DA ACC
    // ==================================================

    @Transactional
    public ACC autenticar(ACCLoginRequest r) {

        // Normaliza o e-mail para evitar diferenças de maiúsculas.
        String emailNormalizado = r.email().trim().toLowerCase();

        // Procura a conta pelo e-mail.
        ACC acc = repository.findByEmailIgnoreCase(emailNormalizado)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "E-mail ou senha incorretos."
                ));

        // Confere a senha digitada com o hash BCrypt do banco.
        if (!passwordEncoder.matches(r.senha(), acc.getAcc_password())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "E-mail ou senha incorretos."
            );
        }

        // ==================================================
        // REGRA DE AUTORIZAÇÃO DE LOGIN
        // ==================================================

        // CONFIGURAÇÃO ATUAL:
        // Permite login de contas recém-cadastradas (acc_status = 0).
        if (!Objects.equals(acc.getAcc_status(), 0L)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Conta não autorizada para login."
            );
        }

        /*
         * ALTERAÇÃO FUTURA:
         *
         * Para permitir somente contas com acc_status = 2,
         * substitua a condição acima por:
         *
         * if (!Objects.equals(acc.getAcc_status(), 2L)) {
         *     throw new ResponseStatusException(
         *             HttpStatus.FORBIDDEN,
         *             "Conta não autorizada para login."
         *     );
         * }
         */

        // Expiração automática: premium_check = true com premium_datetime vencido vira false.
        LocalDateTime agora = LocalDateTime.now();
        if (acc.premiumExpirado(agora)) {
            acc.desativarPremium();
        }

        // Atualiza a data e o horário do último login.
        acc.registrarLogin(agora);

        // Persiste a alteração no banco.
        return repository.save(acc);
    }

    public void remover(Long id) {
        ACC acc = buscarPorId(id);
        repository.delete(acc);
    }

    public ACC atualizar(Long id, ACCRequest r) {

        ACC acc = buscarPorId(id);

        acc.atualizar(
                r.codigo_id(),
                r.acc_status(),
                r.nome(),
                r.email(),
                r.telefone(),
                r.birth_datatime(),
                r.acc_password(),
                r.acc_pin(),
                r.login_datatime(),
                r.acc_var(),
                r.acc_code(),
                r.faction_address(),
                r.premium_check(),
                r.premium_score(),
                r.premium_datetime(),
                r.salario()
        );

        return repository.save(acc);
    }

    /** Atualiza exclusivamente o telefone da conta autenticada. */
    @Transactional
    public ACC atualizarTelefone(Long id, String telefone) {
        ACC acc = buscarPorIdSincronizandoPremium(id);
        String telefoneNormalizado = telefone == null || telefone.isBlank()
                ? null
                : telefone.trim();
        acc.atualizarTelefone(telefoneNormalizado);
        return repository.save(acc);
    }

    /** Troca a senha somente após validar a senha atual com BCrypt. */
    @Transactional
    public void alterarSenha(Long id, ACCAlterarSenhaRequest r) {
        ACC acc = buscarPorId(id);

        if (!passwordEncoder.matches(r.senhaAtual(), acc.getAcc_password())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A senha atual não confere."
            );
        }

        if (passwordEncoder.matches(r.novaSenha(), acc.getAcc_password())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A nova senha deve ser diferente da senha atual."
            );
        }

        acc.atualizarSenha(passwordEncoder.encode(r.novaSenha()));
        repository.save(acc);
    }

    /**
     * Carrega a conta aplicando a expiração do Premium: se premium_check = true e
     * premium_datetime já passou, grava premium_check = false (score e data são preservados).
     */
    @Transactional
    public ACC buscarPorIdSincronizandoPremium(Long id) {
        ACC acc = buscarPorId(id);
        if (acc.premiumExpirado(LocalDateTime.now())) {
            acc.desativarPremium();
            return repository.save(acc);
        }
        return acc;
    }

    /**
     * Ativação (simulada, MVP) do Premium da conta autenticada.
     * - Aceita somente 30, 90, 180 ou 360 dias.
     * - Soma os dias ao premium_score atual (nulo = 0).
     * - Premium vigente: estende a partir da expiração atual; ausente/expirado: a partir de agora.
     * - Tudo em uma única transação, com bloqueio de escrita na linha da conta.
     */
    @Transactional
    public ACCPremiumResponse ativarPremium(Long idConta, Integer dias) {
        if (dias == null || !DIAS_PREMIUM_PERMITIDOS.contains(dias)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Plano Premium inválido. Escolha 30, 90, 180 ou 360 dias."
            );
        }

        ACC acc = repository.buscarPorIdParaAtualizacao(idConta)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Conta autenticada não encontrada. Entre novamente."
                ));

        LocalDateTime agora = LocalDateTime.now();

        // Antes de ativar, registra a expiração de um Premium vencido.
        if (acc.premiumExpirado(agora)) {
            acc.desativarPremium();
        }

        boolean vigente = Boolean.TRUE.equals(acc.getPremium_check())
                && acc.getPremium_datetime() != null
                && acc.getPremium_datetime().isAfter(agora);

        LocalDateTime base = vigente ? acc.getPremium_datetime() : agora;
        int scoreAtual = acc.getPremium_score() == null ? 0 : acc.getPremium_score();

        acc.atualizarPremium(true, scoreAtual + dias, base.plusDays(dias));
        repository.save(acc);

        return ACCMapper.paraPremiumResponse(acc, dias);
    }

    public ACC buscarPorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ACCNaoEncontradaException(id));
    }
}


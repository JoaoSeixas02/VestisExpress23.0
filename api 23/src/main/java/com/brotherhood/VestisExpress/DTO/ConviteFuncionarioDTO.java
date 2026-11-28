package com.brotherhood.VestisExpress.DTO;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ConviteFuncionarioDTO(
        Long id,
        Integer factionId,
        String nomeDaLoja,
        Long responsavelId,
        String nomeResponsavel,
        String emailResponsavel,
        String nivelAcesso,
        BigDecimal salarioBase,
        LocalDateTime criadoEm
) {}

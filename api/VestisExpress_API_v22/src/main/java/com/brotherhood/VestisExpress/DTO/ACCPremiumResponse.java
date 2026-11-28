package com.brotherhood.VestisExpress.DTO;

import java.time.LocalDateTime;

/** Resultado de uma ativação Premium. Nunca inclui senha, PIN ou campos administrativos. */
public record ACCPremiumResponse(
        Boolean premium_check,
        Integer premium_score,
        LocalDateTime premium_datetime,
        Integer dias_adicionados
) {}

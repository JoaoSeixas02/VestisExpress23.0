package com.brotherhood.VestisExpress.DTO;

import java.time.LocalDateTime;

// Dados públicos retornados após autenticação. Não inclui senha nem hash.
public record ACCLoginResponse(
        Long id,
        Long codigo_id,
        String nome,
        String email,
        LocalDateTime login_datatime,
        String acc_code,
        Boolean premium_check
) {}

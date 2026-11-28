package com.brotherhood.VestisExpress.exception;

import java.time.LocalDateTime;

public record ErroResposta(
        int status,
        String mensagem,
        LocalDateTime momento
) {
}

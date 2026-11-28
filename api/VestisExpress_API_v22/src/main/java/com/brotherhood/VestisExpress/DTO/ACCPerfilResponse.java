package com.brotherhood.VestisExpress.DTO;

import java.time.LocalDate;
import java.time.LocalDateTime;

/** Dados pessoais da conta autenticada. Nunca inclui senha ou campos administrativos. */
public record ACCPerfilResponse(
        Long id,
        String nome,
        String email,
        String telefone,
        LocalDate dataNascimento,
        Boolean premium_check,
        Integer premium_score,
        LocalDateTime premium_datetime
) {}

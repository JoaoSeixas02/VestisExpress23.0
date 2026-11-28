package com.brotherhood.VestisExpress.DTO;

import jakarta.validation.constraints.Size;

/** Único dado pessoal editável pela própria conta. */
public record ACCTelefoneRequest(
        @Size(max = 32, message = "O telefone deve ter no máximo 32 caracteres.")
        String telefone
) {}

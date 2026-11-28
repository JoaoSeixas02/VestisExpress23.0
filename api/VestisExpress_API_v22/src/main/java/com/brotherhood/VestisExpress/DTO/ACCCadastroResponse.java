package com.brotherhood.VestisExpress.DTO;

/** Resposta pública do cadastro: não expõe senha nem dados administrativos. */
public record ACCCadastroResponse(
        Long id,
        Long codigo_id,
        Long acc_status,
        String nome,
        String email,
        String acc_code
) {}

package com.brotherhood.VestisExpress.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

// Corpo de atualização administrativa de uma FACTION existente.
public record FactionRequest(
        @NotNull @Positive Integer faction_id,
        @PastOrPresent LocalDateTime acc_datetime,
        @NotBlank @Size(max = 64) String nome,
        @NotNull @PositiveOrZero Integer faction_score,
        @NotNull @Positive Integer id_account,
        @NotBlank @Size(max = 64) String nome_da_loja,
        @NotBlank @Email @Size(max = 128) String email,
        @Size(max = 64) String responsavel,
        @Size(max = 18) String cnpj,
        @Size(max = 32) String telefone,
        @Size(max = 64) String cidade,
        @Size(max = 128) String endereco,
        @Pattern(regexp = "(?i)^(ATIVA|PENDENTE|INATIVA)$") String status
) {}

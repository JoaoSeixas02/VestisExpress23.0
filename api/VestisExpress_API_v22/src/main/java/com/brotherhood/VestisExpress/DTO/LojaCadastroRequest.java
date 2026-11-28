package com.brotherhood.VestisExpress.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Dados do formulário Lojas. IDs e vínculo com a conta são definidos no servidor.
public record LojaCadastroRequest(
        @NotBlank @Size(max = 64) String nome,
        @NotBlank @Size(max = 64) String responsavel,
        @NotBlank @Email @Size(max = 128) String email,
        @Size(max = 18) String cnpj,
        @Size(max = 32) String telefone,
        @NotBlank @Size(max = 64) String cidade,
        @Size(max = 128) String endereco,
        @Pattern(regexp = "(?i)^(ATIVA|PENDENTE|INATIVA)$") String status
) {}

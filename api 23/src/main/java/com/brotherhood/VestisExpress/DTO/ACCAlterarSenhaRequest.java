package com.brotherhood.VestisExpress.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Credenciais necessárias para a troca de senha da conta autenticada. */
public record ACCAlterarSenhaRequest(
        @NotBlank(message = "Informe a senha atual.")
        String senhaAtual,

        @NotBlank(message = "Informe a nova senha.")
        @Size(min = 8, max = 32, message = "A nova senha deve ter entre 8 e 32 caracteres.")
        String novaSenha
) {}


package com.brotherhood.VestisExpress.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

// Dados recebidos do formulário de login.
public record ACCLoginRequest(

        @NotBlank(message = "Informe o e-mail.")
        @Email(message = "Informe um e-mail válido.")
        String email,

        @NotBlank(message = "Informe a senha.")
        String senha

) {}


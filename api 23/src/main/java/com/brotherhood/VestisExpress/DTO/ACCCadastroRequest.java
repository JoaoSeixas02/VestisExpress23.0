package com.brotherhood.VestisExpress.DTO;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/** Dados permitidos na criação pública de uma ACC. */
public record ACCCadastroRequest(
        @NotBlank(message = "O nome é obrigatório.")
        @Size(min = 3, max = 32, message = "O nome deve ter entre 3 e 32 caracteres.")
        String nome,

        @NotBlank(message = "O e-mail é obrigatório.")
        @Email(message = "Informe um e-mail válido.")
        @Size(max = 32, message = "O e-mail deve ter no máximo 32 caracteres.")
        String email,

        @Size(max = 32, message = "O telefone deve ter no máximo 32 caracteres.")
        String telefone,

        @NotNull(message = "A data de nascimento é obrigatória.")
        @Past(message = "A data de nascimento deve estar no passado.")
        LocalDate birth_datatime,

        @NotBlank(message = "A senha é obrigatória.")
        @Size(min = 8, max = 32, message = "A senha deve ter entre 8 e 32 caracteres.")
        String acc_password
) {
    // A validação é feita no servidor; a validação do JavaScript não é suficiente.
    @AssertTrue(message = "É necessário ter pelo menos 18 anos.")
    public boolean isMaiorDeIdade() {
        return birth_datatime != null
                && !birth_datatime.isAfter(LocalDate.now().minusYears(18));
    }
}

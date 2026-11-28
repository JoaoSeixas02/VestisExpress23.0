package com.brotherhood.VestisExpress.DTO;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ConviteFuncionarioRequest(
        @NotBlank @Email @Size(max = 128) String email,
        @NotBlank @Pattern(regexp = "(?i)^(GREEN|GRREN|YELLOW|RED)$", message = "Nível inválido. Use GREEN, YELLOW ou RED.") String nivelAcesso,
        @NotNull @DecimalMin("0.00") @Digits(integer = 10, fraction = 2) BigDecimal salarioBase
) {}

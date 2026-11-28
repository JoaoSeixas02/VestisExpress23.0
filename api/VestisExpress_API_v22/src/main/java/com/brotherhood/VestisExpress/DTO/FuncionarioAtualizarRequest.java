package com.brotherhood.VestisExpress.DTO;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.math.BigDecimal;

public record FuncionarioAtualizarRequest(
        @NotBlank @Pattern(regexp = "(?i)^(GREEN|GRREN|YELLOW|RED)$", message = "Nível inválido. Use GREEN, YELLOW ou RED.")
        String nivelAcesso,
        @NotNull @DecimalMin("0.00") @Digits(integer = 10, fraction = 2)
        BigDecimal salarioBase
) {}

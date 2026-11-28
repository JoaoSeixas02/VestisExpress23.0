package com.brotherhood.VestisExpress.DTO;

import jakarta.validation.constraints.NotNull;

/**
 * Única informação aceita do navegador na ativação Premium.
 * O id da conta vem da sessão e o preço nunca é recebido; os valores permitidos
 * (30, 90, 180 e 360) são conferidos novamente no ACCService.
 */
public record ACCPremiumRequest(
        @NotNull(message = "Informe a duração do plano Premium.")
        Integer dias
) {}

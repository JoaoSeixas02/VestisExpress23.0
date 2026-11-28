package com.brotherhood.VestisExpress.DTO;

import java.math.BigDecimal;

public record FuncionarioLojaDTO(
        Long vinculoId,
        Long accId,
        String nome,
        String email,
        String nivelAcesso,
        BigDecimal salarioBase,
        long pedidosSobResponsabilidade,
        BigDecimal pedidosConcluidosValor,
        BigDecimal totalAPagar
) {}

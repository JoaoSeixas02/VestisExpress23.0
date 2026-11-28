package com.brotherhood.VestisExpress.DTO;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Dados enviados pelo cliente para criar ou atualizar um pedido.
// date_born e date_update são controlados pela API.
public record PedidoRequest(
        @NotNull @Positive Integer pedido_id,
        @NotNull @Positive Integer id_faction,
        @NotNull @Positive Integer id_responsavel,
        @NotNull @PositiveOrZero Integer code_var,
        @NotBlank @Size(max = 64) String nome,
        @NotBlank @Size(max = 64) String nome_da_loja,
        @NotBlank @Size(max = 16)
        @Pattern(regexp = "(?i)^(NONE|A FAZER|EM PRODUÇÃO|FINALIZADO|COM OCORRÊNCIA|EM TRÂNSITO|ENTREGUE)$",
                message = "Status inválido. Use uma das opções cadastradas para pedidos.")
        String card,
        @NotBlank @Size(max = 16)
        @Pattern(regexp = "(?i)^(CORTE|COSTURA|PINTURA|ACABAMENTO|CONCLUIDO|ENTREGUE)$",
                message = "Processo inválido. Use Corte, Costura, Pintura, Acabamento, Concluido ou Entregue.")
        String process_name,
        @NotBlank @Size(max = 128) String pedido_texto,
        @Size(max = 512) String ocorrencia,
        @NotBlank @Size(max = 32) String cliente,
        @Size(max = 32) String modelo,
        @Size(max = 32) String tecido,
        @NotNull @Positive Integer quantidade,
        LocalDateTime date_p_entrega,
        @NotNull @DecimalMin("0.00") @Digits(integer = 10, fraction = 2) BigDecimal custo,
        @NotNull @PositiveOrZero Integer tempo
) {}

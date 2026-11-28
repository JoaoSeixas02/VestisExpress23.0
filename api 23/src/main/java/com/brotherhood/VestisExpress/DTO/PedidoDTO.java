package com.brotherhood.VestisExpress.DTO;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Campos que a API devolve ao consultar um pedido.
public record PedidoDTO(
        Integer id,
        Integer pedido_id,
        Integer id_faction,
        Integer id_responsavel,
        Integer code_var,
        String nome,
        String nome_da_loja,
        String card,
        String process_name,
        String pedido_texto,
        String ocorrencia,
        String cliente,
        String modelo,
        String tecido,
        Integer quantidade,
        LocalDateTime date_born,
        LocalDateTime date_update,
        LocalDateTime date_p_entrega,
        BigDecimal custo,
        Integer tempo
) {}

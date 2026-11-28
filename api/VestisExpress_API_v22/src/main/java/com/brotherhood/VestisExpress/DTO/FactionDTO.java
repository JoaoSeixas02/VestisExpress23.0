package com.brotherhood.VestisExpress.DTO;

import java.time.LocalDateTime;

// Representação consistente da FACTION enviada ao site.
public record FactionDTO(
        Integer id,
        Integer faction_id,
        LocalDateTime acc_datetime,
        String nome,
        Integer faction_score,
        Integer id_account,
        String nome_da_loja,
        String email,
        String responsavel,
        String cnpj,
        String telefone,
        String cidade,
        String endereco,
        String status
) {}

package com.brotherhood.VestisExpress.DTO;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/*----------------------------------------------------
[ContaDTO SYS]
----------------------------------------------------*/
// So o que esta no record sai na resposta
public record ACCDTO(
        Long id,
        Long codigo_id,
        Long acc_status,
        String nome,
        String email,
        //String telefone,
        //LocalDateTime birth_datatime,
        //String acc_password,
        //String acc_pin,
        LocalDateTime login_datatime,
        Long acc_var,
        String acc_code,
        String faction_address,
        Boolean premium_check,
        Integer premium_score,
        LocalDateTime premium_datetime,
        BigDecimal salario
) {}



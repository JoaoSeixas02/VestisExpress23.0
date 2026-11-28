package com.brotherhood.VestisExpress.DTO;

import java.math.BigDecimal;

/*----------------------------------------------------
[ContaDTO SYS]
----------------------------------------------------*/
// So o que esta no record sai na resposta
public record ContaDTO (
    Long id,
    String titular,
    //[NÃO VIZUALIZAR O DE BAIXO]
    BigDecimal valor

) {}
// GET /contas/1 devolvendo ContaDTO
//{'id':1,'titular':"Ana Souza",}



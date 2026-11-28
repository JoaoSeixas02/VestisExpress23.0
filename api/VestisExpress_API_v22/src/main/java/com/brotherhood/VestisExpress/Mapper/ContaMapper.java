package com.brotherhood.VestisExpress.Mapper;

import com.brotherhood.VestisExpress.DTO.ContaDTO;
import com.brotherhood.VestisExpress.DTO.ContaRequest;
import com.brotherhood.VestisExpress.entity.Conta;

/*----------------------------------------------------
[MAPPER: CONTA] Separar as variaveis delicadas
----------------------------------------------------*/
public class ContaMapper {
    public static ContaDTO paraDTO(Conta conta) {
        return new ContaDTO(
                conta.getId(),
                conta.getTitular(),
                //[NÃO VIZUALIZAR O DE BAIXO]
                conta.getValor()
        );
    }

    public static Conta paraEntity(ContaRequest r) {
        return new Conta(r.titular(), r.valor());
    }
}

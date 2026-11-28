package com.brotherhood.VestisExpress.Mapper;

import com.brotherhood.VestisExpress.DTO.ACCCadastroResponse;
import com.brotherhood.VestisExpress.DTO.ACCDTO;
import com.brotherhood.VestisExpress.DTO.ACCPerfilResponse;
import com.brotherhood.VestisExpress.DTO.ACCPremiumResponse;
import com.brotherhood.VestisExpress.entity.ACC;

public class ACCMapper {
    public static ACCPerfilResponse paraPerfilResponse(ACC acc) {
        return new ACCPerfilResponse(
                acc.getId(),
                acc.getNome(),
                acc.getEmail(),
                acc.getTelefone(),
                acc.getBirth_datatime() == null ? null : acc.getBirth_datatime().toLocalDate(),
                Boolean.TRUE.equals(acc.getPremium_check()),
                acc.getPremium_score() == null ? 0 : acc.getPremium_score(),
                acc.getPremium_datetime()
        );
    }

    public static ACCDTO paraDTO(ACC acc) {
        return new ACCDTO(
                acc.getId(), acc.getCodigo_id(), acc.getAcc_status(), acc.getNome(),
                acc.getEmail(), acc.getLogin_datatime(), acc.getAcc_var(), acc.getAcc_code(),
                acc.getFaction_address(), acc.getPremium_check(), acc.getPremium_score(),
                acc.getPremium_datetime(), acc.getSalario()
        );
    }

    // DTO específico para cadastro: evita devolver informações internas da ACC.
    public static ACCCadastroResponse paraCadastroResponse(ACC acc) {
        return new ACCCadastroResponse(
                acc.getId(), acc.getCodigo_id(), acc.getAcc_status(),
                acc.getNome(), acc.getEmail(), acc.getAcc_code()
        );
    }

    public static ACCPremiumResponse paraPremiumResponse(ACC acc, int diasAdicionados) {
        return new ACCPremiumResponse(
                Boolean.TRUE.equals(acc.getPremium_check()),
                acc.getPremium_score(),
                acc.getPremium_datetime(),
                diasAdicionados
        );
    }
}

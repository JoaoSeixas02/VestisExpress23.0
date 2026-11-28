package com.brotherhood.VestisExpress.Mapper;

import com.brotherhood.VestisExpress.DTO.FactionDTO;
import com.brotherhood.VestisExpress.DTO.FactionRequest;
import com.brotherhood.VestisExpress.entity.Faction;

public final class FactionMapper {

    private FactionMapper() {}

    public static FactionDTO paraDTO(Faction faction) {
        return new FactionDTO(
                faction.getId(),
                faction.getFaction_id(),
                faction.getAcc_datetime(),
                faction.getNome(),
                faction.getFaction_score(),
                faction.getId_account(),
                faction.getNome_da_loja(),
                faction.getEmail(),
                faction.getResponsavel(),
                faction.getCnpj(),
                faction.getTelefone(),
                faction.getCidade(),
                faction.getEndereco(),
                faction.getStatus()
        );
    }

    public static Faction paraEntity(FactionRequest r) {
        return new Faction(
                r.faction_id(),
                r.acc_datetime(),
                r.nome(),
                r.faction_score(),
                r.id_account(),
                r.nome_da_loja(),
                r.email(),
                r.responsavel(),
                r.cnpj(),
                r.telefone(),
                r.cidade(),
                r.endereco(),
                r.status()
        );
    }
}

package com.brotherhood.VestisExpress.Mapper;

import com.brotherhood.VestisExpress.DTO.HistoricoPedidoDTO;
import com.brotherhood.VestisExpress.entity.HistoricoPedido;

public final class HistoricoPedidoMapper {

    private HistoricoPedidoMapper() {}

    public static HistoricoPedidoDTO paraDTO(HistoricoPedido h) {
        return new HistoricoPedidoDTO(
                h.getIdHistorico(),
                h.getIdRegistro(),
                h.getOperacao(),
                h.getDataHora(),
                h.getUsuarioDb(),
                h.getAppUsuarioId(),
                h.getOldIdFaction(),
                h.getOldIdResponsavel(),
                h.getOldCard(),
                h.getOldProcessName(),
                h.getOldQuantidade(),
                h.getOldDatePEntrega(),
                h.getOldCusto(),
                h.getNewIdFaction(),
                h.getNewIdResponsavel(),
                h.getNewCard(),
                h.getNewProcessName(),
                h.getNewQuantidade(),
                h.getNewDatePEntrega(),
                h.getNewCusto(),
                h.getOldPedidoId(),
                h.getNewPedidoId(),
                h.getOldCodeVar(),
                h.getNewCodeVar(),
                h.getOldNomeDaLoja(),
                h.getNewNomeDaLoja(),
                h.getOldNome(),
                h.getNewNome(),
                h.getOldPedidoTexto(),
                h.getNewPedidoTexto(),
                h.getOldCliente(),
                h.getNewCliente(),
                h.getOldModelo(),
                h.getNewModelo(),
                h.getOldTecido(),
                h.getNewTecido(),
                h.getOldTempo(),
                h.getNewTempo(),
                h.getOldOcorrencia(),
                h.getNewOcorrencia()
        );
    }
}

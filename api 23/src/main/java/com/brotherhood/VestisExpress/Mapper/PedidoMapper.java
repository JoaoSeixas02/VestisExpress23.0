package com.brotherhood.VestisExpress.Mapper;

import com.brotherhood.VestisExpress.DTO.PedidoDTO;
import com.brotherhood.VestisExpress.DTO.PedidoRequest;
import com.brotherhood.VestisExpress.entity.Pedido;

public final class PedidoMapper {

    private PedidoMapper() {}

    public static PedidoDTO paraDTO(Pedido pedido) {
        return new PedidoDTO(
                pedido.getId(),
                pedido.getPedidoId(),
                pedido.getIdFaction(),
                pedido.getIdResponsavel(),
                pedido.getCodeVar(),
                pedido.getNome(),
                pedido.getNomeDaLoja(),
                pedido.getCard(),
                pedido.getProcessName(),
                pedido.getPedidoTexto(),
                pedido.getOcorrencia(),
                pedido.getCliente(),
                pedido.getModelo(),
                pedido.getTecido(),
                pedido.getQuantidade(),
                pedido.getDateBorn(),
                pedido.getDateUpdate(),
                pedido.getDatePEntrega(),
                pedido.getCusto(),
                pedido.getTempo()
        );
    }

    public static Pedido paraEntity(PedidoRequest request) {
        return new Pedido(
                request.pedido_id(),
                request.id_faction(),
                request.id_responsavel(),
                request.code_var(),
                request.nome(),
                request.nome_da_loja(),
                request.card(),
                request.process_name(),
                request.pedido_texto(),
                request.ocorrencia(),
                request.cliente(),
                request.modelo(),
                request.tecido(),
                request.quantidade(),
                null,
                null,
                request.date_p_entrega(),
                request.custo(),
                request.tempo()
        );
    }

    public static void atualizarEntity(Pedido pedido, PedidoRequest request) {
        pedido.setPedidoId(request.pedido_id());
        pedido.setIdFaction(request.id_faction());
        pedido.setIdResponsavel(request.id_responsavel());
        pedido.setCodeVar(request.code_var());
        pedido.setNome(request.nome());
        pedido.setNomeDaLoja(request.nome_da_loja());
        pedido.setCard(request.card());
        pedido.setProcessName(request.process_name());
        pedido.setPedidoTexto(request.pedido_texto());
        // null significa que o formulário não editou a ocorrência; preserva o texto atual.
        // String vazia continua permitindo que um gestor limpe explicitamente o campo.
        if (request.ocorrencia() != null) {
            pedido.setOcorrencia(request.ocorrencia());
        }
        pedido.setCliente(request.cliente());
        pedido.setModelo(request.modelo());
        pedido.setTecido(request.tecido());
        pedido.setQuantidade(request.quantidade());
        pedido.setDatePEntrega(request.date_p_entrega());
        pedido.setCusto(request.custo());
        pedido.setTempo(request.tempo());
    }

    // Cópia dos valores antes de uma atualização, utilizada na auditoria.
    public static Pedido copiar(Pedido origem) {
        Pedido copia = new Pedido(
                origem.getPedidoId(),
                origem.getIdFaction(),
                origem.getIdResponsavel(),
                origem.getCodeVar(),
                origem.getNome(),
                origem.getNomeDaLoja(),
                origem.getCard(),
                origem.getProcessName(),
                origem.getPedidoTexto(),
                origem.getOcorrencia(),
                origem.getCliente(),
                origem.getModelo(),
                origem.getTecido(),
                origem.getQuantidade(),
                origem.getDateBorn(),
                origem.getDateUpdate(),
                origem.getDatePEntrega(),
                origem.getCusto(),
                origem.getTempo()
        );
        return copia;
    }
}

package com.brotherhood.VestisExpress.service;

import com.brotherhood.VestisExpress.entity.HistoricoPedido;
import com.brotherhood.VestisExpress.entity.Pedido;
import com.brotherhood.VestisExpress.repository.HistoricoPedidoRepository;
import com.brotherhood.VestisExpress.repository.PedidoRepository;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.context.event.EventListener;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

/**
 * Atualiza automaticamente pedidos cujo prazo de entrega já passou.
 * A ocorrência é gerada uma única vez, com registro de auditoria UPDATE.
 */
@Service
public class PedidoPrazoService {

    private static final String STATUS_OCORRENCIA = "Com ocorrência";
    private static final String STATUS_ENTREGUE = "Entregue";
    private static final String PROCESSO_ENTREGUE = "Entregue";
    private static final String USUARIO_SISTEMA_PRAZO = "SISTEMA_PRAZO";

    private final PedidoRepository pedidoRepository;
    private final HistoricoPedidoRepository historicoRepository;

    public PedidoPrazoService(
            PedidoRepository pedidoRepository,
            HistoricoPedidoRepository historicoRepository
    ) {
        this.pedidoRepository = pedidoRepository;
        this.historicoRepository = historicoRepository;
    }

    /** Executa uma verificação logo após a aplicação terminar de iniciar. */
    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void verificarAtrasosNaInicializacao(ApplicationReadyEvent evento) {
        marcarPedidosAtrasados();
    }

    /** Reavalia os prazos a cada minuto enquanto a API estiver em execução. */
    @Scheduled(
            initialDelayString = "${vestis.pedidos.verificacao-atraso-inicial-ms:60000}",
            fixedDelayString = "${vestis.pedidos.verificacao-atraso-ms:60000}"
    )
    @Transactional
    public void verificarAtrasosPeriodicamente() {
        marcarPedidosAtrasados();
    }

    @Transactional
    public int marcarPedidosAtrasados() {
        LocalDate hoje = LocalDate.now();
        LocalDateTime agora = LocalDateTime.now();
        List<Pedido> pedidos = pedidoRepository.findAll();
        int atualizados = 0;

        for (Pedido pedido : pedidos) {
            if (pedido.getDatePEntrega() == null) continue;
            if (!pedido.getDatePEntrega().toLocalDate().isBefore(hoje)) continue;
            if (ehEntregue(pedido)) continue;
            if (normalizar(pedido.getCard()).equals(normalizar(STATUS_OCORRENCIA))) continue;

            Pedido anterior = copiar(pedido);
            pedido.setCard(STATUS_OCORRENCIA);
            if (pedido.getOcorrencia() == null || pedido.getOcorrencia().isBlank()) {
                pedido.setOcorrencia("Prazo de entrega vencido em "
                        + pedido.getDatePEntrega().toLocalDate() + ".");
            }
            pedido.setDateUpdate(agora);
            Pedido salvo = pedidoRepository.save(pedido);

            historicoRepository.save(new HistoricoPedido(
                    salvo.getId(),
                    "UPDATE",
                    agora,
                    USUARIO_SISTEMA_PRAZO,
                    null,
                    anterior,
                    salvo
            ));
            atualizados++;
        }

        if (atualizados > 0) {
            System.out.printf("[PRAZOS] %d pedido(s) marcado(s) com ocorrência por prazo vencido.%n", atualizados);
        }
        return atualizados;
    }

    private boolean ehEntregue(Pedido pedido) {
        return normalizar(pedido.getCard()).equals(normalizar(STATUS_ENTREGUE))
                || normalizar(pedido.getProcessName()).equals(normalizar(PROCESSO_ENTREGUE));
    }

    private String normalizar(String valor) {
        return valor == null ? "" : valor.trim().toUpperCase(Locale.ROOT);
    }

    private Pedido copiar(Pedido origem) {
        return new Pedido(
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
    }
}

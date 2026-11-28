
package com.brotherhood.VestisExpress.service;

import com.brotherhood.VestisExpress.DTO.DashboardDTO;
import com.brotherhood.VestisExpress.DTO.LojaDashboardDTO;
import com.brotherhood.VestisExpress.DTO.PedidoDTO;
import com.brotherhood.VestisExpress.Mapper.PedidoMapper;
import com.brotherhood.VestisExpress.entity.Faction;
import com.brotherhood.VestisExpress.entity.Pedido;
import com.brotherhood.VestisExpress.repository.FactionRepository;
import com.brotherhood.VestisExpress.repository.PedidoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/*----------------------------------------------------
[DASHBOARD SERVICE]
----------------------------------------------------*/

@Service
public class DashboardService {

    private final FactionRepository factionRepository;
    private final PedidoRepository pedidoRepository;

    public DashboardService(
            FactionRepository factionRepository,
            PedidoRepository pedidoRepository
    ) {
        this.factionRepository = factionRepository;
        this.pedidoRepository = pedidoRepository;
    }

    //[READ] ------------------------------------------

    @Transactional(readOnly = true)
    public DashboardDTO buscarPorConta(Integer idAccount) {
        List<Faction> factions = factionRepository.buscarPorConta(idAccount);
        return montarDashboard(factions);
    }

    @Transactional(readOnly = true)
    public DashboardDTO buscarPorFactions(List<Integer> idsFaction) {
        List<Faction> factions = idsFaction == null || idsFaction.isEmpty()
                ? List.of() : factionRepository.findAllById(idsFaction);
        return montarDashboard(factions);
    }

    private DashboardDTO montarDashboard(List<Faction> factions) {
        List<LojaDashboardDTO> lojas = factions.stream()
                .map(f -> new LojaDashboardDTO(f.getId(), f.getNome_da_loja()))
                .toList();
        List<Integer> idsFaction = factions.stream().map(Faction::getId).toList();
        List<Pedido> pedidos = idsFaction.isEmpty()
                ? List.of() : pedidoRepository.findAllByIdFactionIn(idsFaction);
        List<PedidoDTO> pedidosDTO = pedidos.stream().map(PedidoMapper::paraDTO).toList();
        int totalPedidos = pedidos.size();
        int emProducao = (int) pedidos.stream().filter(p -> ehEtapaDeProducao(p.getProcessName())).count();
        int concluidos = (int) pedidos.stream().filter(p -> processoIgual(p.getProcessName(), "Concluido")).count();
        int entregues = (int) pedidos.stream().filter(p -> processoIgual(p.getProcessName(), "Entregue")).count();
        return new DashboardDTO(lojas, pedidosDTO, totalPedidos, emProducao, concluidos, entregues);
    }

    //[HELPERS] ---------------------------------------

    private boolean ehEtapaDeProducao(String processo) {

        return processoIgual(processo, "Acabamento")
                || processoIgual(processo, "Corte")
                || processoIgual(processo, "Costura")
                || processoIgual(processo, "Pintura");
    }

    private boolean processoIgual(String atual, String esperado) {

        return atual != null
                && atual.trim().equalsIgnoreCase(esperado);
    }
}


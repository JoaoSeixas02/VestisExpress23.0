package com.brotherhood.VestisExpress.service;

import com.brotherhood.VestisExpress.entity.HistoricoPedido;
import com.brotherhood.VestisExpress.exception.HistoricoPedidoNaoEncontradoException;
import com.brotherhood.VestisExpress.repository.HistoricoPedidoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class HistoricoPedidoService {

    private final HistoricoPedidoRepository repository;

    public HistoricoPedidoService(HistoricoPedidoRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<HistoricoPedido> listar() {
        return repository.findAllByOrderByDataHoraDesc();
    }

    @Transactional(readOnly = true)
    public List<HistoricoPedido> listarPorFactions(List<Integer> idsFaction) {
        if (idsFaction == null || idsFaction.isEmpty()) return List.of();
        return repository.listarPorFactions(idsFaction);
    }

    @Transactional(readOnly = true)
    public List<HistoricoPedido> buscarPorPedido(Integer idRegistro) {
        return repository.findByIdRegistroOrderByDataHoraDesc(idRegistro);
    }

    @Transactional(readOnly = true)
    public HistoricoPedido buscarPorId(Integer idHistorico) {
        return repository.findById(idHistorico)
                .orElseThrow(() -> new HistoricoPedidoNaoEncontradoException(idHistorico));
    }
}

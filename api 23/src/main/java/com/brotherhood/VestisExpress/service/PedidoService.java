package com.brotherhood.VestisExpress.service;

import com.brotherhood.VestisExpress.DTO.PedidoRequest;
import com.brotherhood.VestisExpress.Mapper.PedidoMapper;
import com.brotherhood.VestisExpress.entity.Faction;
import com.brotherhood.VestisExpress.entity.HistoricoPedido;
import com.brotherhood.VestisExpress.entity.Pedido;
import com.brotherhood.VestisExpress.exception.PedidoNaoEncontradoException;
import com.brotherhood.VestisExpress.repository.HistoricoPedidoRepository;
import com.brotherhood.VestisExpress.repository.PedidoRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PedidoService {

    private final PedidoRepository repository;
    private final HistoricoPedidoRepository historicoRepository;
    private final String usuarioDb;

    public PedidoService(
            PedidoRepository repository,
            HistoricoPedidoRepository historicoRepository,
            @Value("${spring.datasource.username:API}") String usuarioDb
    ) {
        this.repository = repository;
        this.historicoRepository = historicoRepository;
        this.usuarioDb = usuarioDb;
    }

    @Transactional(readOnly = true)
    public List<Pedido> listar() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Pedido> listarPorFactions(List<Integer> idsFaction) {
        if (idsFaction == null || idsFaction.isEmpty()) return List.of();
        return repository.findAllByIdFactionIn(idsFaction);
    }

    @Transactional(readOnly = true)
    public Pedido buscarPorId(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new PedidoNaoEncontradoException(id));
    }

    @Transactional
    public Pedido criar(PedidoRequest request, Faction factionOrigem) {
        LocalDateTime agora = LocalDateTime.now();
        Pedido novo = PedidoMapper.paraEntity(request);
        // id_faction é a referência canônica; o nome é copiado do cadastro real da loja.
        novo.setIdFaction(factionOrigem.getId());
        novo.setNomeDaLoja(factionOrigem.getNome_da_loja());
        novo.setDateBorn(agora);
        novo.setDateUpdate(agora);

        Pedido salvo = repository.save(novo);
        historicoRepository.save(new HistoricoPedido(
                salvo.getId(), "INSERT", agora, usuarioDb, null, null, salvo
        ));
        return salvo;
    }

    @Transactional
    public Pedido atualizar(Integer id, PedidoRequest request, Integer appUsuarioId,
                            Faction factionDestino, List<String> camposEditaveis) {
        Pedido atual = buscarPorId(id);
        Pedido anterior = PedidoMapper.copiar(atual);
        LocalDateTime agora = LocalDateTime.now();
        boolean atualizacaoCompleta = camposEditaveis != null && camposEditaveis.contains("*");

        if (atualizacaoCompleta) {
            PedidoMapper.atualizarEntity(atual, request);
            atual.setIdFaction(factionDestino.getId());
            atual.setNomeDaLoja(factionDestino.getNome_da_loja());
        } else {
            aplicarCamposPermitidos(atual, request, camposEditaveis);
        }

        atual.setDateUpdate(agora);
        Pedido salvo = repository.save(atual);
        Pedido novoEstado = PedidoMapper.copiar(salvo);

        historicoRepository.save(new HistoricoPedido(
                salvo.getId(), "UPDATE", agora, usuarioDb, appUsuarioId, anterior, novoEstado
        ));
        return salvo;
    }

    /** Aplica somente os campos autorizados para YELLOW e RED, mesmo se o cliente enviar outros. */
    private void aplicarCamposPermitidos(Pedido pedido, PedidoRequest request, List<String> campos) {
        if (campos == null) return;
        if (campos.contains("card")) pedido.setCard(request.card());
        if (campos.contains("process_name")) pedido.setProcessName(request.process_name());
        if (campos.contains("pedido_texto")) pedido.setPedidoTexto(request.pedido_texto());
        if (campos.contains("cliente")) pedido.setCliente(request.cliente());
        if (campos.contains("modelo")) pedido.setModelo(request.modelo());
        if (campos.contains("tecido")) pedido.setTecido(request.tecido());
        if (campos.contains("quantidade")) pedido.setQuantidade(request.quantidade());
        if (campos.contains("date_p_entrega")) pedido.setDatePEntrega(request.date_p_entrega());
        if (campos.contains("custo")) pedido.setCusto(request.custo());
        if (campos.contains("tempo")) pedido.setTempo(request.tempo());
    }

    @Transactional
    public void excluir(Integer id, Integer appUsuarioId) {
        Pedido atual = buscarPorId(id);
        LocalDateTime agora = LocalDateTime.now();

        historicoRepository.save(new HistoricoPedido(
                atual.getId(), "DELETE", agora, usuarioDb, appUsuarioId, atual, null
        ));
        repository.delete(atual);
    }
}

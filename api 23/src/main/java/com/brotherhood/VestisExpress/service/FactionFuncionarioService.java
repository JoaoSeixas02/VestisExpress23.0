package com.brotherhood.VestisExpress.service;

import com.brotherhood.VestisExpress.DTO.FuncionarioAtualizarRequest;
import com.brotherhood.VestisExpress.DTO.FuncionarioLojaDTO;
import com.brotherhood.VestisExpress.entity.ACC;
import com.brotherhood.VestisExpress.entity.Faction;
import com.brotherhood.VestisExpress.entity.FactionFuncionario;
import com.brotherhood.VestisExpress.entity.Pedido;
import com.brotherhood.VestisExpress.repository.ACCRepository;
import com.brotherhood.VestisExpress.repository.FactionFuncionarioRepository;
import com.brotherhood.VestisExpress.repository.PedidoRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Service
public class FactionFuncionarioService {
    private final FactionFuncionarioRepository funcionarioRepository;
    private final ACCRepository accRepository;
    private final PedidoRepository pedidoRepository;
    private final PedidoPermissaoService permissaoService;

    public FactionFuncionarioService(FactionFuncionarioRepository funcionarioRepository,
                                     ACCRepository accRepository,
                                     PedidoRepository pedidoRepository,
                                     PedidoPermissaoService permissaoService) {
        this.funcionarioRepository = funcionarioRepository;
        this.accRepository = accRepository;
        this.pedidoRepository = pedidoRepository;
        this.permissaoService = permissaoService;
    }

    @Transactional(readOnly = true)
    public List<FuncionarioLojaDTO> listar(Integer idFaction, HttpSession sessao) {
        permissaoService.exigirResponsavelDaLoja(sessao, idFaction);
        return funcionarioRepository.findAllByFactionIdOrderByIdAsc(idFaction).stream()
                .map(this::paraDTO)
                .toList();
    }

    @Transactional
    public FuncionarioLojaDTO atualizar(Integer idFaction, Long vinculoId,
                                        FuncionarioAtualizarRequest request, HttpSession sessao) {
        permissaoService.exigirResponsavelDaLoja(sessao, idFaction);
        FactionFuncionario vinculo = funcionarioRepository.findById(vinculoId)
                .filter(item -> item.getFactionId().equals(idFaction))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Funcionário não encontrado nesta loja."));

        String nivel = normalizarNivel(request.nivelAcesso());
        vinculo.atualizar(nivel, request.salarioBase());
        funcionarioRepository.save(vinculo);
        return paraDTO(vinculo);
    }

    @Transactional(readOnly = true)
    public FuncionarioLojaDTO paraDTO(FactionFuncionario vinculo) {
        ACC acc = accRepository.findById(vinculo.getAccId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "A conta vinculada ao funcionário não foi encontrada."));
        final int idResponsavel;
        try {
            idResponsavel = Math.toIntExact(acc.getId());
        } catch (ArithmeticException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "O identificador desta conta não cabe no campo de responsável dos pedidos.");
        }

        List<Pedido> pedidos = pedidoRepository.findAllByIdFactionAndIdResponsavel(
                vinculo.getFactionId(), idResponsavel);
        BigDecimal valorConcluido = pedidos.stream()
                .filter(p -> "FINALIZADO".equalsIgnoreCase(texto(p.getCard()))
                        && "ENTREGUE".equalsIgnoreCase(texto(p.getProcessName())))
                .map(Pedido::getCusto)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal salario = vinculo.getSalarioBase() == null ? BigDecimal.ZERO : vinculo.getSalarioBase();

        return new FuncionarioLojaDTO(
                vinculo.getId(), acc.getId(), acc.getNome(), acc.getEmail(),
                vinculo.getNivelAcesso(), salario, pedidos.size(), valorConcluido,
                salario.add(valorConcluido)
        );
    }

    private String normalizarNivel(String valor) {
        String nivel = valor == null ? "" : valor.trim().toUpperCase(Locale.ROOT);
        // O documento recebido contém "GRREN"; a entidade ACC e os perfis existentes usam GREEN.
        if ("GRREN".equals(nivel)) nivel = "GREEN";
        if (!List.of("GREEN", "YELLOW", "RED").contains(nivel)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Nível inválido. Use GREEN, YELLOW ou RED.");
        }
        return nivel;
    }

    private String texto(String valor) { return valor == null ? "" : valor.trim(); }
}

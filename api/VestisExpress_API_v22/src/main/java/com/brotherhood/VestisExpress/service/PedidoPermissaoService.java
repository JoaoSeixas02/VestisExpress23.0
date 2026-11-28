package com.brotherhood.VestisExpress.service;

import com.brotherhood.VestisExpress.DTO.FactionPermissaoDTO;
import com.brotherhood.VestisExpress.entity.ACC;
import com.brotherhood.VestisExpress.entity.Faction;
import com.brotherhood.VestisExpress.entity.FactionFuncionario;
import com.brotherhood.VestisExpress.repository.ACCRepository;
import com.brotherhood.VestisExpress.repository.FactionFuncionarioRepository;
import com.brotherhood.VestisExpress.repository.FactionRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;

/** Autoriza operações de pedidos conforme o vínculo e o nível na FACTION. */
@Service
public class PedidoPermissaoService {

    private static final Set<String> PERFIS_GERENCIADORES = Set.of("DEV", "ADMIN", "GREEN");
    private static final List<String> TODOS_OS_CAMPOS = List.of("*");
    private static final List<String> CAMPOS_YELLOW = List.of(
            "card", "process_name", "pedido_texto", "cliente", "modelo", "tecido",
            "quantidade", "date_p_entrega", "custo", "tempo"
    );
    private static final List<String> CAMPOS_RED = List.of(
            "card", "process_name", "date_p_entrega"
    );

    private final ACCRepository accRepository;
    private final FactionRepository factionRepository;
    private final FactionFuncionarioRepository funcionarioRepository;

    public PedidoPermissaoService(ACCRepository accRepository, FactionRepository factionRepository,
                                  FactionFuncionarioRepository funcionarioRepository) {
        this.accRepository = accRepository;
        this.factionRepository = factionRepository;
        this.funcionarioRepository = funcionarioRepository;
    }

    public ACC exigirUsuarioAutenticado(HttpSession sessao) {
        if (sessao == null || !(sessao.getAttribute("vestisAccId") instanceof Number idSessao)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Sua sessão expirou. Entre novamente para continuar.");
        }

        ACC acc = accRepository.findById(idSessao.longValue())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                        "Conta autenticada não encontrada. Entre novamente."));

        // Premium vencido não pode continuar concedendo permissões (ex.: múltiplas lojas).
        if (acc.premiumExpirado(java.time.LocalDateTime.now())) {
            acc.desativarPremium();
            acc = accRepository.save(acc);
        }
        return acc;
    }

    public ACC exigirPerfilGerenciador(HttpSession sessao) {
        ACC acc = exigirUsuarioAutenticado(sessao);
        if (!PERFIS_GERENCIADORES.contains(normalizarPerfil(acc.getAcc_code()))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Seu perfil não possui permissão para gerenciar lojas ou pedidos.");
        }
        return acc;
    }

    /** Confirma que a conta é proprietária ou funcionária vinculada à FACTION. */
    public Faction exigirAcessoLoja(HttpSession sessao, Integer idFaction) {
        ACC acc = exigirUsuarioAutenticado(sessao);
        Faction faction = factionRepository.findById(idFaction)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "A loja de origem selecionada não foi encontrada."));

        if (ehDEV(acc) || ehProprietario(acc, faction)
                || funcionarioRepository.existsByFactionIdAndAccId(idFaction, acc.getId())) {
            return faction;
        }

        throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "Sua conta não está vinculada à loja selecionada.");
    }

    /** Permissão para cadastrar pedido: GREEN e YELLOW; RED é somente atualização limitada. */
    public ACC exigirPermissaoCriar(HttpSession sessao, Integer idFaction) {
        ACC acc = exigirUsuarioAutenticado(sessao);
        Faction faction = exigirAcessoLoja(sessao, idFaction);
        if (ehDEV(acc)) return acc;
        if (ehProprietario(acc, faction)) {
            if (Set.of("ADMIN", "GREEN").contains(normalizarPerfil(acc.getAcc_code()))) return acc;
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Seu perfil não possui permissão para cadastrar pedidos nesta loja.");
        }

        FactionFuncionario vinculo = funcionarioRepository
                .findByFactionIdAndAccId(idFaction, acc.getId())
                .orElse(null);
        String nivel = normalizarPerfil(vinculo == null ? null : vinculo.getNivelAcesso());
        if (Set.of("GREEN", "YELLOW").contains(nivel)) return acc;

        throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "Seu nível de acesso não permite cadastrar pedidos nesta loja.");
    }

    /** Retorna as permissões de edição; a lista de campos será aplicada também no backend. */
    public FactionPermissaoDTO exigirPermissaoEditar(HttpSession sessao, Integer idFaction) {
        FactionPermissaoDTO permissao = consultarPermissoes(sessao, idFaction);
        if (!permissao.podeEditarPedido()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Seu nível de acesso não permite editar este pedido.");
        }
        return permissao;
    }

    /** Exclusão é reservada a GREEN, ao responsável ADMIN/GREEN e ao DEV. */
    public ACC exigirPermissaoExcluir(HttpSession sessao, Integer idFaction) {
        FactionPermissaoDTO permissao = consultarPermissoes(sessao, idFaction);
        if (!permissao.podeExcluirPedido()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Seu nível de acesso não permite excluir pedidos nesta loja.");
        }
        return exigirUsuarioAutenticado(sessao);
    }

    /** Retorna as permissões efetivas para a interface; a API continua validando cada operação. */
    public FactionPermissaoDTO consultarPermissoes(HttpSession sessao, Integer idFaction) {
        ACC acc = exigirUsuarioAutenticado(sessao);
        Faction faction = factionRepository.findById(idFaction)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loja não encontrada."));

        if (ehDEV(acc)) {
            return criarPermissao("DEV", true, true, true, true, TODOS_OS_CAMPOS);
        }
        if (ehProprietario(acc, faction)) {
            String perfil = normalizarPerfil(acc.getAcc_code());
            if (Set.of("ADMIN", "GREEN").contains(perfil)) {
                return criarPermissao(perfil, true, true, true, true, TODOS_OS_CAMPOS);
            }
            return criarPermissao(perfil.isBlank() ? "RESPONSAVEL" : perfil,
                    false, false, false, true, List.of());
        }

        FactionFuncionario vinculo = funcionarioRepository.findByFactionIdAndAccId(idFaction, acc.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Sua conta não está vinculada à loja selecionada."));
        String nivel = normalizarPerfil(vinculo.getNivelAcesso());

        return switch (nivel) {
            case "GREEN" -> criarPermissao(nivel, true, true, true, false, TODOS_OS_CAMPOS);
            case "YELLOW" -> criarPermissao(nivel, true, true, false, false, CAMPOS_YELLOW);
            case "RED" -> criarPermissao(nivel, false, true, false, false, CAMPOS_RED);
            default -> criarPermissao(nivel.isBlank() ? "SEM_NIVEL" : nivel,
                    false, false, false, false, List.of());
        };
    }

    private FactionPermissaoDTO criarPermissao(String nivel, boolean criar, boolean editar,
                                                boolean excluir, boolean gerenciarEquipe,
                                                List<String> camposEditaveis) {
        boolean gerenciarPedidos = criar || editar || excluir;
        return new FactionPermissaoDTO(true, gerenciarPedidos, gerenciarEquipe, nivel,
                criar, editar, excluir, camposEditaveis);
    }

    /** A gestão da equipe é reservada ao responsável proprietário da loja ou DEV. */
    public Faction exigirResponsavelDaLoja(HttpSession sessao, Integer idFaction) {
        ACC acc = exigirUsuarioAutenticado(sessao);
        Faction faction = factionRepository.findById(idFaction)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Loja não encontrada."));
        if (!ehDEV(acc) && !ehProprietario(acc, faction)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Somente o responsável pela loja pode administrar os funcionários.");
        }
        return faction;
    }

    /** IDs das lojas próprias e das lojas em que a conta possui vínculo de funcionário. */
    public List<Integer> idsFactionAcessiveis(HttpSession sessao) {
        ACC acc = exigirUsuarioAutenticado(sessao);
        if (ehDEV(acc)) {
            return factionRepository.findAll().stream().map(Faction::getId).toList();
        }
        LinkedHashSet<Integer> ids = new LinkedHashSet<>();
        try {
            int idConta = Math.toIntExact(acc.getId());
            factionRepository.buscarPorConta(idConta).stream().map(Faction::getId).forEach(ids::add);
        } catch (ArithmeticException ex) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "O identificador da conta não é compatível com as lojas vinculadas.");
        }
        funcionarioRepository.findAllByAccId(acc.getId()).stream()
                .map(FactionFuncionario::getFactionId).forEach(ids::add);
        return List.copyOf(ids);
    }

    private boolean ehProprietario(ACC acc, Faction faction) {
        try {
            return Objects.equals(faction.getId_account(), Math.toIntExact(acc.getId()));
        } catch (ArithmeticException ex) {
            return false;
        }
    }

    public boolean ehDEV(ACC acc) {
        return "DEV".equals(normalizarPerfil(acc == null ? null : acc.getAcc_code()));
    }

    private String normalizarPerfil(String perfil) {
        return perfil == null ? "" : perfil.trim().toUpperCase(Locale.ROOT);
    }

    public Integer idAuditoria(ACC acc) {
        try {
            return Math.toIntExact(acc.getId());
        } catch (ArithmeticException ex) {
            return null;
        }
    }
}

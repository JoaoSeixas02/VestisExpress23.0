package com.brotherhood.VestisExpress.service;

import com.brotherhood.VestisExpress.DTO.ConviteFuncionarioDTO;
import com.brotherhood.VestisExpress.DTO.ConviteFuncionarioRequest;
import com.brotherhood.VestisExpress.entity.ACC;
import com.brotherhood.VestisExpress.entity.Faction;
import com.brotherhood.VestisExpress.entity.FactionConvite;
import com.brotherhood.VestisExpress.entity.FactionFuncionario;
import com.brotherhood.VestisExpress.repository.ACCRepository;
import com.brotherhood.VestisExpress.repository.FactionConviteRepository;
import com.brotherhood.VestisExpress.repository.FactionFuncionarioRepository;
import com.brotherhood.VestisExpress.repository.FactionRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Service
public class FactionConviteService {
    private final FactionConviteRepository conviteRepository;
    private final FactionFuncionarioRepository funcionarioRepository;
    private final FactionRepository factionRepository;
    private final ACCRepository accRepository;
    private final PedidoPermissaoService permissaoService;

    public FactionConviteService(FactionConviteRepository conviteRepository,
                                 FactionFuncionarioRepository funcionarioRepository,
                                 FactionRepository factionRepository,
                                 ACCRepository accRepository,
                                 PedidoPermissaoService permissaoService) {
        this.conviteRepository = conviteRepository;
        this.funcionarioRepository = funcionarioRepository;
        this.factionRepository = factionRepository;
        this.accRepository = accRepository;
        this.permissaoService = permissaoService;
    }

    @Transactional
    public ConviteFuncionarioDTO convidar(Integer idFaction, ConviteFuncionarioRequest request, HttpSession sessao) {
        Faction faction = permissaoService.exigirResponsavelDaLoja(sessao, idFaction);
        ACC convidante = permissaoService.exigirUsuarioAutenticado(sessao);
        String email = request.email().trim();
        ACC convidado = accRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Não existe uma conta cadastrada com esse e-mail."));

        if (convidante.getId().equals(convidado.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Você não pode convidar sua própria conta.");
        }
        if (faction.getId_account().longValue() == convidado.getId()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Essa conta já é responsável por esta loja.");
        }
        if (funcionarioRepository.existsByFactionIdAndAccId(idFaction, convidado.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Essa conta já faz parte da equipe desta loja.");
        }

        String nivel = normalizarNivel(request.nivelAcesso());
        List<FactionConvite> convitesPendentes = conviteRepository
                .findAllByIdConvidadoAndStatus(convidado.getId(), "PENDENTE");
        convitesPendentes.forEach(FactionConvite::substituir);
        conviteRepository.saveAll(convitesPendentes);

        FactionConvite convite = conviteRepository.save(new FactionConvite(
                idFaction, convidante.getId(), convidado.getId(), nivel, request.salarioBase()));
        return paraDTO(convite);
    }

    @Transactional(readOnly = true)
    public List<ConviteFuncionarioDTO> meusConvites(HttpSession sessao) {
        ACC usuario = permissaoService.exigirUsuarioAutenticado(sessao);
        return conviteRepository.findAllByIdConvidadoAndStatusOrderByCriadoEmDesc(usuario.getId(), "PENDENTE")
                .stream().map(this::paraDTO).toList();
    }

    @Transactional
    public void aceitar(Long idConvite, HttpSession sessao) {
        ACC usuario = permissaoService.exigirUsuarioAutenticado(sessao);
        FactionConvite convite = buscarConviteDoUsuario(idConvite, usuario.getId());
        Faction faction = factionRepository.findById(convite.getFactionId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "A loja do convite não existe mais."));

        if (faction.getId_account().longValue() == usuario.getId()
                || funcionarioRepository.existsByFactionIdAndAccId(faction.getId(), usuario.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Sua conta já está vinculada a esta loja.");
        }

        funcionarioRepository.save(new FactionFuncionario(
                faction.getId(), usuario.getId(), convite.getNivelAcesso(), convite.getSalarioBase()));
        convite.aceitar();
        conviteRepository.save(convite);
    }

    @Transactional
    public void recusar(Long idConvite, HttpSession sessao) {
        ACC usuario = permissaoService.exigirUsuarioAutenticado(sessao);
        FactionConvite convite = buscarConviteDoUsuario(idConvite, usuario.getId());
        convite.recusar();
        conviteRepository.save(convite);
    }

    private FactionConvite buscarConviteDoUsuario(Long id, Long idUsuario) {
        FactionConvite convite = conviteRepository.findByIdAndIdConvidado(id, idUsuario)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Convite não encontrado."));
        if (!"PENDENTE".equalsIgnoreCase(convite.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Este convite não está mais pendente.");
        }
        return convite;
    }

    private ConviteFuncionarioDTO paraDTO(FactionConvite convite) {
        Faction faction = factionRepository.findById(convite.getFactionId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Loja do convite não encontrada."));
        ACC responsavel = accRepository.findById(convite.getIdConvidante())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Responsável do convite não encontrado."));
        return new ConviteFuncionarioDTO(
                convite.getId(), faction.getId(), faction.getNome_da_loja(), responsavel.getId(),
                responsavel.getNome(), responsavel.getEmail(), convite.getNivelAcesso(),
                convite.getSalarioBase(), convite.getCriadoEm());
    }

    private String normalizarNivel(String valor) {
        String nivel = valor == null ? "" : valor.trim().toUpperCase(Locale.ROOT);
        if ("GRREN".equals(nivel)) nivel = "GREEN";
        if (!List.of("GREEN", "YELLOW", "RED").contains(nivel)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Nível inválido. Use GREEN, YELLOW ou RED.");
        }
        return nivel;
    }
}

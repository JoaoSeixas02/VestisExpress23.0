package com.brotherhood.VestisExpress.service;

import com.brotherhood.VestisExpress.DTO.FactionRequest;
import com.brotherhood.VestisExpress.DTO.LojaCadastroRequest;
import com.brotherhood.VestisExpress.entity.Faction;
import com.brotherhood.VestisExpress.exception.FactionNaoEncontradaException;
import com.brotherhood.VestisExpress.repository.FactionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class FactionService {

    private final FactionRepository repository;

    public FactionService(FactionRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Faction> listar() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Faction> listarPorConta(Integer idAccount) {
        return repository.buscarPorConta(idAccount);
    }

    @Transactional(readOnly = true)
    public List<Faction> listarPorIds(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) return List.of();
        return repository.findAllById(ids);
    }

    @Transactional
    public Faction criar(LojaCadastroRequest request, Integer idAccount) {
        String nome = request.nome().trim();
        String email = request.email().trim();
        String chave = normalizar(nome);

        boolean duplicada = repository.buscarPorConta(idAccount).stream()
                .anyMatch(f -> normalizar(f.getNome_da_loja()).equals(chave)
                        || normalizar(f.getNome()).equals(chave)
                        || normalizar(f.getEmail()).equals(normalizar(email)));
        if (duplicada) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Já existe uma loja com esse nome ou e-mail vinculada à sua conta.");
        }

        Integer maiorId = repository.buscarMaiorFactionId();
        int proximoFactionId = (maiorId == null ? 0 : maiorId) + 1;

        Faction nova = new Faction(
                proximoFactionId,
                LocalDateTime.now(),
                nome,
                0,
                idAccount,
                nome,
                email,
                request.responsavel().trim(),
                limpar(request.cnpj()),
                limpar(request.telefone()),
                request.cidade().trim(),
                limpar(request.endereco()),
                request.status() == null ? "ATIVA" : request.status().toUpperCase(Locale.ROOT)
        );
        return repository.save(nova);
    }

    @Transactional
    public Faction atualizar(Integer id, FactionRequest r) {
        Faction faction = buscarPorId(id);
        faction.atualizar(
                r.faction_id(),
                r.acc_datetime() == null ? LocalDateTime.now() : r.acc_datetime(),
                r.nome().trim(),
                r.faction_score(),
                r.id_account(),
                r.nome_da_loja().trim(),
                r.email().trim(),
                r.responsavel() == null ? faction.getResponsavel() : r.responsavel().trim(),
                r.cnpj() == null ? faction.getCnpj() : limpar(r.cnpj()),
                r.telefone() == null ? faction.getTelefone() : limpar(r.telefone()),
                r.cidade() == null ? faction.getCidade() : r.cidade().trim(),
                r.endereco() == null ? faction.getEndereco() : limpar(r.endereco()),
                r.status() == null ? faction.getStatus() : r.status().toUpperCase(Locale.ROOT)
        );
        return repository.save(faction);
    }

    @Transactional
    public void remover(Integer id) {
        Faction faction = buscarPorId(id);
        repository.delete(faction);
    }

    @Transactional(readOnly = true)
    public Faction buscarPorId(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new FactionNaoEncontradaException(id));
    }

    private String limpar(String valor) {
        if (valor == null) return null;
        String texto = valor.trim();
        return texto.isEmpty() ? null : texto;
    }

    private String normalizar(String valor) {
        return valor == null ? "" : valor.trim().toLowerCase(Locale.ROOT);
    }
}

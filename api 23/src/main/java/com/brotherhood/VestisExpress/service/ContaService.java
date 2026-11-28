package com.brotherhood.VestisExpress.service;

import com.brotherhood.VestisExpress.DTO.ContaDTO;
import com.brotherhood.VestisExpress.DTO.ContaRequest;
import com.brotherhood.VestisExpress.Mapper.ContaMapper;
import com.brotherhood.VestisExpress.exception.ContaNaoEncontradaException;
import com.brotherhood.VestisExpress.repository.ContaRepository;
import com.brotherhood.VestisExpress.entity.Conta;
import org.springframework.stereotype.Service;

import java.util.List;

/*----------------------------------------------------
[CONTA SERVICE SYS]
----------------------------------------------------*/
@Service
public class ContaService {
    private final ContaRepository repository;

    public ContaService(ContaRepository repository){
            this.repository = repository;
    }

    //[UPDATE] Variaveis que serao atualizadas -------
    public Conta atualizar(Long id, ContaRequest r){
        Conta conta = buscarPorId(id);
        conta.atualizar(r.titular(), r.valor());
        return repository.save(conta); //Grava no banco!

    }

    //[DELETE] ----------------------------------------
    public void remover(Long id) {
        Conta conta = buscarPorId(id);
        repository.delete(conta);
    }

// Try to Connect with front-end -----------------------
    public List<ContaDTO> buscarTodas() {
        return repository.findAll()
            .stream()
            .map(ContaMapper::paraDTO)
            .toList();
}
    public Conta buscarPorTitular(String titular) {
        return repository.findByTitular(titular);
    }



//-----------------------------------------------------
    public Conta buscarPorId(Long id){
    return repository.findById(id)
            .orElseThrow(() -> new ContaNaoEncontradaException(id));
    }

    public Conta criar(ContaRequest r) {
        Conta nova = ContaMapper.paraEntity(r);
        return repository.save(nova);
    }
}

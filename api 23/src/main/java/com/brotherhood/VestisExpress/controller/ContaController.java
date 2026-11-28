package com.brotherhood.VestisExpress.controller;

import com.brotherhood.VestisExpress.DTO.ContaDTO;
import com.brotherhood.VestisExpress.DTO.ContaRequest;
import com.brotherhood.VestisExpress.Mapper.ContaMapper;
import com.brotherhood.VestisExpress.service.ContaService;
import com.brotherhood.VestisExpress.entity.Conta;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/*----------------------------------------------------
[CONTA CONTROLLER SYS]
----------------------------------------------------*/
@RestController
@RequestMapping("/contas") // "/contas" cai nessa class Controller
public class ContaController {
    private final ContaService service;

    public ContaController(ContaService service){ //Dependencia para ContaController
        this.service = service;
    }
/*
    @GetMapping("/{id}") //READ - Consulta
    public Conta buscar(@PathVariable Long id){
        return service.buscarPorId(id);
    }
*/
    //DTO do id ~ [Evitar some Variables]
    @GetMapping("/{id}") //READ - Consulta
    public ContaDTO buscarPorId(@PathVariable Long id){
        Conta conta = service.buscarPorId(id);
        return ContaMapper.paraDTO(conta);
    }

    //Retornar todas a contas
/*   @GetMapping
    public String buscar(){
        return "Todas as Conta solicitada";
    }
*/

/*
    @GetMapping("/{id}") //READ - Consulta
    public String buscar(@PathVariable Long id){
        return "Conta solicitada: " + id;
    }
*/
    // Try to Connect with front-end -------------------------------
/*    @GetMapping("/{id}")
    public Conta buscar(@PathVariable Long id) {
    return service.buscarPorId(id);
    }*/

    @GetMapping
    public List<ContaDTO> buscarTodas(){
        return service.buscarTodas();
    }

   @GetMapping("/contas/buscar")
    public Conta buscarPorTitular(String titular) {
        return service.buscarPorTitular(titular);
    }


    //[UPDATE] ---------------------------------------------------
    @PutMapping("/{id}")
    public ContaDTO atualizar(
            @PathVariable Long id,
            @Valid @RequestBody ContaRequest r) {
        Conta conta = service.atualizar(id, r);
        return ContaMapper.paraDTO(conta);
    }

    // [POST] ---------------------------------------------------
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ContaDTO criar(
            @Valid @RequestBody ContaRequest r){
        Conta conta = service.criar(r);
        return ContaMapper.paraDTO(conta);
    }

    //[DELETE] ---------------------------------------------------
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable Long id) {
        service.remover(id);
    }
}

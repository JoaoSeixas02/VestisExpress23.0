package com.brotherhood.VestisExpress.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.NOT_FOUND)
public class HistoricoPedidoNaoEncontradoException extends RuntimeException {

    public HistoricoPedidoNaoEncontradoException(Integer id) {
        super("Registro de histórico " + id + " não encontrado");
    }
}

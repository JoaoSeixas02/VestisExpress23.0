package com.brotherhood.VestisExpress.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.NOT_FOUND)
public class PedidoNaoEncontradoException extends RuntimeException {

    public PedidoNaoEncontradoException(Integer id) {
        super("Pedido " + id + " não encontrado");
    }
}

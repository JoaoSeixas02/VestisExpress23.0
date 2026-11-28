package com.brotherhood.VestisExpress.exception;

/*----------------------------------------------------
[ERROR SYS]
----------------------------------------------------*/
public class ContaNaoEncontradaException
        extends RuntimeException {

    public ContaNaoEncontradaException(Long id) {
        super("Conta " + id + " não encontrada");
    }
}
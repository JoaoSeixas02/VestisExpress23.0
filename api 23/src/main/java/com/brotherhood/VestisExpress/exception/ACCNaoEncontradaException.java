package com.brotherhood.VestisExpress.exception;

/*----------------------------------------------------
[ERROR SYS]
----------------------------------------------------*/
public class ACCNaoEncontradaException
        extends RuntimeException {

    public ACCNaoEncontradaException(Long id) {
        super("ACC " + id + " não encontrada");
    }
}
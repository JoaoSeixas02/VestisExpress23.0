package com.brotherhood.VestisExpress.exception;

/*----------------------------------------------------
[ERROR SYS]
----------------------------------------------------*/
public class FactionNaoEncontradaException
        extends RuntimeException {

    public FactionNaoEncontradaException(Integer id) {
        super("Faction " + id + " não encontrada");
    }
}
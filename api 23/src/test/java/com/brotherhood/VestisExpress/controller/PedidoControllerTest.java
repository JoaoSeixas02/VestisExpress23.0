package com.brotherhood.VestisExpress.controller;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PedidoControllerTest {

    @Test
    void consideraMesmoValorMonetarioComEscalasDiferentes() {
        assertTrue(PedidoController.valoresEquivalentes(
                new BigDecimal("800"), new BigDecimal("800.00")));
    }

    @Test
    void identificaAlteracaoRealNoValorMonetario() {
        assertFalse(PedidoController.valoresEquivalentes(
                new BigDecimal("800.01"), new BigDecimal("800.00")));
    }

    @Test
    void mantemComparacaoExataParaCamposNaoMonetarios() {
        assertTrue(PedidoController.valoresEquivalentes("EM PRODUÇÃO", "EM PRODUÇÃO"));
        assertFalse(PedidoController.valoresEquivalentes("FINALIZADO", "EM PRODUÇÃO"));
    }
}

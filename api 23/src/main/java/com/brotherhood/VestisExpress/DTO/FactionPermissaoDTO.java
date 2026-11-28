package com.brotherhood.VestisExpress.DTO;

import java.util.List;

/** Permissões efetivas da sessão atual dentro de uma FACTION específica. */
public record FactionPermissaoDTO(
        boolean podeAcessar,
        boolean podeGerenciarPedidos,
        boolean podeGerenciarEquipe,
        String nivelAcesso,
        boolean podeCriarPedido,
        boolean podeEditarPedido,
        boolean podeExcluirPedido,
        List<String> camposEditaveis
) {}

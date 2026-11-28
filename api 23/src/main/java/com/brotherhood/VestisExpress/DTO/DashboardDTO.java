
package com.brotherhood.VestisExpress.DTO;

import java.util.List;

/*----------------------------------------------------
[DASHBOARD DTO]
----------------------------------------------------*/

public record DashboardDTO(
        List<LojaDashboardDTO> lojas,
        List<PedidoDTO> pedidos,
        Integer totalPedidos,
        Integer emProducao,
        Integer concluidos,
        Integer entregues
) {}


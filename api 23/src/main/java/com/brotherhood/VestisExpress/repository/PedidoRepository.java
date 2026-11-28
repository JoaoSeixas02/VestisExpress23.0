
package com.brotherhood.VestisExpress.repository;

import com.brotherhood.VestisExpress.entity.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/*----------------------------------------------------
[PEDIDO REPOSITORY]
----------------------------------------------------*/

public interface PedidoRepository extends JpaRepository<Pedido, Integer> {

    // Busca pedidos vinculados a uma lista de Factions.
    List<Pedido> findAllByIdFactionIn(List<Integer> idsFaction);

    List<Pedido> findAllByIdFactionAndIdResponsavel(Integer idFaction, Integer idResponsavel);
}



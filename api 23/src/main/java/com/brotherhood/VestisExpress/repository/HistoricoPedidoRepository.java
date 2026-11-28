package com.brotherhood.VestisExpress.repository;

import com.brotherhood.VestisExpress.entity.HistoricoPedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface HistoricoPedidoRepository extends JpaRepository<HistoricoPedido, Integer> {

    List<HistoricoPedido> findByIdRegistroOrderByDataHoraDesc(Integer idRegistro);

    List<HistoricoPedido> findAllByOrderByDataHoraDesc();

    @Query("SELECT h FROM HistoricoPedido h WHERE h.oldIdFaction IN :ids OR h.newIdFaction IN :ids ORDER BY h.dataHora DESC")
    List<HistoricoPedido> listarPorFactions(@Param("ids") List<Integer> ids);
}

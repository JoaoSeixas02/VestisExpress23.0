package com.brotherhood.VestisExpress.repository;

import com.brotherhood.VestisExpress.entity.FactionConvite;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FactionConviteRepository extends JpaRepository<FactionConvite, Long> {
    List<FactionConvite> findAllByIdConvidadoAndStatusOrderByCriadoEmDesc(Long idConvidado, String status);
    List<FactionConvite> findAllByIdConvidadoAndStatus(Long idConvidado, String status);
    Optional<FactionConvite> findByIdAndIdConvidado(Long id, Long idConvidado);
}

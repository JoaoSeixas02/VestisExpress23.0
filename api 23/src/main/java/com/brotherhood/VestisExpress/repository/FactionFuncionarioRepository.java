package com.brotherhood.VestisExpress.repository;

import com.brotherhood.VestisExpress.entity.FactionFuncionario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FactionFuncionarioRepository extends JpaRepository<FactionFuncionario, Long> {
    List<FactionFuncionario> findAllByFactionIdOrderByIdAsc(Integer factionId);
    List<FactionFuncionario> findAllByAccId(Long accId);
    Optional<FactionFuncionario> findByFactionIdAndAccId(Integer factionId, Long accId);
    boolean existsByFactionIdAndAccId(Integer factionId, Long accId);
}

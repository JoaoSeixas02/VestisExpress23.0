
package com.brotherhood.VestisExpress.repository;

import com.brotherhood.VestisExpress.entity.ACC;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ACCRepository extends JpaRepository<ACC, Long> {

    // Verifica e-mails sem diferenciar letras maiúsculas e minúsculas.
    boolean existsByEmailIgnoreCase(String email);

    // Localiza uma ACC pelo e-mail, ignorando maiúsculas e minúsculas.
    // Optional permite tratar corretamente a situação em que a conta não existe.
    Optional<ACC> findByEmailIgnoreCase(String email);

    // Carrega a conta com bloqueio de escrita (SELECT ... FOR UPDATE).
    // Evita que duas compras simultâneas leiam o mesmo premium_score/premium_datetime
    // e uma sobrescreva os dias da outra.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM ACC a WHERE a.id = :id")
    Optional<ACC> buscarPorIdParaAtualizacao(@Param("id") Long id);
}

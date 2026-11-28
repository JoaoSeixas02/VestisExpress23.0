
package com.brotherhood.VestisExpress.repository;

import com.brotherhood.VestisExpress.entity.Faction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/*----------------------------------------------------
[FACTION REPOSITORY]
----------------------------------------------------*/

public interface FactionRepository extends JpaRepository<Faction, Integer> {

    Optional<Faction> findByNome(String nome);

    // Busca todas as lojas pertencentes a uma conta.
    @Query("SELECT f FROM Faction f WHERE f.id_account = :idAccount")
    List<Faction> buscarPorConta(@Param("idAccount") Integer idAccount);

    @Query("SELECT COALESCE(MAX(f.faction_id), 0) FROM Faction f")
    Integer buscarMaiorFactionId();
}



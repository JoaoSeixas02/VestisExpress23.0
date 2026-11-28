package com.brotherhood.VestisExpress.repository;

import com.brotherhood.VestisExpress.entity.Conta; // CONTA NO DB = ACC
import org.springframework.data.jpa.repository.JpaRepository;

/*----------------------------------------------------
[Conta Repository]
----------------------------------------------------*/
public interface ContaRepository extends JpaRepository<Conta, Long>{
    Conta findByTitular(String titular);
}

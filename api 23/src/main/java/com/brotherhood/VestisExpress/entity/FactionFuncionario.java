package com.brotherhood.VestisExpress.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "faction_funcionario", uniqueConstraints =
        @UniqueConstraint(name = "uq_faction_funcionario", columnNames = {"faction_id", "acc_id"}))
public class FactionFuncionario {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "faction_id", nullable = false)
    private Integer factionId;

    @Column(name = "acc_id", nullable = false)
    private Long accId;

    @Column(name = "nivel_acesso", nullable = false, length = 8)
    private String nivelAcesso;

    @Column(name = "salario_base", nullable = false, precision = 12, scale = 2)
    private BigDecimal salarioBase;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm;

    @Column(name = "atualizado_em")
    private LocalDateTime atualizadoEm;

    protected FactionFuncionario() {}

    public FactionFuncionario(Integer factionId, Long accId, String nivelAcesso, BigDecimal salarioBase) {
        this.factionId = factionId;
        this.accId = accId;
        this.nivelAcesso = nivelAcesso;
        this.salarioBase = salarioBase == null ? BigDecimal.ZERO : salarioBase;
        this.criadoEm = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Integer getFactionId() { return factionId; }
    public Long getAccId() { return accId; }
    public String getNivelAcesso() { return nivelAcesso; }
    public BigDecimal getSalarioBase() { return salarioBase; }
    public LocalDateTime getCriadoEm() { return criadoEm; }
    public LocalDateTime getAtualizadoEm() { return atualizadoEm; }

    public void atualizar(String nivelAcesso, BigDecimal salarioBase) {
        this.nivelAcesso = nivelAcesso;
        this.salarioBase = salarioBase;
        this.atualizadoEm = LocalDateTime.now();
    }
}

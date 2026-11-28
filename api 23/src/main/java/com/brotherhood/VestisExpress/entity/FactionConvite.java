package com.brotherhood.VestisExpress.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "faction_convite")
public class FactionConvite {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "faction_id", nullable = false)
    private Integer factionId;

    @Column(name = "id_convidante", nullable = false)
    private Long idConvidante;

    @Column(name = "id_convidado", nullable = false)
    private Long idConvidado;

    @Column(name = "nivel_acesso", nullable = false, length = 8)
    private String nivelAcesso;

    @Column(name = "salario_base", nullable = false, precision = 12, scale = 2)
    private BigDecimal salarioBase;

    @Column(nullable = false, length = 16)
    private String status;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm;

    @Column(name = "respondido_em")
    private LocalDateTime respondidoEm;

    protected FactionConvite() {}

    public FactionConvite(Integer factionId, Long idConvidante, Long idConvidado,
                          String nivelAcesso, BigDecimal salarioBase) {
        this.factionId = factionId;
        this.idConvidante = idConvidante;
        this.idConvidado = idConvidado;
        this.nivelAcesso = nivelAcesso;
        this.salarioBase = salarioBase == null ? BigDecimal.ZERO : salarioBase;
        this.status = "PENDENTE";
        this.criadoEm = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Integer getFactionId() { return factionId; }
    public Long getIdConvidante() { return idConvidante; }
    public Long getIdConvidado() { return idConvidado; }
    public String getNivelAcesso() { return nivelAcesso; }
    public BigDecimal getSalarioBase() { return salarioBase; }
    public String getStatus() { return status; }
    public LocalDateTime getCriadoEm() { return criadoEm; }
    public LocalDateTime getRespondidoEm() { return respondidoEm; }

    public void substituir() { responder("SUBSTITUIDO"); }
    public void aceitar() { responder("ACEITO"); }
    public void recusar() { responder("RECUSADO"); }

    private void responder(String novoStatus) {
        this.status = novoStatus;
        this.respondidoEm = LocalDateTime.now();
    }
}

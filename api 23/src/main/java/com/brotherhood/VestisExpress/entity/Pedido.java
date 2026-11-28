package com.brotherhood.VestisExpress.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "PEDIDO")
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "pedido_id", nullable = false)
    private Integer pedidoId;

    @Column(name = "id_faction", nullable = false)
    private Integer idFaction;

    @Column(name = "id_responsavel", nullable = false)
    private Integer idResponsavel;

    @Column(name = "code_var", nullable = false)
    private Integer codeVar;

    @Column(nullable = false, length = 64)
    private String nome;

    @Column(name = "nome_da_loja", nullable = false, length = 64)
    private String nomeDaLoja;

    @Column(nullable = false, length = 16)
    private String card;

    @Column(name = "process_name", nullable = false, length = 16)
    private String processName;

    @Column(name = "pedido_texto", nullable = false, length = 128)
    private String pedidoTexto;

    @Column(length = 512)
    private String ocorrencia;

    @Column(nullable = false, length = 32)
    private String cliente;

    @Column(length = 32)
    private String modelo;

    @Column(length = 32)
    private String tecido;

    @Column(nullable = false)
    private Integer quantidade;

    @Column(name = "date_born")
    private LocalDateTime dateBorn;

    @Column(name = "date_update")
    private LocalDateTime dateUpdate;

    @Column(name = "date_p_entrega")
    private LocalDateTime datePEntrega;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal custo;

    @Column(nullable = false)
    private Integer tempo;

    protected Pedido() {
        // Construtor exigido pelo JPA/Hibernate.
    }

    public Pedido(
            Integer pedidoId,
            Integer idFaction,
            Integer idResponsavel,
            Integer codeVar,
            String nome,
            String nomeDaLoja,
            String card,
            String processName,
            String pedidoTexto,
            String ocorrencia,
            String cliente,
            String modelo,
            String tecido,
            Integer quantidade,
            LocalDateTime dateBorn,
            LocalDateTime dateUpdate,
            LocalDateTime datePEntrega,
            BigDecimal custo,
            Integer tempo
    ) {
        this.pedidoId = pedidoId;
        this.idFaction = idFaction;
        this.idResponsavel = idResponsavel;
        this.codeVar = codeVar;
        this.nome = nome;
        this.nomeDaLoja = nomeDaLoja;
        this.card = card;
        this.processName = processName;
        this.pedidoTexto = pedidoTexto;
        this.ocorrencia = ocorrencia;
        this.cliente = cliente;
        this.modelo = modelo;
        this.tecido = tecido;
        this.quantidade = quantidade;
        this.dateBorn = dateBorn;
        this.dateUpdate = dateUpdate;
        this.datePEntrega = datePEntrega;
        this.custo = custo;
        this.tempo = tempo;
    }

    public Integer getId() { return id; }
    public Integer getPedidoId() { return pedidoId; }
    public Integer getIdFaction() { return idFaction; }
    public Integer getIdResponsavel() { return idResponsavel; }
    public Integer getCodeVar() { return codeVar; }
    public String getNome() { return nome; }
    public String getNomeDaLoja() { return nomeDaLoja; }
    public String getCard() { return card; }
    public String getProcessName() { return processName; }
    public String getPedidoTexto() { return pedidoTexto; }
    public String getOcorrencia() { return ocorrencia; }
    public String getCliente() { return cliente; }
    public String getModelo() { return modelo; }
    public String getTecido() { return tecido; }
    public Integer getQuantidade() { return quantidade; }
    public LocalDateTime getDateBorn() { return dateBorn; }
    public LocalDateTime getDateUpdate() { return dateUpdate; }
    public LocalDateTime getDatePEntrega() { return datePEntrega; }
    public BigDecimal getCusto() { return custo; }
    public Integer getTempo() { return tempo; }

    public void setPedidoId(Integer pedidoId) { this.pedidoId = pedidoId; }
    public void setIdFaction(Integer idFaction) { this.idFaction = idFaction; }
    public void setIdResponsavel(Integer idResponsavel) { this.idResponsavel = idResponsavel; }
    public void setCodeVar(Integer codeVar) { this.codeVar = codeVar; }
    public void setNome(String nome) { this.nome = nome; }
    public void setNomeDaLoja(String nomeDaLoja) { this.nomeDaLoja = nomeDaLoja; }
    public void setCard(String card) { this.card = card; }
    public void setProcessName(String processName) { this.processName = processName; }
    public void setPedidoTexto(String pedidoTexto) { this.pedidoTexto = pedidoTexto; }
    public void setOcorrencia(String ocorrencia) { this.ocorrencia = ocorrencia; }
    public void setCliente(String cliente) { this.cliente = cliente; }
    public void setModelo(String modelo) { this.modelo = modelo; }
    public void setTecido(String tecido) { this.tecido = tecido; }
    public void setQuantidade(Integer quantidade) { this.quantidade = quantidade; }
    public void setDateBorn(LocalDateTime dateBorn) { this.dateBorn = dateBorn; }
    public void setDateUpdate(LocalDateTime dateUpdate) { this.dateUpdate = dateUpdate; }
    public void setDatePEntrega(LocalDateTime datePEntrega) { this.datePEntrega = datePEntrega; }
    public void setCusto(BigDecimal custo) { this.custo = custo; }
    public void setTempo(Integer tempo) { this.tempo = tempo; }

/*[UPDATE]____________________________________________________
\___________________________________________________________*/
// UPDATE COMPLETO --------------------------------------
public void atualizar(
        Integer pedidoId,
        Integer idFaction,
        Integer idResponsavel,
        Integer codeVar,
        String nome,
        String nomeDaLoja,
        String card,
        String processName,
        String pedidoTexto,
        String ocorrencia,
        String cliente,
        String modelo,
        String tecido,
        Integer quantidade,
        LocalDateTime dateBorn,
        LocalDateTime dateUpdate,
        LocalDateTime datePEntrega,
        BigDecimal custo,
        Integer tempo
) {
    this.pedidoId = pedidoId;
    this.idFaction = idFaction;
    this.idResponsavel = idResponsavel;
    this.codeVar = codeVar;
    this.nome = nome;
    this.nomeDaLoja = nomeDaLoja;
    this.card = card;
    this.processName = processName;
    this.pedidoTexto = pedidoTexto;
    this.ocorrencia = ocorrencia;
    this.cliente = cliente;
    this.modelo = modelo;
    this.tecido = tecido;
    this.quantidade = quantidade;
    this.dateBorn = dateBorn;
    this.dateUpdate = dateUpdate;
    this.datePEntrega = datePEntrega;
    this.custo = custo;
    this.tempo = tempo;
    }
}

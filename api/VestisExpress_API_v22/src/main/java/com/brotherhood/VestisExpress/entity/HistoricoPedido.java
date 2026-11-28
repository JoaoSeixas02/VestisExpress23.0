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
@Table(name = "historico_pedido")
public class HistoricoPedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_historico")
    private Integer idHistorico;

    @Column(name = "id_registro", nullable = false)
    private Integer idRegistro;

    @Column(nullable = false, length = 10)
    private String operacao;

    @Column(name = "data_hora")
    private LocalDateTime dataHora;

    @Column(name = "usuario_db", length = 50)
    private String usuarioDb;

    @Column(name = "app_usuario_id")
    private Integer appUsuarioId;

    // Valores anteriores
    @Column(name = "old_id_faction")
    private Integer oldIdFaction;
    @Column(name = "old_id_responsavel")
    private Integer oldIdResponsavel;
    @Column(name = "old_card", length = 16)
    private String oldCard;
    @Column(name = "old_process_name", length = 16)
    private String oldProcessName;
    @Column(name = "old_quantidade")
    private Integer oldQuantidade;
    @Column(name = "old_date_p_entrega")
    private LocalDateTime oldDatePEntrega;
    @Column(name = "old_custo", precision = 12, scale = 2)
    private BigDecimal oldCusto;

    // Valores novos
    @Column(name = "new_id_faction")
    private Integer newIdFaction;
    @Column(name = "new_id_responsavel")
    private Integer newIdResponsavel;
    @Column(name = "new_card", length = 16)
    private String newCard;
    @Column(name = "new_process_name", length = 16)
    private String newProcessName;
    @Column(name = "new_quantidade")
    private Integer newQuantidade;
    @Column(name = "new_date_p_entrega")
    private LocalDateTime newDatePEntrega;
    @Column(name = "new_custo", precision = 12, scale = 2)
    private BigDecimal newCusto;

    // Campos complementares da migration V6 para auditoria dos demais dados editáveis.
    @Column(name = "old_pedido_id")
    private Integer oldPedidoId;
    @Column(name = "new_pedido_id")
    private Integer newPedidoId;
    @Column(name = "old_code_var")
    private Integer oldCodeVar;
    @Column(name = "new_code_var")
    private Integer newCodeVar;
    @Column(name = "old_nome_da_loja", length = 64)
    private String oldNomeDaLoja;
    @Column(name = "new_nome_da_loja", length = 64)
    private String newNomeDaLoja;
    @Column(name = "old_nome", length = 64)
    private String oldNome;
    @Column(name = "new_nome", length = 64)
    private String newNome;
    @Column(name = "old_pedido_texto", length = 128)
    private String oldPedidoTexto;
    @Column(name = "new_pedido_texto", length = 128)
    private String newPedidoTexto;
    @Column(name = "old_cliente", length = 32)
    private String oldCliente;
    @Column(name = "new_cliente", length = 32)
    private String newCliente;
    @Column(name = "old_modelo", length = 32)
    private String oldModelo;
    @Column(name = "new_modelo", length = 32)
    private String newModelo;
    @Column(name = "old_tecido", length = 32)
    private String oldTecido;
    @Column(name = "new_tecido", length = 32)
    private String newTecido;
    @Column(name = "old_tempo")
    private Integer oldTempo;
    @Column(name = "new_tempo")
    private Integer newTempo;
    @Column(name = "old_ocorrencia", length = 512)
    private String oldOcorrencia;
    @Column(name = "new_ocorrencia", length = 512)
    private String newOcorrencia;

    protected HistoricoPedido() {
        // Construtor exigido pelo JPA/Hibernate.
    }

    public HistoricoPedido(
            Integer idRegistro,
            String operacao,
            LocalDateTime dataHora,
            String usuarioDb,
            Integer appUsuarioId,
            Pedido anterior,
            Pedido novo
    ) {
        this.idRegistro = idRegistro;
        this.operacao = operacao;
        this.dataHora = dataHora;
        this.usuarioDb = usuarioDb;
        this.appUsuarioId = appUsuarioId;

        this.oldIdFaction = anterior == null ? null : anterior.getIdFaction();
        this.oldIdResponsavel = anterior == null ? null : anterior.getIdResponsavel();
        this.oldCard = anterior == null ? null : anterior.getCard();
        this.oldProcessName = anterior == null ? null : anterior.getProcessName();
        this.oldQuantidade = anterior == null ? null : anterior.getQuantidade();
        this.oldDatePEntrega = anterior == null ? null : anterior.getDatePEntrega();
        this.oldCusto = anterior == null ? null : anterior.getCusto();

        this.newIdFaction = novo == null ? null : novo.getIdFaction();
        this.newIdResponsavel = novo == null ? null : novo.getIdResponsavel();
        this.newCard = novo == null ? null : novo.getCard();
        this.newProcessName = novo == null ? null : novo.getProcessName();
        this.newQuantidade = novo == null ? null : novo.getQuantidade();
        this.newDatePEntrega = novo == null ? null : novo.getDatePEntrega();
        this.newCusto = novo == null ? null : novo.getCusto();

        this.oldPedidoId = anterior == null ? null : anterior.getPedidoId();
        this.newPedidoId = novo == null ? null : novo.getPedidoId();
        this.oldCodeVar = anterior == null ? null : anterior.getCodeVar();
        this.newCodeVar = novo == null ? null : novo.getCodeVar();
        this.oldNomeDaLoja = anterior == null ? null : anterior.getNomeDaLoja();
        this.newNomeDaLoja = novo == null ? null : novo.getNomeDaLoja();
        this.oldNome = anterior == null ? null : anterior.getNome();
        this.newNome = novo == null ? null : novo.getNome();
        this.oldPedidoTexto = anterior == null ? null : anterior.getPedidoTexto();
        this.newPedidoTexto = novo == null ? null : novo.getPedidoTexto();
        this.oldCliente = anterior == null ? null : anterior.getCliente();
        this.newCliente = novo == null ? null : novo.getCliente();
        this.oldModelo = anterior == null ? null : anterior.getModelo();
        this.newModelo = novo == null ? null : novo.getModelo();
        this.oldTecido = anterior == null ? null : anterior.getTecido();
        this.newTecido = novo == null ? null : novo.getTecido();
        this.oldTempo = anterior == null ? null : anterior.getTempo();
        this.newTempo = novo == null ? null : novo.getTempo();
        this.oldOcorrencia = anterior == null ? null : anterior.getOcorrencia();
        this.newOcorrencia = novo == null ? null : novo.getOcorrencia();
    }

    public Integer getIdHistorico() { return idHistorico; }
    public Integer getIdRegistro() { return idRegistro; }
    public String getOperacao() { return operacao; }
    public LocalDateTime getDataHora() { return dataHora; }
    public String getUsuarioDb() { return usuarioDb; }
    public Integer getAppUsuarioId() { return appUsuarioId; }
    public Integer getOldIdFaction() { return oldIdFaction; }
    public Integer getOldIdResponsavel() { return oldIdResponsavel; }
    public String getOldCard() { return oldCard; }
    public String getOldProcessName() { return oldProcessName; }
    public Integer getOldQuantidade() { return oldQuantidade; }
    public LocalDateTime getOldDatePEntrega() { return oldDatePEntrega; }
    public BigDecimal getOldCusto() { return oldCusto; }
    public Integer getNewIdFaction() { return newIdFaction; }
    public Integer getNewIdResponsavel() { return newIdResponsavel; }
    public String getNewCard() { return newCard; }
    public String getNewProcessName() { return newProcessName; }
    public Integer getNewQuantidade() { return newQuantidade; }
    public LocalDateTime getNewDatePEntrega() { return newDatePEntrega; }
    public BigDecimal getNewCusto() { return newCusto; }
    public Integer getOldPedidoId() { return oldPedidoId; }
    public Integer getNewPedidoId() { return newPedidoId; }
    public Integer getOldCodeVar() { return oldCodeVar; }
    public Integer getNewCodeVar() { return newCodeVar; }
    public String getOldNomeDaLoja() { return oldNomeDaLoja; }
    public String getNewNomeDaLoja() { return newNomeDaLoja; }
    public String getOldNome() { return oldNome; }
    public String getNewNome() { return newNome; }
    public String getOldPedidoTexto() { return oldPedidoTexto; }
    public String getNewPedidoTexto() { return newPedidoTexto; }
    public String getOldCliente() { return oldCliente; }
    public String getNewCliente() { return newCliente; }
    public String getOldModelo() { return oldModelo; }
    public String getNewModelo() { return newModelo; }
    public String getOldTecido() { return oldTecido; }
    public String getNewTecido() { return newTecido; }
    public Integer getOldTempo() { return oldTempo; }
    public Integer getNewTempo() { return newTempo; }
    public String getOldOcorrencia() { return oldOcorrencia; }
    public String getNewOcorrencia() { return newOcorrencia; }
}

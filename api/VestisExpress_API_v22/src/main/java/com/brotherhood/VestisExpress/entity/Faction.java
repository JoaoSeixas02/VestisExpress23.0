package com.brotherhood.VestisExpress.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "FACTION")
public class Faction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "faction_id", nullable = false)
    private Integer faction_id;

    @Column(name = "acc_datetime")
    private LocalDateTime acc_datetime;

    @Column(nullable = false, length = 64)
    private String nome;

    @Column(name = "faction_score", nullable = false)
    private Integer faction_score;

    @Column(name = "id_account", nullable = false)
    private Integer id_account;

    @Column(name = "nome_da_loja", nullable = false, length = 64)
    private String nome_da_loja;

    @Column(nullable = false, length = 128)
    private String email;

    @Column(length = 64)
    private String responsavel;

    @Column(length = 18)
    private String cnpj;

    @Column(length = 32)
    private String telefone;

    @Column(length = 64)
    private String cidade;

    @Column(length = 128)
    private String endereco;

    @Column(nullable = false, length = 16)
    private String status;

    protected Faction() {
        // Construtor exigido pelo JPA/Hibernate.
    }

    // Construtor básico mantido para compatibilidade com chamadas antigas.
    public Faction(Integer faction_id, String nome, Integer id_account) {
        this(faction_id, LocalDateTime.now(), nome, 0, id_account,
                nome, "nao-informado@vestis.local", null, null, null, null, null, "ATIVA");
    }

    // Construtor legado do Mapper.
    public Faction(
            Integer faction_id,
            LocalDateTime acc_datetime,
            String nome,
            Integer faction_score,
            Integer id_account
    ) {
        this(faction_id, acc_datetime, nome, faction_score, id_account,
                nome, "nao-informado@vestis.local", null, null, null, null, null, "ATIVA");
    }

    public Faction(
            Integer faction_id,
            LocalDateTime acc_datetime,
            String nome,
            Integer faction_score,
            Integer id_account,
            String nome_da_loja,
            String email,
            String responsavel,
            String cnpj,
            String telefone,
            String cidade,
            String endereco,
            String status
    ) {
        this.faction_id = faction_id;
        this.acc_datetime = acc_datetime;
        this.nome = nome;
        this.faction_score = faction_score;
        this.id_account = id_account;
        this.nome_da_loja = nome_da_loja;
        this.email = email;
        this.responsavel = responsavel;
        this.cnpj = cnpj;
        this.telefone = telefone;
        this.cidade = cidade;
        this.endereco = endereco;
        this.status = status == null || status.isBlank() ? "ATIVA" : status;
    }

    public Integer getId() { return id; }
    public Integer getFaction_id() { return faction_id; }
    public LocalDateTime getAcc_datetime() { return acc_datetime; }
    public String getNome() { return nome; }
    public Integer getFaction_score() { return faction_score; }
    public Integer getId_account() { return id_account; }
    public String getNome_da_loja() { return nome_da_loja; }
    public String getEmail() { return email; }
    public String getResponsavel() { return responsavel; }
    public String getCnpj() { return cnpj; }
    public String getTelefone() { return telefone; }
    public String getCidade() { return cidade; }
    public String getEndereco() { return endereco; }
    public String getStatus() { return status; }

    public void atualizar(
            Integer faction_id,
            LocalDateTime acc_datetime,
            String nome,
            Integer faction_score,
            Integer id_account,
            String nome_da_loja,
            String email,
            String responsavel,
            String cnpj,
            String telefone,
            String cidade,
            String endereco,
            String status
    ) {
        this.faction_id = faction_id;
        this.acc_datetime = acc_datetime;
        this.nome = nome;
        this.faction_score = faction_score;
        this.id_account = id_account;
        this.nome_da_loja = nome_da_loja;
        this.email = email;
        this.responsavel = responsavel;
        this.cnpj = cnpj;
        this.telefone = telefone;
        this.cidade = cidade;
        this.endereco = endereco;
        this.status = status == null || status.isBlank() ? this.status : status;
    }
}

package com.brotherhood.VestisExpress.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Transient;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/*[ACCOUNT]___________________________________________________
\___________________________________________________________*/
@Entity
public class ACC {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    // [CORE VARIABLES] ------------------------------
    private Long id;
    private Long codigo_id; //[OTHER ID]
    private Long acc_status; //[0 = created; 1 = pin Created; 2 = email validate]
    // [PERSON VARIABLES] ------------------------------
    private String nome;
    private String email;
    private String telefone;
    private LocalDateTime birth_datatime;
/*  birth_datatime = LocalDateTime.of(1991, 11, 19, 14, 30, 0);
    Isso representa: 19/11/1991 às 14:30:00.
*/
    // [SECURITY VARIABLES] ----------------------------
    private String acc_password;
    private String acc_pin; //[from 0000 to 9999 only num from txt]
    private LocalDateTime login_datatime; //[update when login]
    // [ACCOUNT VARIABLES] -----------------------------
    private Long acc_var; //[Dummy variable]
    private String acc_code; //<--[DEV,ADMIN,*GRAY*,GREEN,YELLOW,RED]
/*
-- [DEV] = Dev only full access
-- [ADMIN] = Full access to own Faction
-- *GRAY* = *PREMIUM CUSTOM ACCESS*
-- [GREEN] = Supervisor Grade powerful access
-- [YELLOW] = Gerente Grade access
-- [RED] = Only leitura access
*/
    private String faction_address;
    // [PREMIUM VARIABLES] -----------------------------
    private Boolean premium_check;
    private Integer premium_score;
    private LocalDateTime premium_datetime; //[the expire datatime]
    // [SALARIO] -----------------------------
    private BigDecimal salario; // DECIMAL(12,2)

    // Campos auxiliares antigos: não existem na tabela ACC, portanto não são persistidos.
    @Transient
    private String titular;
    @Transient
    private BigDecimal valor;
/*[CONSTRUCTOR]_______________________________________________
\___________________________________________________________*/
    protected ACC() {
    //Construtor vazio exigido pelo JPA/Hibernate
    }

    //Construtor "BASIC" Sem: telefone, birth_datatime, acc_pin, login_datatime, acc_var, faction_address, premium_check, premium_score, premium_datetime e salario.
    public ACC(
            Long codigo_id,
            Long acc_status,
            String nome,
            String email,
            String acc_password,
            String acc_code
    ) {
        this.codigo_id = codigo_id;
        this.acc_status = acc_status;
        this.nome = nome;
        this.email = email;
        this.acc_password = acc_password;
        this.acc_code = acc_code;
    }

    //Construtor COMPLETO:
    public ACC(
            Long codigo_id,
            Long acc_status,
            String nome,
            String email,
            String telefone,
            LocalDateTime birth_datatime,
            String acc_password,
            String acc_pin,
            LocalDateTime login_datatime,
            Long acc_var,
            String acc_code,
            String faction_address,
            Boolean premium_check,
            Integer premium_score,
            LocalDateTime premium_datetime,
            BigDecimal salario
    ) {
        this.codigo_id = codigo_id;
        this.acc_status = acc_status;
        this.nome = nome;
        this.email = email;
        this.telefone = telefone;
        this.birth_datatime = birth_datatime;
        this.acc_password = acc_password;
        this.acc_pin = acc_pin;
        this.login_datatime = login_datatime;
        this.acc_var = acc_var;
        this.acc_code = acc_code;
        this.faction_address = faction_address;
        this.premium_check = premium_check;
        this.premium_score = premium_score;
        this.premium_datetime = premium_datetime;
        this.salario = salario;
    }

/*[GETs]______________________________________________________
\___________________________________________________________*/
    public Long getId() { return id; }

    public Long getCodigo_id() { return codigo_id; }

    // Permite preencher codigo_id depois que o banco gerar id.
    public void definirCodigoId(Long codigo_id) { this.codigo_id = codigo_id; }

    public Long getAcc_status() { return acc_status; }

    public String getNome() { return nome; }

    public String getEmail() { return email; }

    public String getTelefone() { return telefone; }

    public LocalDateTime getBirth_datatime() { return birth_datatime; }

    public String getAcc_password() { return acc_password; }

    public String getAcc_pin() { return acc_pin; }

    public LocalDateTime getLogin_datatime() { return login_datatime; }

    // Atualiza a data e horário do último login realizado.
    public void registrarLogin(LocalDateTime login_datatime) {
        this.login_datatime = login_datatime;
    }

    public Long getAcc_var() { return acc_var; }

    public String getAcc_code() { return acc_code; }

    public String getFaction_address() { return faction_address; }

    public Boolean getPremium_check() { return premium_check; }

    public Integer getPremium_score() { return premium_score; }

    public LocalDateTime getPremium_datetime() { return premium_datetime; }

    public BigDecimal getSalario() { return salario; }

/*[UPDATE]____________________________________________________
\___________________________________________________________*/
    // UPDATE COMPLETO --------------------------------------
    public void atualizar(
            Long codigo_id,
            Long acc_status,
            String nome,
            String email,
            String telefone,
            LocalDateTime birth_datatime,
            String acc_password,
            String acc_pin,
            LocalDateTime login_datatime,
            Long acc_var,
            String acc_code,
            String faction_address,
            Boolean premium_check,
            Integer premium_score,
            LocalDateTime premium_datetime,
            BigDecimal salario
    ) {
        this.codigo_id = codigo_id;
        this.acc_status = acc_status;
        this.nome = nome;
        this.email = email;
        this.telefone = telefone;
        this.birth_datatime = birth_datatime;
        this.acc_password = acc_password;
        this.acc_pin = acc_pin;
        this.login_datatime = login_datatime;
        this.acc_var = acc_var;
        this.acc_code = acc_code;
        this.faction_address = faction_address;
        this.premium_check = premium_check;
        this.premium_score = premium_score;
        this.premium_datetime = premium_datetime;
        this.salario = salario;
    }

    // Atualiza somente o telefone, campo editável pelo titular da conta.
    public void atualizarTelefone(String telefone) {
        this.telefone = telefone;
    }

    // [PREMIUM] ---------------------------------------------------------------
    // Indica se o Premium está marcado como ativo, mas já passou da data de expiração.
    public boolean premiumExpirado(LocalDateTime agora) {
        return Boolean.TRUE.equals(this.premium_check)
                && this.premium_datetime != null
                && !this.premium_datetime.isAfter(agora);
    }

    // Desativa o Premium preservando premium_score e premium_datetime (histórico).
    public void desativarPremium() {
        this.premium_check = false;
    }

    // Grava os três campos Premium juntos; chamado somente pelo serviço de ativação.
    public void atualizarPremium(boolean premium_check, Integer premium_score, LocalDateTime premium_datetime) {
        this.premium_check = premium_check;
        this.premium_score = premium_score;
        this.premium_datetime = premium_datetime;
    }

    // Atualiza a senha utilizando um hash BCrypt recebido pelo serviço.
    public void atualizarSenha(String senhaHash) {
        this.acc_password = senhaHash;
    }

}


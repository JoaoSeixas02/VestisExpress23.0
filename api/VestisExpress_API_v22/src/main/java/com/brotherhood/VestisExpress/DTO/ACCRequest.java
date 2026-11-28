package com.brotherhood.VestisExpress.DTO;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/*----------------------------------------------------
[POST]
----------------------------------------------------*/
//entrada (novo): corpo do POST, sem id
public record ACCRequest(

// [CORE VARIABLES] ------------------------------
@NotNull
@Positive
Long codigo_id,

@NotNull
@Min(0)
@Max(9)
Long acc_status,

// [PERSON VARIABLES] ----------------------------
@NotBlank
@Size(max = 32)
String nome,

@NotBlank
@Email
@Size(max = 32)
String email,

@Size(max = 32)
String telefone,

@Past(message = "A data de nascimento não pode ser futura.")
LocalDateTime birth_datatime,

// [SECURITY VARIABLES] --------------------------
@NotBlank
@Size(min = 8, max = 32)
String acc_password,

@Pattern(
regexp = "\\d{4}",
message = "O PIN deve conter exatamente 4 números."
)
String acc_pin,

@PastOrPresent(
message = "A data de login não pode ser futura."
)
LocalDateTime login_datatime,

// [ACCOUNT VARIABLES] ---------------------------
Long acc_var,

@NotBlank
@Pattern(
regexp = "DEV|ADMIN|GRAY|GREEN|YELLOW|RED",
message = "Código de acesso inválido."
)
String acc_code,

@Size(max = 255)
String faction_address,

// [PREMIUM VARIABLES] ---------------------------
Boolean premium_check,

@PositiveOrZero(
message = "A pontuação Premium não pode ser negativa."
)
Integer premium_score,

LocalDateTime premium_datetime,

// [SALARIO] -------------------------------------

@NotNull
@DecimalMin(
value = "0.00",
message = "O salário não pode ser negativo."
)
@Digits(
integer = 12,
fraction = 2,
message = "O salário deve ter até 10 dígitos inteiros e 2 decimais."
)
BigDecimal salario

) {
    // Validação adicional de consistência do Premium
    @AssertTrue(message = "Uma conta Premium precisa ter pontuação e data de expiração.")
    public boolean isPremiumConsistente() {
        return !Boolean.TRUE.equals(premium_check)
                || (premium_score != null && premium_datetime != null);
    }
}

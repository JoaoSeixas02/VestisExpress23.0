package com.brotherhood.VestisExpress.exception;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.stream.Collectors;

@RestControllerAdvice
public class TratadorDeErros {

    @ExceptionHandler(ContaNaoEncontradaException.class)
    public ResponseEntity<ErroResposta> naoEncontrada(ContaNaoEncontradaException e) {
        ErroResposta erro = new ErroResposta(404, e.getMessage(), LocalDateTime.now());
        return ResponseEntity.status(404).body(erro);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErroResposta> invalido(MethodArgumentNotValidException e) {
        String msg = e.getBindingResult().getFieldErrors().stream()
                .map(f -> f.getField() + ":" + f.getDefaultMessage())
                .collect(Collectors.joining("; "));
        ErroResposta erro = new ErroResposta(400, msg, LocalDateTime.now());
        return ResponseEntity.badRequest().body(erro);
    }

    /**
     * Padroniza as falhas intencionais da API no mesmo formato JSON usado pelo site.
     * Exemplo: senha atual incorreta retorna HTTP 400 e {"mensagem":"A senha atual não confere."}.
     */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErroResposta> statusNaoAceito(ResponseStatusException e) {
        int status = e.getStatusCode().value();
        String mensagem = e.getReason();
        if (mensagem == null || mensagem.isBlank()) {
            mensagem = e.getStatusCode().toString();
        }
        ErroResposta erro = new ErroResposta(status, mensagem, LocalDateTime.now());
        return ResponseEntity.status(e.getStatusCode()).body(erro);
    }
}

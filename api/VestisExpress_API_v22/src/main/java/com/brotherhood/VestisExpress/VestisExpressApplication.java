package com.brotherhood.VestisExpress;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

import com.brotherhood.VestisExpress.service.ACCService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;

/*----------------------------------------------------
[MAIN]

Check on:
http://localhost:8080/h2-console/
----------------------------------------------------*/
@SpringBootApplication
@EnableScheduling
public class VestisExpressApplication {

	public static void main(String[] args) {
		SpringApplication.run(VestisExpressApplication.class, args);
	}

    @Bean
    CommandLineRunner migrarSenhasLegadas(ACCService accService) {
        return args -> {
            int quantidade = accService.migrarSenhasLegadasParaBCrypt();
            if (quantidade > 0) {
                System.out.println(quantidade + " senha(s) legada(s) convertida(s) para BCrypt.");
            } else {
                System.out.println("Senhas verificadas: nenhuma senha legada precisou de conversão.");
            }
        };
    }

}

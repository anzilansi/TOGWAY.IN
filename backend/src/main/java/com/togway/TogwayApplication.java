package com.togway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@SpringBootApplication
@EnableTransactionManagement
public class TogwayApplication {

    public static void main(String[] args) {
        SpringApplication.run(TogwayApplication.class, args);
    }
}

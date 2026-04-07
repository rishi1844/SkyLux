package com.airline;

import java.sql.Connection;
import java.sql.SQLException;
import java.util.Arrays;

import javax.sql.DataSource;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.core.env.Environment;

@SpringBootApplication
public class AirlineApplication implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AirlineApplication.class);

    private final Environment environment;
    private final DataSource dataSource;

    public AirlineApplication(Environment environment, DataSource dataSource) {
        this.environment = environment;
        this.dataSource = dataSource;
    }

    public static void main(String[] args) {
        SpringApplication.run(AirlineApplication.class, args);
    }

    @Override
    public void run(ApplicationArguments args) {
        log.info("Active Spring profiles: {}", Arrays.toString(environment.getActiveProfiles()));
        log.info("Configured datasource URL: {}", environment.getProperty("spring.datasource.url"));

        try (Connection connection = dataSource.getConnection()) {
            log.info("Database connection successful: {}", connection.getMetaData().getURL());
        } catch (SQLException ex) {
            log.error("Database connection failed", ex);
        }
    }
}

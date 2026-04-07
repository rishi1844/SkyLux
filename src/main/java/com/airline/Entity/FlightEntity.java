package com.airline.Entity;

import java.time.LocalDateTime;
import jakarta.persistence.Id;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import lombok.Data;

@Entity
@Data
public class FlightEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String flightNumber;   // e.g. "6E-201"
    private String airline;        // e.g. "IndiGo"
    private String source;         // IATA code e.g. "DEL"
    private String destination;    // IATA code e.g. "BOM"
    private LocalDateTime departureTime;
    private LocalDateTime arrivalTime;
    private int totalSeats;
    private Double price;          // base economy price in INR
}

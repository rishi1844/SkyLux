package com.airline.Controller;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.airline.Entity.FlightEntity;
import com.airline.Service.FlightService;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/flights")
public class FlightController {

    @Autowired
    private FlightService flightService;

    @GetMapping("/search")
    public ResponseEntity<List<FlightEntity>> searchFlights(
            @RequestParam String source,
            @RequestParam String destination,
            @RequestParam(required = false) String date) {
        return ResponseEntity.ok(flightService.searchFlights(source, destination, date));
    }

    @PostMapping("/save")
    public ResponseEntity<FlightEntity> saveFlight(@RequestBody FlightEntity flight) {
        return ResponseEntity.ok(flightService.saveFlight(flight));
    }
}

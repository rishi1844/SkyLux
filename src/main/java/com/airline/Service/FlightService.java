package com.airline.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.airline.Entity.FlightEntity;
import com.airline.Entity.SeatEntity;
import com.airline.Entity.SeatStatus;
import com.airline.Repository.FlightRepo;
import com.airline.Repository.SeatRepo;

@Service
public class FlightService {

    @Autowired
    private FlightRepo flightRepository;

    @Autowired
    private SeatRepo seatRepository;

    @Value("${external.flight.api.key:}")
    private String apiKey;

    @Value("${external.flight.api.url:}")
    private String apiUrl;

    public List<FlightEntity> searchFlights(String source, String destination, String dateParam) {
        LocalDate date = parseSearchDate(dateParam);
        LocalDateTime from = date.atStartOfDay();
        LocalDateTime to = date.plusDays(1).atStartOfDay().minusNanos(1);

        List<FlightEntity> flights = flightRepository.findBySourceAndDestinationIgnoreCaseAndDepartureTimeBetween(source, destination, from, to);
        if (flights.isEmpty()) {
            flights = fetchFromExternalAPI(source, destination, date);
            for (FlightEntity f : flights) {
                saveFlight(f); // Save generated flight + seats
            }
        }

        if (flights.isEmpty()) {
            flights = flightRepository.findBySourceAndDestination(source, destination);
        }
        return flights;
    }

    private LocalDate parseSearchDate(String dateParam) {
        try {
            if (dateParam == null || dateParam.isBlank()) {
                return LocalDate.now();
            }
            return LocalDate.parse(dateParam);
        } catch (Exception e) {
            return LocalDate.now();
        }
    }

    private List<FlightEntity> fetchFromExternalAPI(String source, String destination, LocalDate date) {
        List<FlightEntity> newFlights = new ArrayList<>();
        if (apiKey == null || apiKey.isBlank() || apiUrl == null || apiUrl.isBlank()) {
            return newFlights;
        }
        try {
            RestTemplate restTemplate = new RestTemplate();
            String url = apiUrl + "/flights?access_key=" + apiKey + "&dep_iata=" + source + "&arr_iata=" + destination;
            String response = restTemplate.getForObject(url, String.class);
            
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response);
            JsonNode dataArray = root.path("data");
            
            if (dataArray.isArray() && dataArray.size() > 0) {
                int count = 0;
                for (JsonNode node : dataArray) {
                    if (count >= 5) break; 
                    
                    String airline = node.path("airline").path("name").asText("External Airline");
                    String flightNumber = node.path("flight").path("iata").asText("F-" + (1000 + count));
                    if (flightNumber == null || flightNumber.isEmpty() || flightNumber.equals("null")) {
                        flightNumber = "F-" + (1000 + count);
                    }
                    
                    FlightEntity f = new FlightEntity();
                    f.setFlightNumber(flightNumber);
                    f.setAirline(airline);
                    f.setSource(source.toUpperCase());
                    f.setDestination(destination.toUpperCase());
                    f.setDepartureTime(date.atTime(8 + count * 3, 0));
                    f.setArrivalTime(f.getDepartureTime().plusHours(2).plusMinutes(30));
                    f.setTotalSeats(18);
                    
                    double basePrice = 3000.0 + (int)(Math.random() * 5000.0);
                    f.setPrice(basePrice);
                    
                    newFlights.add(f);
                    count++;
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("External API Error: " + e.getMessage());
        }
        return newFlights;
    }

    public FlightEntity saveFlight(FlightEntity flight) {
        FlightEntity saved = flightRepository.save(flight);
        if (seatRepository.findByFlightId(saved.getId()).isEmpty()) {
            List<SeatEntity> seats = new ArrayList<>();
            String[] cols = {"A", "B", "C", "D", "E", "F"};
            for (int row = 1; row <= 3; row++) {
                for (String col : cols) {
                    SeatEntity seat = new SeatEntity();
                    seat.setSeatNumber(row + col);
                    seat.setStatus(SeatStatus.AVAILABLE);
                    seat.setFlight(saved);
                    seats.add(seat);
                }
            }
            seatRepository.saveAll(seats);
        }
        return saved;
    }
}

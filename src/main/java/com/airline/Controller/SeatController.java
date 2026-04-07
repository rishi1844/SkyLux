package com.airline.Controller;

import java.util.List;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.airline.Entity.SeatEntity;
import com.airline.Service.SeatService;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/seats")
public class SeatController {

    private final SeatService seatService;

    public SeatController(SeatService seatService) {
        this.seatService = seatService;
    }

    @GetMapping("/by-flight")
    public List<SeatEntity> getSeatsByFlight(@RequestParam Long flightId) {
        return seatService.getSeatsByFlight(flightId);
    }

    @PostMapping("/lock")
    public SeatEntity lockSeat(@RequestParam Long seatId) {
        return seatService.lockSeat(seatId);
    }

    @PostMapping("/lock-multiple")
    public List<SeatEntity> lockMultipleSeats(@RequestBody List<Long> seatIds) {
        return seatService.lockSeats(seatIds);
    }

    @PostMapping("/release-multiple")
    public List<SeatEntity> releaseMultipleSeats(@RequestBody List<Long> seatIds) {
        return seatService.releaseSeats(seatIds);
    }
}

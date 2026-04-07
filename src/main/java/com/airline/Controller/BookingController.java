package com.airline.Controller;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.airline.Entity.Booking;
import com.airline.Service.BookingService;
import com.airline.dto.BookingRequest;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/booking")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping("/create")
    public ResponseEntity<Booking> createBooking(@RequestParam Long seatId, @RequestParam Long userId) {
        return ResponseEntity.ok(bookingService.createBooking(seatId, userId));
    }

    @PostMapping("/create-multiple")
    public ResponseEntity<Booking> createBookings(@Valid @RequestBody BookingRequest request) {
        return ResponseEntity.ok(bookingService.createBookings(request));
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> downloadTicket(@PathVariable Long id) {
        byte[] pdf = bookingService.generateTicketPdf(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=booking-" + id + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @PostMapping("/cancel")
    public ResponseEntity<String> cancelBooking(@RequestParam Long bookingId) {
        return ResponseEntity.ok(bookingService.cancelBooking(bookingId));
    }

    @GetMapping("/history")
    public ResponseEntity<List<Booking>> getBookings(@RequestParam Long userId) {
        return ResponseEntity.ok(bookingService.getUserBookings(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Booking> getBookingById(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.getBookingById(id));
    }

    @GetMapping("/multiple")
    public ResponseEntity<List<Booking>> getBookingsByIds(@RequestParam List<Long> ids) {
        return ResponseEntity.ok(bookingService.getBookingsByIds(ids));
    }
}

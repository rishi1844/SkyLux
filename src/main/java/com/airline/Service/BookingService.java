package com.airline.Service;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.airline.Entity.Booking;
import com.airline.Entity.BookingStatus;
import com.airline.Entity.Passenger;
import com.airline.Entity.SeatEntity;
import com.airline.Entity.SeatStatus;
import com.airline.Repository.BookingRepo;
import com.airline.Repository.SeatRepo;
import com.airline.dto.BookingRequest;
import com.airline.dto.PassengerRequest;
import com.airline.exception.AppException;
import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;

@Service
public class BookingService {

    private static final DateTimeFormatter DISPLAY_DATE_TIME = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

    private final BookingRepo bookingRepository;
    private final SeatRepo seatRepository;

    public BookingService(BookingRepo bookingRepository, SeatRepo seatRepository) {
        this.bookingRepository = bookingRepository;
        this.seatRepository = seatRepository;
    }

    @Transactional
    public Booking createBooking(Long seatId, Long userId) {
        SeatEntity seat = seatRepository.findById(seatId)
                .orElseThrow(() -> new AppException("Seat not found."));

        if (seat.getStatus() != SeatStatus.LOCKED) {
            throw new AppException("Seat is not locked. Please lock it first.");
        }

        Booking booking = new Booking();
        booking.setUserId(userId);
        booking.setSeats(List.of(seat));
        booking.setFlight(seat.getFlight());
        booking.setStatus(BookingStatus.PENDING);

        Passenger passenger = new Passenger();
        passenger.setFullName("Traveler");
        passenger.setAge(18);
        passenger.setPhone("9999999999");
        booking.setPassengers(List.of(passenger));

        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking createBookings(BookingRequest request) {
        if (request.getSeatIds().size() != request.getPassengers().size()) {
            throw new AppException("Passenger count must match selected seats.");
        }

        List<SeatEntity> seats = seatRepository.findAllById(request.getSeatIds());
        if (seats.size() != request.getSeatIds().size()) {
            throw new AppException("One or more selected seats no longer exist.");
        }

        SeatEntity firstSeat = seats.getFirst();
        if (seats.stream().anyMatch(seat -> !seat.getFlight().getId().equals(firstSeat.getFlight().getId()))) {
            throw new AppException("Selected seats must belong to the same flight.");
        }

        List<String> unavailableSeats = seats.stream()
                .filter(seat -> seat.getStatus() != SeatStatus.LOCKED)
                .map(SeatEntity::getSeatNumber)
                .toList();
        if (!unavailableSeats.isEmpty()) {
            throw new AppException("These seats must be locked before booking: " + String.join(", ", unavailableSeats));
        }

        Booking booking = new Booking();
        booking.setUserId(request.getUserId());
        booking.setSeats(new ArrayList<>(seats));
        booking.setFlight(firstSeat.getFlight());
        booking.setStatus(BookingStatus.PENDING);

        List<Passenger> passengers = new ArrayList<>();
        for (PassengerRequest passengerRequest : request.getPassengers()) {
            Passenger passenger = new Passenger();
            passenger.setFullName(passengerRequest.getFullName().trim());
            passenger.setAge(passengerRequest.getAge());
            passenger.setPhone(passengerRequest.getPhone().trim());
            passengers.add(passenger);
        }
        booking.setPassengers(passengers);

        return bookingRepository.save(booking);
    }

    @Transactional
    public String cancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException("Booking not found."));

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new AppException("Booking already cancelled.");
        }

        booking.setStatus(BookingStatus.CANCELLED);

        for (SeatEntity seat : booking.getSeats()) {
            seat.setStatus(SeatStatus.AVAILABLE);
            seat.setLockTime(null);
            seatRepository.save(seat);
        }

        bookingRepository.save(booking);

        return "Booking cancelled successfully. Refund will be processed in 3-5 business days.";
    }

    public List<Booking> getUserBookings(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public Booking getBookingById(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException("Booking not found."));
    }

    public List<Booking> getBookingsByIds(List<Long> bookingIds) {
        return bookingRepository.findAllById(bookingIds);
    }

    public byte[] generateTicketPdf(Long bookingId) {
        Booking booking = getBookingById(bookingId);
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document();
            PdfWriter.getInstance(document, baos);
            document.open();

            Font heading = new Font(Font.HELVETICA, 18, Font.BOLD);
            Font subHeading = new Font(Font.HELVETICA, 13, Font.BOLD);
            Font normal = new Font(Font.HELVETICA, 10);

            document.add(new Paragraph("SkyBook Ticket", heading));
            document.add(new Paragraph("Booking ID: " + booking.getId(), normal));
            document.add(new Paragraph("Generated On: " + DISPLAY_DATE_TIME.format(java.time.LocalDateTime.now()), normal));
            document.add(new Paragraph("Status: " + booking.getStatus(), normal));
            document.add(new Paragraph(" "));

            document.add(new Paragraph("Flight Details", subHeading));
            document.add(new Paragraph("Flight: " + booking.getFlight().getFlightNumber() + " - " + booking.getFlight().getAirline(), normal));
            document.add(new Paragraph("Route: " + booking.getFlight().getSource() + " -> " + booking.getFlight().getDestination(), normal));
            document.add(new Paragraph("Departure: " + DISPLAY_DATE_TIME.format(booking.getFlight().getDepartureTime()), normal));
            document.add(new Paragraph("Arrival: " + DISPLAY_DATE_TIME.format(booking.getFlight().getArrivalTime()), normal));
            document.add(new Paragraph("Booking Time: " + DISPLAY_DATE_TIME.format(booking.getCreatedAt()), normal));
            document.add(new Paragraph("Seats: " + booking.getSeats().stream().map(SeatEntity::getSeatNumber).toList(), normal));
            document.add(new Paragraph(" "));

            document.add(new Paragraph("Passenger Details", subHeading));
            PdfPTable passengerTable = new PdfPTable(3);
            passengerTable.setWidthPercentage(100);
            passengerTable.setSpacingBefore(8f);
            passengerTable.addCell(headerCell("Passenger"));
            passengerTable.addCell(headerCell("Age"));
            passengerTable.addCell(headerCell("Mobile"));

            for (Passenger passenger : booking.getPassengers()) {
                passengerTable.addCell(bodyCell(passenger.getFullName()));
                passengerTable.addCell(bodyCell(String.valueOf(passenger.getAge())));
                passengerTable.addCell(bodyCell(passenger.getPhone()));
            }

            document.add(passengerTable);
            document.add(new Paragraph(" "));
            document.add(new Paragraph("Total passengers: " + booking.getPassengers().size(), normal));

            if (booking.getFlight().getPrice() != null) {
                long totalAmount = Math.round(booking.getFlight().getPrice() * booking.getPassengers().size() * 1.18);
                document.add(new Paragraph("Estimated fare paid: INR " + totalAmount, normal));
            }

            document.close();
            return baos.toByteArray();
        } catch (Exception ex) {
            throw new AppException("Unable to generate ticket PDF.", ex);
        }
    }

    private PdfPCell headerCell(String value) {
        PdfPCell cell = new PdfPCell(new Paragraph(value, new Font(Font.HELVETICA, 10, Font.BOLD)));
        cell.setPadding(6f);
        return cell;
    }

    private PdfPCell bodyCell(String value) {
        PdfPCell cell = new PdfPCell(new Paragraph(value, new Font(Font.HELVETICA, 10)));
        cell.setPadding(6f);
        return cell;
    }
}

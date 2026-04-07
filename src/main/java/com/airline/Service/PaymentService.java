package com.airline.Service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.airline.Entity.Booking;
import com.airline.Entity.BookingStatus;
import com.airline.Entity.Payment;
import com.airline.Entity.SeatEntity;
import com.airline.Entity.SeatStatus;
import com.airline.Repository.BookingRepo;
import com.airline.Repository.PaymentRepo;
import com.airline.Repository.SeatRepo;
import com.airline.dto.PaymentRequest;
import com.airline.exception.AppException;

@Service
public class PaymentService {

    private final BookingRepo bookingRepository;
    private final SeatRepo seatRepository;
    private final PaymentRepo paymentRepository;

    public PaymentService(BookingRepo bookingRepository, SeatRepo seatRepository, PaymentRepo paymentRepository) {
        this.bookingRepository = bookingRepository;
        this.seatRepository = seatRepository;
        this.paymentRepository = paymentRepository;
    }

    @Transactional
    public String makePayment(Long bookingId, String paymentMethod) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException("Booking not found."));

        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            throw new AppException("Booking already paid.");
        }

        booking.setStatus(BookingStatus.CONFIRMED);

        for (SeatEntity seat : booking.getSeats()) {
            seat.setStatus(SeatStatus.BOOKED);
            seat.setLockTime(null);
            seatRepository.save(seat);
        }
        bookingRepository.save(booking);

        Payment payment = new Payment();
        payment.setBookingId(bookingId);
        payment.setStatus("SUCCESS");
        payment.setPaymentMethod(resolvePaymentMethod(paymentMethod));
        paymentRepository.save(payment);

        return "Payment successful. Booking confirmed.";
    }

    @Transactional
    public String makePaymentForBookings(PaymentRequest request) {
        List<Booking> bookings = bookingRepository.findAllById(request.getBookingIds());
        if (bookings.size() != request.getBookingIds().size()) {
            throw new AppException("One or more bookings were not found.");
        }

        for (Booking booking : bookings) {
            if (booking.getStatus() == BookingStatus.CONFIRMED) {
                throw new AppException("Booking " + booking.getId() + " is already paid.");
            }
        }

        for (Booking booking : bookings) {
            booking.setStatus(BookingStatus.CONFIRMED);
            for (SeatEntity seat : booking.getSeats()) {
                seat.setStatus(SeatStatus.BOOKED);
                seat.setLockTime(null);
                seatRepository.save(seat);
            }
            bookingRepository.save(booking);

            Payment payment = new Payment();
            payment.setBookingId(booking.getId());
            payment.setStatus("SUCCESS");
            payment.setPaymentMethod(resolvePaymentMethod(request.getPaymentMethod()));
            paymentRepository.save(payment);
        }

        return "Payment successful for " + bookings.size() + " ticket(s).";
    }

    private String resolvePaymentMethod(String paymentMethod) {
        if (paymentMethod == null || paymentMethod.isBlank()) {
            return "CARD";
        }
        return paymentMethod.trim().toUpperCase();
    }
}

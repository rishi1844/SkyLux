package com.airline.Service;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.airline.Entity.SeatEntity;
import com.airline.Entity.SeatStatus;
import com.airline.Repository.SeatRepo;
import com.airline.exception.AppException;

@Service
public class SeatService {

    private final SeatRepo seatRepository;

    public SeatService(SeatRepo seatRepository) {
        this.seatRepository = seatRepository;
    }

    public SeatEntity lockSeat(Long seatId) {
        SeatEntity seat = seatRepository.findById(seatId)
                .orElseThrow(() -> new AppException("Seat not found."));

        validateSeatAvailabilityForLock(seat);
        seat.setStatus(SeatStatus.LOCKED);
        seat.setLockTime(LocalDateTime.now());

        return seatRepository.save(seat);
    }

    @Transactional
    public List<SeatEntity> lockSeats(List<Long> seatIds) {
        List<SeatEntity> seats = seatRepository.findAllById(seatIds);
        if (seats.size() != seatIds.size()) {
            throw new AppException("One or more seats not found.");
        }

        for (SeatEntity seat : seats) {
            validateSeatAvailabilityForLock(seat);
            seat.setStatus(SeatStatus.LOCKED);
            seat.setLockTime(LocalDateTime.now());
        }

        return seatRepository.saveAll(seats);
    }

    @Transactional
    public List<SeatEntity> releaseSeats(List<Long> seatIds) {
        List<SeatEntity> seats = seatRepository.findAllById(seatIds);
        if (seats.isEmpty()) {
            return List.of();
        }

        for (SeatEntity seat : seats) {
            if (seat.getStatus() == SeatStatus.BOOKED) {
                continue;
            }
            seat.setStatus(SeatStatus.AVAILABLE);
            seat.setLockTime(null);
        }

        return seatRepository.saveAll(seats);
    }

    public List<SeatEntity> getSeatsByFlight(Long flightId) {
        return seatRepository.findByFlightId(flightId);
    }

    private void validateSeatAvailabilityForLock(SeatEntity seat) {
        if (seat.getStatus() == SeatStatus.BOOKED) {
            throw new AppException("Seat " + seat.getSeatNumber() + " is already booked.");
        }

        if (seat.getStatus() == SeatStatus.LOCKED && seat.getLockTime() != null) {
            if (seat.getLockTime().plusMinutes(5).isBefore(LocalDateTime.now())) {
                seat.setStatus(SeatStatus.AVAILABLE);
                seat.setLockTime(null);
            } else {
                throw new AppException("Seat " + seat.getSeatNumber() + " is temporarily locked.");
            }
        }
    }
}

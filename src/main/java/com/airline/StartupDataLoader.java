package com.airline;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import com.airline.Entity.FlightEntity;
import com.airline.Entity.SeatEntity;
import com.airline.Entity.SeatStatus;
import com.airline.Repository.BookingRepo;
import com.airline.Repository.FlightRepo;
import com.airline.Repository.SeatRepo;

@Component
public class StartupDataLoader implements CommandLineRunner {

    private final FlightRepo flightRepo;
    private final SeatRepo seatRepo;
    private final BookingRepo bookingRepo;

    public StartupDataLoader(FlightRepo flightRepo, SeatRepo seatRepo, BookingRepo bookingRepo) {
        this.flightRepo = flightRepo;
        this.seatRepo = seatRepo;
        this.bookingRepo = bookingRepo;
    }

    @Override
    public void run(String... args) throws Exception {
        // Re-seed if data is missing or has old format (no airline field)
        boolean needsReseed = flightRepo.count() == 0 ||
                (flightRepo.count() > 0 && flightRepo.findAll().get(0).getAirline() == null);

        if (!needsReseed) return;

        // Clear old data in dependency order
        bookingRepo.deleteAll();
        seatRepo.deleteAll();
        flightRepo.deleteAll();

        LocalDateTime tomorrow = LocalDateTime.now().plusDays(1);
        LocalDateTime dayAfter = LocalDateTime.now().plusDays(2);
        LocalDateTime threeDays = LocalDateTime.now().plusDays(3);

        List<FlightEntity> flights = new ArrayList<>();

        // DEL → BOM
        flights.add(build("6E-201", "IndiGo", "DEL", "BOM",
                tomorrow.withHour(6).withMinute(0), tomorrow.withHour(8).withMinute(10), 4999.0));
        flights.add(build("AI-101", "Air India", "DEL", "BOM",
                tomorrow.withHour(10).withMinute(30), tomorrow.withHour(12).withMinute(45), 7500.0));
        flights.add(build("SG-301", "SpiceJet", "DEL", "BOM",
                dayAfter.withHour(14).withMinute(0), dayAfter.withHour(16).withMinute(15), 3999.0));

        // BOM → DEL
        flights.add(build("6E-202", "IndiGo", "BOM", "DEL",
                tomorrow.withHour(9).withMinute(0), tomorrow.withHour(11).withMinute(20), 5199.0));
        flights.add(build("AI-102", "Air India", "BOM", "DEL",
                dayAfter.withHour(15).withMinute(0), dayAfter.withHour(17).withMinute(20), 7200.0));

        // DEL → BLR
        flights.add(build("UK-401", "Vistara", "DEL", "BLR",
                tomorrow.withHour(7).withMinute(0), tomorrow.withHour(9).withMinute(40), 6800.0));
        flights.add(build("6E-402", "IndiGo", "DEL", "BLR",
                dayAfter.withHour(11).withMinute(0), dayAfter.withHour(13).withMinute(45), 4500.0));

        // BLR → DEL
        flights.add(build("UK-403", "Vistara", "BLR", "DEL",
                tomorrow.withHour(16).withMinute(0), tomorrow.withHour(18).withMinute(45), 6500.0));

        // BLR → MAA
        flights.add(build("6E-501", "IndiGo", "BLR", "MAA",
                tomorrow.withHour(11).withMinute(0), tomorrow.withHour(12).withMinute(5), 2500.0));
        flights.add(build("AI-502", "Air India", "BLR", "MAA",
                dayAfter.withHour(8).withMinute(0), dayAfter.withHour(9).withMinute(10), 3200.0));

        // DEL → HYD
        flights.add(build("UK-601", "Vistara", "DEL", "HYD",
                tomorrow.withHour(13).withMinute(0), tomorrow.withHour(15).withMinute(20), 5800.0));
        flights.add(build("SG-602", "SpiceJet", "DEL", "HYD",
                threeDays.withHour(8).withMinute(30), threeDays.withHour(10).withMinute(50), 4100.0));

        // DEL → MAA
        flights.add(build("SG-701", "SpiceJet", "DEL", "MAA",
                tomorrow.withHour(16).withMinute(0), tomorrow.withHour(18).withMinute(30), 5200.0));

        // BOM → BLR
        flights.add(build("AI-801", "Air India", "BOM", "BLR",
                dayAfter.withHour(7).withMinute(0), dayAfter.withHour(8).withMinute(30), 4800.0));

        // HYD → BOM
        flights.add(build("6E-901", "IndiGo", "HYD", "BOM",
                tomorrow.withHour(9).withMinute(0), tomorrow.withHour(11).withMinute(0), 4200.0));

        List<FlightEntity> saved = flightRepo.saveAll(flights);

        // Create seats for each flight: 5 rows × 6 cols = 30 seats
        List<SeatEntity> allSeats = new ArrayList<>();
        String[] cols = {"A", "B", "C", "D", "E", "F"};
        for (FlightEntity f : saved) {
            for (int row = 1; row <= 5; row++) {
                for (String col : cols) {
                    SeatEntity seat = new SeatEntity();
                    seat.setSeatNumber(row + col);
                    seat.setStatus(SeatStatus.AVAILABLE);
                    seat.setFlight(f);
                    allSeats.add(seat);
                }
            }
        }
        seatRepo.saveAll(allSeats);

        System.out.println("✅ Seeded " + saved.size() + " flights with " + allSeats.size() + " seats.");
    }

    private FlightEntity build(String number, String airline, String src, String dst,
                                LocalDateTime dep, LocalDateTime arr, Double price) {
        FlightEntity f = new FlightEntity();
        f.setFlightNumber(number);
        f.setAirline(airline);
        f.setSource(src);
        f.setDestination(dst);
        f.setDepartureTime(dep);
        f.setArrivalTime(arr);
        f.setTotalSeats(30);
        f.setPrice(price);
        return f;
    }
}

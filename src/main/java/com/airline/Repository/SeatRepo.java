package com.airline.Repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.airline.Entity.SeatEntity;

@Repository
public interface SeatRepo extends JpaRepository<SeatEntity, Long> {
    List<SeatEntity> findByFlightId(Long flightId);
}
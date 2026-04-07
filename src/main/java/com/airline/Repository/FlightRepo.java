package com.airline.Repository;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.airline.Entity.FlightEntity;

@Repository
public interface FlightRepo extends JpaRepository<FlightEntity, Long> {

    List<FlightEntity> findBySourceAndDestination(String source, String destination);

    @Query("SELECT f FROM FlightEntity f WHERE UPPER(f.source) = UPPER(:source) AND UPPER(f.destination) = UPPER(:destination)")
    List<FlightEntity> findBySourceAndDestinationIgnoreCase(
            @Param("source") String source,
            @Param("destination") String destination);

    List<FlightEntity> findBySourceAndDestinationIgnoreCaseAndDepartureTimeBetween(
            String source,
            String destination,
            LocalDateTime from,
            LocalDateTime to);
}
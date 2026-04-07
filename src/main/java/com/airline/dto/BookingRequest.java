package com.airline.dto;

import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookingRequest {
    @NotEmpty(message = "Select at least one seat.")
    private List<Long> seatIds;

    @NotNull(message = "User id is required.")
    private Long userId;

    @Valid
    @NotEmpty(message = "Add at least one passenger.")
    private List<PassengerRequest> passengers;
}

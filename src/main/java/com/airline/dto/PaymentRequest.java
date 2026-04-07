package com.airline.dto;

import java.util.List;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

@Data
public class PaymentRequest {
    @NotEmpty(message = "No bookings selected for payment.")
    private List<Long> bookingIds;

    @NotBlank(message = "Payment method is required.")
    private String paymentMethod;
}

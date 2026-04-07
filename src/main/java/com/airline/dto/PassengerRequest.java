package com.airline.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class PassengerRequest {
    @NotBlank(message = "Passenger name is required.")
    @Size(max = 100, message = "Passenger name must be under 100 characters.")
    private String fullName;

    @NotNull(message = "Passenger age is required.")
    @Min(value = 1, message = "Passenger age must be at least 1.")
    @Max(value = 120, message = "Passenger age must be less than 121.")
    private Integer age;

    @NotBlank(message = "Passenger mobile number is required.")
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit mobile number.")
    private String phone;
}

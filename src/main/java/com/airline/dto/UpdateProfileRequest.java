package com.airline.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileRequest {
    @NotNull(message = "User id is required.")
    private Long userId;

    @NotBlank(message = "Full name is required.")
    @Size(max = 100, message = "Full name must be under 100 characters.")
    private String fullName;

    @NotBlank(message = "Email is required.")
    @Email(message = "Enter a valid email address.")
    private String email;

    @NotBlank(message = "Mobile number is required.")
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit mobile number.")
    private String phone;

    @NotNull(message = "Age is required.")
    @Min(value = 1, message = "Age must be at least 1.")
    @Max(value = 120, message = "Age must be less than 121.")
    private Integer age;
}

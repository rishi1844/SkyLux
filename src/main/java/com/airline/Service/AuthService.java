package com.airline.Service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.airline.Entity.User;
import com.airline.Repository.UserRepo;
import com.airline.dto.AuthRequest;
import com.airline.dto.AuthResponse;
import com.airline.dto.ForgotPasswordRequest;
import com.airline.dto.OtpRequest;
import com.airline.dto.OtpResponse;
import com.airline.dto.RegisterRequest;
import com.airline.dto.UpdateProfileRequest;
import com.airline.exception.AppException;

@Service
public class AuthService {

    private final UserRepo userRepo;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;
    private final OtpService otpService;

    public AuthService(UserRepo userRepo, JwtUtil jwtUtil, PasswordEncoder passwordEncoder, OtpService otpService) {
        this.userRepo = userRepo;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
        this.otpService = otpService;
    }

    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());
        if (userRepo.existsByEmail(normalizedEmail)) {
            throw new AppException("Email already in use.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(normalizePhone(request.getPhone()));
        user.setAge(request.getAge());
        user = userRepo.save(user);

        return buildResponse(user);
    }

    public AuthResponse login(AuthRequest request) {
        User user = userRepo.findByEmail(normalizeEmail(request.getEmail()))
                .orElseThrow(() -> new AppException("Wrong credentials (email or password)"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new AppException("Wrong credentials (email or password)");
        }

        return buildResponse(user);
    }

    public OtpResponse requestPasswordResetOtp(OtpRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());
        userRepo.findByEmail(normalizedEmail)
                .orElseThrow(() -> new AppException("No account found with that email."));

        return otpService.issueOtp(normalizedEmail);
    }

    public String resetPassword(ForgotPasswordRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());
        User user = userRepo.findByEmail(normalizedEmail)
                .orElseThrow(() -> new AppException("No account found with that email."));

        if (!otpService.verifyOtp(normalizedEmail, request.getOtp())) {
            throw new AppException("Invalid or expired OTP.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepo.save(user);

        return "Password updated successfully. Please sign in with your new password.";
    }

    public AuthResponse updateProfile(UpdateProfileRequest request) {
        User user = userRepo.findById(request.getUserId())
                .orElseThrow(() -> new AppException("User not found."));

        String normalizedEmail = normalizeEmail(request.getEmail());
        if (!user.getEmail().equalsIgnoreCase(normalizedEmail) && userRepo.existsByEmail(normalizedEmail)) {
            throw new AppException("Email is already in use.");
        }

        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPhone(normalizePhone(request.getPhone()));
        user.setAge(request.getAge());
        userRepo.save(user);

        return buildResponse(user);
    }

    public AuthResponse getProfile(Long userId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new AppException("User not found."));
        return buildResponse(user);
    }

    private AuthResponse buildResponse(User user) {
        AuthResponse response = new AuthResponse();
        response.setToken(jwtUtil.generateToken(user.getEmail()));
        response.setUserId(user.getId());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setPhone(user.getPhone());
        response.setAge(user.getAge());
        return response;
    }

    private String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase();
    }

    private String normalizePhone(String phone) {
        if (phone == null || phone.isBlank()) {
            return null;
        }
        return phone.trim();
    }
}

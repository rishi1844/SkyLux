package com.airline.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.airline.dto.OtpResponse;

@Service
public class OtpService {

    private final SecureRandom secureRandom = new SecureRandom();
    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();

    @Value("${app.otp.expiry-minutes:10}")
    private long otpExpiryMinutes;

    public OtpResponse issueOtp(String email) {
        String otp = String.format("%06d", secureRandom.nextInt(1_000_000));
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(otpExpiryMinutes);
        otpStore.put(email, new OtpEntry(otp, expiresAt));

        return new OtpResponse(
                "OTP generated successfully. Use the code below in local demo mode.",
                expiresAt,
                otp);
    }

    public boolean verifyOtp(String email, String otp) {
        OtpEntry entry = otpStore.get(email);
        if (entry == null) {
            return false;
        }
        if (entry.expiresAt().isBefore(LocalDateTime.now())) {
            otpStore.remove(email);
            return false;
        }
        boolean matches = entry.code().equals(otp);
        if (matches) {
            otpStore.remove(email);
        }
        return matches;
    }

    private record OtpEntry(String code, LocalDateTime expiresAt) {
    }
}

package com.airline.Controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.airline.Service.PaymentService;
import com.airline.dto.PaymentRequest;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/payment")
public class PaymentContoller {

    private final PaymentService paymentService;

    public PaymentContoller(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/pay")
    public String pay(@RequestParam Long bookingId, @RequestParam(required = false) String paymentMethod) {
        return paymentService.makePayment(bookingId, paymentMethod);
    }

    @PostMapping("/pay-multiple")
    public String payMultiple(@Valid @RequestBody PaymentRequest request) {
        return paymentService.makePaymentForBookings(request);
    }
}

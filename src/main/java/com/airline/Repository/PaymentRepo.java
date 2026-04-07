package com.airline.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.airline.Entity.Payment;

@Repository
public interface PaymentRepo extends JpaRepository<Payment, Long> {
}

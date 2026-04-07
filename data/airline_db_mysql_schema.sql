CREATE DATABASE IF NOT EXISTS airline_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE airline_db;

CREATE TABLE IF NOT EXISTS app_user (
  id BIGINT NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(255),
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255),
  phone VARCHAR(255),
  age INT,
  role VARCHAR(255) DEFAULT 'USER',
  PRIMARY KEY (id),
  UNIQUE KEY uk_app_user_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS flight_entity (
  id BIGINT NOT NULL AUTO_INCREMENT,
  flight_number VARCHAR(255),
  airline VARCHAR(255),
  source VARCHAR(255),
  destination VARCHAR(255),
  departure_time DATETIME(6),
  arrival_time DATETIME(6),
  total_seats INT NOT NULL,
  price DOUBLE,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS booking (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id BIGINT,
  status VARCHAR(255),
  flight_id BIGINT,
  created_at DATETIME(6),
  PRIMARY KEY (id),
  KEY idx_booking_flight_id (flight_id),
  CONSTRAINT fk_booking_flight
    FOREIGN KEY (flight_id) REFERENCES flight_entity (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS passenger (
  id BIGINT NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(255),
  age INT,
  phone VARCHAR(255),
  booking_id BIGINT,
  PRIMARY KEY (id),
  KEY idx_passenger_booking_id (booking_id),
  CONSTRAINT fk_passenger_booking
    FOREIGN KEY (booking_id) REFERENCES booking (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS payment (
  id BIGINT NOT NULL AUTO_INCREMENT,
  booking_id BIGINT,
  status VARCHAR(255),
  PRIMARY KEY (id),
  KEY idx_payment_booking_id (booking_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS seat_entity (
  id BIGINT NOT NULL AUTO_INCREMENT,
  seat_number VARCHAR(255),
  status VARCHAR(255),
  lock_time DATETIME(6),
  flight_id BIGINT,
  PRIMARY KEY (id),
  KEY idx_seat_entity_flight_id (flight_id),
  CONSTRAINT fk_seat_entity_flight
    FOREIGN KEY (flight_id) REFERENCES flight_entity (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS update_seat (
  id BIGINT NOT NULL AUTO_INCREMENT,
  seat_number VARCHAR(255),
  status VARCHAR(255),
  lock_time DATETIME(6),
  flight_id BIGINT,
  PRIMARY KEY (id),
  KEY idx_update_seat_flight_id (flight_id),
  CONSTRAINT fk_update_seat_flight
    FOREIGN KEY (flight_id) REFERENCES flight_entity (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS booking_seat (
  booking_id BIGINT NOT NULL,
  seat_id BIGINT NOT NULL,
  PRIMARY KEY (booking_id, seat_id),
  KEY idx_booking_seat_seat_id (seat_id),
  CONSTRAINT fk_booking_seat_booking
    FOREIGN KEY (booking_id) REFERENCES booking (id),
  CONSTRAINT fk_booking_seat_seat
    FOREIGN KEY (seat_id) REFERENCES seat_entity (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

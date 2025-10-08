-- MySQL schema
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  card_number VARCHAR(20) UNIQUE NOT NULL,
  pin VARCHAR(10) NOT NULL,
  name VARCHAR(50) NOT NULL,
  balance DECIMAL(10,2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  type ENUM('deposit','withdraw'),
  amount DECIMAL(10,2),
  date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Seed example
INSERT INTO users (card_number, pin, name, balance) VALUES ('1234567890', '1234', 'John Doe', 500.00);


package in.falcon.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private Integer userId;           // ID of the user who placed the order
    private Double amount;            // Amount in INR
    private String razorpayOrderId;   // Order ID from Razorpay
    private String razorpayPaymentId; // Payment ID returned by Razorpay after payment
    private String status;            // PENDING, SUCCESS, FAILED
    private LocalDateTime createdAt = LocalDateTime.now();

    public Payment(Integer userId, Double amount, String razorpayOrderId, String status) {
        this.userId = userId;
        this.amount = amount;
        this.razorpayOrderId = razorpayOrderId;
        this.status = status;
    }
}

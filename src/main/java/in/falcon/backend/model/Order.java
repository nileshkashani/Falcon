package in.falcon.backend.model;

import lombok.Data;
import jakarta.persistence.*;

@Entity
@Data
@Table(name = "orders")
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;  // keep Integer if you want

    @Column(name = "productName")
    private String productName;

    @Column(name = "quantity", nullable = false)
    private int quantity;

    @Column(name = "price", nullable = false)
    private double price;

    @Column(name = "status", nullable = false)
    private String status; // Pending, Shipped, Delivered, etc.

    @Column(name = "userEmail", nullable = false)
    private String userEmail;

    @Column(name = "userId", nullable = false)
    private Integer userId;

    @Column(name = "paymentType", nullable = false)
    private String paymentType; // COD, Online, etc.

    @Column(name = "paymentId")
    private String paymentId; // store payment gateway transaction ID

    @Column(name = "amount")
    private Double amount; // store total amount

    @Column(name = "refundId")
    private String refundId; // store refund transaction ID if cancelled

    @Column(name = "productId")
    private Integer productId;
}

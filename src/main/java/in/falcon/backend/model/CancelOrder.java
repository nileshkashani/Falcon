package in.falcon.backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "cancel_orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CancelOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer orderId; // match Order.id type
        // ID of the order being cancelled
    private Long userId;          // ID of the vendor/user who cancelled
    private String reason;        // Reason for cancellation
    private LocalDateTime cancelledAt;
    private boolean isRefunded;
    private String refundId;      // ID of the refund transaction, if applicable    
}

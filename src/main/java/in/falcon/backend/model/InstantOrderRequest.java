package in.falcon.backend.model;

import lombok.Data;

@Data
public class InstantOrderRequest {
    private Integer userId;
    private Integer productId;
    private int quantity;
    private String paymentType;
    private String userEmail; // ✅ Optional, can also be derived from User
}

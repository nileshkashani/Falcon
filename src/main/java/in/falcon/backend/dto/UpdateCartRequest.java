package in.falcon.backend.dto;

public class UpdateCartRequest {
    private Integer userId;
    private Integer quantity;

    // getters and setters
    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
}

package in.falcon.backend.controller;

import org.json.JSONObject; // already in your imports

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import in.falcon.backend.model.Order;
import in.falcon.backend.model.User;
import in.falcon.backend.service.OrderService;
import in.falcon.backend.service.UserService;
import in.falcon.backend.model.CancelOrder;
import in.falcon.backend.repository.CancelOrderRepository;
import in.falcon.backend.repository.OrderRepository;
import com.razorpay.RazorpayClient;
import com.razorpay.Refund;
import in.falcon.backend.repository.ProductRepository;
import com.razorpay.Payment;

@RestController
@RequestMapping("/orders")
@CrossOrigin(origins = "http://localhost:5173")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private CancelOrderRepository cancelOrderRepository;

    @Autowired
    private OrderRepository orderRepository;

    @GetMapping("/user/{userId}")
    public List<Order> getOrdersByUserId(@PathVariable Integer userId) {
        return orderService.getOrdersByUserId(userId);
    }

    @GetMapping("/{id}")
    public Order getOrderById(@PathVariable Integer id) {
        return orderService.getOrderById(id);
    }

    @PostMapping
    public Order createOrder(@RequestBody Order order) {
        return orderService.saveOrder(order);
    }

    @PutMapping("/{id}")
    public Order updateOrder(@PathVariable Integer id, @RequestBody Order order) {
        Order existingOrder = orderService.getOrderById(id);
        if (existingOrder != null) {
            order.setId(id);
            return orderService.saveOrder(order);
        }
        return null;
    }

    @DeleteMapping("/{id}")
    public void deleteOrder(@PathVariable Integer id) {
        orderService.deleteOrder(id);
    }

    // ✅ Delivery details
    // ✅ Delivery details
    @GetMapping("/{orderId}/delivery-details")
    public ResponseEntity<?> getDeliveryDetails(@PathVariable Integer orderId) {
        Optional<Order> orderOpt = orderService.getOrderOptionalById(orderId);
        if (orderOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Order not found");
        }

        Order order = orderOpt.get();

        Optional<User> buyerOpt = orderService.getUserByIdOptional(order.getUserId());
        if (buyerOpt.isEmpty()) {
            return ResponseEntity.status(404).body("User not found");
        }
        User buyer = buyerOpt.get();

        Map<String, Object> response = new HashMap<>();
        response.put("order", order);
        response.put("buyer", buyer);

        // 🔑 If the order is cancelled, fetch cancellation details
        if ("CANCELLED".equalsIgnoreCase(order.getStatus())) {
            CancelOrder cancelOrder = cancelOrderRepository.findByOrderId(order.getId()).orElse(null);
            if (cancelOrder != null) {
                Map<String, Object> cancellation = new HashMap<>();
                cancellation.put("reason", cancelOrder.getReason());
                cancellation.put("timestamp", cancelOrder.getCancelledAt());
                cancellation.put("status", "CANCELLED");

                // Payment details (for ONLINE payments)
                cancellation.put("paymentId", order.getPaymentId());
                cancellation.put("amount", order.getAmount());
                cancellation.put("refundId", cancelOrder.getRefundId());

                response.put("cancellation", cancellation);
            }
        }

        return ResponseEntity.ok(response);
    }

    @PostMapping("/cancel")
    public ResponseEntity<?> cancelOrder(@RequestBody CancelOrder cancelOrderRequest) {
        Optional<Order> optionalOrder = orderRepository.findById(cancelOrderRequest.getOrderId());
        if (!optionalOrder.isPresent()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Order not found with ID: " + cancelOrderRequest.getOrderId()));
        }

        Order order = optionalOrder.get();
        Map<String, Object> response = new HashMap<>();
        String refundId = null;

        try {
            // If payment type is ONLINE, attempt refund
            if ("ONLINE".equalsIgnoreCase(order.getPaymentType()) && order.getPaymentId() != null) {
                refundId = processRefund(order, cancelOrderRequest.getReason());

                // Add refund details to response if refund was successful
                if (refundId != null) {
                    response.put("refundId", refundId);
                }
            }

            // Update order as cancelled
            order.setStatus("CANCELLED");
            orderRepository.save(order);

            // Save cancellation record
            CancelOrder cancelOrder = new CancelOrder();
            cancelOrder.setOrderId(order.getId());
            cancelOrder.setUserId(cancelOrderRequest.getUserId()); // Fixed syntax error
            cancelOrder.setReason(cancelOrderRequest.getReason());
            cancelOrder.setCancelledAt(LocalDateTime.now());
            cancelOrder.setRefundId(refundId); // may stay null if refund failed
            cancelOrderRepository.save(cancelOrder);

            // Response
            response.put("orderId", order.getId());
            response.put("status", order.getStatus());
            response.put("cancelReason", cancelOrderRequest.getReason());
            response.put("message", "Order cancelled successfully");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Error cancelling order: " + e.getMessage()));
        }
    }

    private String processRefund(Order order, String reason) {
        String refundId = null;
        try {
            RazorpayClient razorpay = new RazorpayClient("rzp_test_R7Bts5yVISPAq8", "GbNnvRWNRW30kgfhpDD6HZNK");

            JSONObject refundRequest = new JSONObject();
            refundRequest.put("payment_id", order.getPaymentId()); // Make sure this is correct
            refundRequest.put("amount", (int) (order.getAmount() * 100)); // paise
            refundRequest.put("speed", "normal");

            JSONObject notes = new JSONObject();
            notes.put("reason", reason);
            refundRequest.put("notes", notes);
            refundRequest.put("receipt", "Receipt-" + order.getId());

            System.out.println("➡️ Sending refund request: " + refundRequest);

            Refund refund = razorpay.payments.refund(refundRequest);

            if (refund != null) {
                refundId = refund.get("id");
                System.out.println("✅ Refund success: " + refund.toString());
            } else {
                System.out.println("❌ Refund failed: Razorpay returned null");
            }
        } catch (Exception e) {
            System.err.println("❌ Refund exception: ");
            e.printStackTrace();
        }
        return refundId;
    }

    @PostMapping("/instant")
    public ResponseEntity<Map<String, Object>> placeInstantOrder(
            @RequestBody in.falcon.backend.model.InstantOrderRequest req) {
        try {
            // ✅ Fetch user
            User user = userService.getUserById(req.getUserId());
            if (user == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "User not found"));
            }

            // ✅ Fetch product
            var productOpt = productRepository.findById(req.getProductId());
            if (productOpt.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Product not found"));
            }
            var product = productOpt.get();

            // ✅ Calculate total
            double totalAmount = product.getPrice() * req.getQuantity();

            // ✅ Create new order
            Order order = new Order();
            order.setUserId(user.getId());
            order.setUserEmail(req.getUserEmail());
            order.setStatus("Pending"); // keep same style as checkout
            order.setPaymentType(req.getPaymentType() != null ? req.getPaymentType() : "COD");
            order.setAmount(totalAmount);
            order.setQuantity(req.getQuantity());
            order.setProductName(product.getName()); // ✅ so not-null error won't happen
            order.setPrice(product.getPrice());
            order.setUserEmail(user.getEmail());
            orderRepository.save(order);

            // ✅ Response similar to checkout/{userId}
            return ResponseEntity.ok(Map.of(
                    "message", "order placed successfully",
                    "orderId", order.getId(),
                    "paymentType", order.getPaymentType(),
                    "status", order.getStatus(),
                    "amount", order.getAmount()));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Failed to place instant order: " + e.getMessage()));
        }
    }
}
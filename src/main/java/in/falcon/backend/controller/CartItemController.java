package in.falcon.backend.controller;

import in.falcon.backend.dto.UpdateCartRequest;
import in.falcon.backend.model.CartItem;
import in.falcon.backend.service.CartItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import java.util.Optional;
import in.falcon.backend.repository.CartItemRepository;
import java.util.List;
import java.util.Map;
import in.falcon.backend.service.OrderService;
import in.falcon.backend.model.User;
import in.falcon.backend.repository.UserRepository;
import in.falcon.backend.model.Order;

@RestController
@RequestMapping("/cart")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true") // React frontend URL
public class CartItemController {

    @Autowired
    private CartItemService cartItemService;

    // ✅ Add product to cart via JSON body

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private OrderService orderService;

    @Autowired
    private UserRepository userRepository;



    @PostMapping("/add")
    public ResponseEntity<?> addToCart(@RequestBody Map<String, Object> payload) {
        try {
            Integer userId = ((Number) payload.get("userId")).intValue();
            Integer productId = ((Number) payload.get("productId")).intValue();
            int quantity = payload.get("quantity") != null ? ((Number) payload.get("quantity")).intValue() : 1;

            String result = cartItemService.addToCart(userId, productId, quantity);
            if (result.equals("Product added to cart successfully")) {
                return ResponseEntity.ok(result);
            } else {
                return ResponseEntity.badRequest().body(result);
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid request body: " + e.getMessage());
        }
    }

    // ✅ Get user's cart items via path variable
    @GetMapping("/get/{userId}")
    public ResponseEntity<?> getCartItems(@PathVariable Integer userId) {
        List<CartItem> cartItems = cartItemService.getCartItems(userId);
        if (cartItems.isEmpty()) {
            return ResponseEntity.status(404).body("No cart items found for user");
        }
        return ResponseEntity.ok(cartItems);
    }

    // Update quantity of a cart item
    @PutMapping("/update/{cartItemId}")
    public ResponseEntity<String> updateCartItemQuantity(
            @PathVariable Integer cartItemId,
            @RequestBody Map<String, Integer> request) {

        Integer userId = request.get("userId");
        Integer quantity = request.get("quantity");

        if (userId == null || quantity == null) {
            return ResponseEntity.badRequest().body("Missing userId or quantity");
        }

        String result = cartItemService.updateCartItemQuantity(userId, cartItemId, quantity);

        if (result.contains("not found") || result.contains("only update"))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(result);

        return ResponseEntity.ok(result);
    }

    // ✅ Remove item from cart via JSON body
    @DeleteMapping("/remove/{cartItemId}")
    public ResponseEntity<String> removeCartItem(
            @PathVariable Integer cartItemId,
            @RequestParam Integer userId) {

        Optional<CartItem> cartItemOpt = cartItemRepository.findById(cartItemId);
        if (cartItemOpt.isEmpty())
            return ResponseEntity.badRequest().body("Cart item not found");

        CartItem cartItem = cartItemOpt.get();

        cartItemRepository.delete(cartItem);
        return ResponseEntity.ok("Cart item removed");
    }

    @PostMapping("/checkout/{userId}")
    public ResponseEntity<Map<String, Object>> checkout(
            @PathVariable Integer userId,
            @RequestBody Map<String, String> body) {

        String paymentType = body.getOrDefault("paymentType", "COD");

        List<CartItem> cartItems = cartItemService.getCartItems(userId);
        if (cartItems.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Cart is empty"));
        }

        Order order = orderService.createOrder(userId, cartItems, paymentType, "user@example.com");

        cartItemRepository.deleteByUserId(userId);

        return ResponseEntity.ok(Map.of(
                "message", "Order placed successfully",
                "orderId", order.getId(),
                "paymentType", order.getPaymentType(),
                "status", order.getStatus(),
                "amount", order.getAmount()));
    }

}

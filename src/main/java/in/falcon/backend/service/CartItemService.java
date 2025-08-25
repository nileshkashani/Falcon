package in.falcon.backend.service;

import in.falcon.backend.model.CartItem;
import in.falcon.backend.model.Product;
import in.falcon.backend.model.User;
import in.falcon.backend.repository.CartItemRepository;
import in.falcon.backend.repository.ProductRepository;
import in.falcon.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.Optional;

@Service
public class CartItemService {

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    // ✅ Add product to cart
    public String addToCart(Integer userId, Integer productId, int quantity) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty())
            return "User not found";

        Optional<Product> productOpt = productRepository.findById(productId);
        if (productOpt.isEmpty())
            return "Product not found";

        User user = userOpt.get();
        Product product = productOpt.get();

        // Get all existing items (handles duplicates)
        List<CartItem> existingItems = cartItemRepository.findAllByUserAndProduct(user, product);

        if (!existingItems.isEmpty()) {
            // Pick the first one and update quantity
            CartItem cartItem = existingItems.get(0);
            cartItem.setQuantity(cartItem.getQuantity() + quantity);
            cartItemRepository.save(cartItem);

            // Optional: delete duplicates
            for (int i = 1; i < existingItems.size(); i++) {
                cartItemRepository.delete(existingItems.get(i));
            }

        } else {
            CartItem newItem = new CartItem();
            newItem.setUser(user);
            newItem.setProduct(product);
            newItem.setQuantity(quantity);
            newItem.setPrice(Double.valueOf(product.getPrice()));
            cartItemRepository.save(newItem);
        }

        return "Product added to cart successfully";
    }

    // CartItemService.java
    public String updateCartItemQuantity(Integer userId, Integer cartItemId, Integer quantity) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty())
            return "User not found";

        Optional<CartItem> cartItemOpt = cartItemRepository.findById(cartItemId);
        if (cartItemOpt.isEmpty())
            return "Cart item not found";

        CartItem cartItem = cartItemOpt.get();

        cartItem.setQuantity(quantity);
        cartItem.setPrice(cartItem.getProduct().getPrice() * 1.0 * quantity);
        cartItemRepository.save(cartItem);

        return "Quantity and price updated";
    }

    public List<CartItem> getCartItems(Integer userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty())
            return List.of();
        return cartItemRepository.findAllByUser(userOpt.get());
    }

    // ✅ Remove item from cart
    public String removeFromCart(Integer userId, Integer cartItemId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty())
            return "User not found";

        Optional<CartItem> cartItemOpt = cartItemRepository.findById(cartItemId);
        if (cartItemOpt.isEmpty())
            return "Cart item not found";

        CartItem cartItem = cartItemOpt.get();

        if (cartItem.getUser().getId().intValue() != userId) {
            return "You can only remove your own cart items";
        }

        cartItemRepository.delete(cartItem);
        return "Item removed from cart";
    }
}

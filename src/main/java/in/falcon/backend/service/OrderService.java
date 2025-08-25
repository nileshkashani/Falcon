package in.falcon.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import in.falcon.backend.repository.OrderRepository;
import in.falcon.backend.model.CartItem;
import in.falcon.backend.model.Order;
import java.util.List;
import java.util.Optional;
import in.falcon.backend.repository.UserRepository;
import in.falcon.backend.model.User;

@Service
public class OrderService {
    @Autowired
    OrderRepository orderRepository;

    @Autowired
    UserRepository userRepository;

    public List<Order> getOrdersByUserId(Integer userId) {
        return orderRepository.findByUserId(userId);
    }

    public Order getOrderById(Integer id) {
        return orderRepository.findById(id).orElse(null);
    }

    public Order saveOrder(Order order) {
        return orderRepository.save(order);
    }

    public void deleteOrder(Integer id) {
        orderRepository.deleteById(id);
    }

    public Order createOrder(Integer userId, List<CartItem> cartItems, String paymentType, String userEmail) {
        if (userId != null && cartItems != null && !cartItems.isEmpty()) {
            Order firstOrder = null;

            for (CartItem cartItem : cartItems) {
                Order order = new Order();

                // 🔹 User info
                order.setUserId(userId);
                order.setUserEmail(userEmail);

                // 🔹 Product info
                order.setProductName(cartItem.getProduct().getName());
                order.setQuantity(cartItem.getQuantity());
                order.setPrice(cartItem.getProduct().getPrice()); // unit price

                // 🔹 Financial info
                double subtotal = cartItem.getProduct().getPrice() * cartItem.getQuantity();
                order.setAmount(subtotal); // total for this item

                order.setPaymentType(paymentType); // comes from frontend (COD / ONLINE / UPI etc.)
                order.setPaymentId(null); // set only for online payments
                order.setRefundId(null); // set only if refunded

                // 🔹 Status
                order.setStatus("PENDING"); // initial status

                // ✅ Save order
                orderRepository.save(order);

                // Return the first created order (to send back in response)
                if (firstOrder == null) {
                    firstOrder = order;
                }
            }

            return firstOrder;
        }
        return null;
    }

    public Optional<Order> getOrderOptionalById(Integer id) {
        return orderRepository.findById(id);
    }

    public Optional<User> getUserByIdOptional(Integer id) {
        return userRepository.findById(id);
    }

}

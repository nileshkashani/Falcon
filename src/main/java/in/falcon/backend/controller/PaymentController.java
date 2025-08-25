package in.falcon.backend.controller;

import in.falcon.backend.model.Payment;
import in.falcon.backend.service.PaymentService;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.razorpay.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/payment")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    private final String RAZORPAY_KEY = "rzp_test_R7Bts5yVISPAq8";
    private final String RAZORPAY_SECRET = "GbNnvRWNRW30kgfhpDD6HZNK";

    @PostMapping("/create-order")
    public Map<String, Object> createOrder(@RequestBody     Map<String, Object> data) throws RazorpayException {
        Integer userId = ((Number) data.get("userId")).intValue();
        double amount = ((Number) data.get("amount")).doubleValue(); // safe conversion

        RazorpayClient client = new RazorpayClient(RAZORPAY_KEY, RAZORPAY_SECRET);

        Map<String, Object> options = new HashMap<>();
        options.put("amount", (int) (amount * 100)); // amount in paise (integer)
        options.put("currency", "INR");
        options.put("receipt", "order_rcpt_" + System.currentTimeMillis());

        Order order = client.orders.create(new JSONObject(options));

        // Save order in DB
        Payment payment = new Payment(userId, amount, order.get("id"), "PENDING");
        paymentService.createPayment(payment);

        Map<String, Object> response = new HashMap<>();
        response.put("orderId", order.get("id"));
        response.put("amount", amount);
        response.put("currency", "INR");
        response.put("key", RAZORPAY_KEY);

        return response;
    }

    @PostMapping("/verify")
    public String verifyPayment(@RequestBody Map<String, String> data) {
        String orderId = data.get("razorpayOrderId");
        String paymentId = data.get("razorpayPaymentId");
        String status = data.get("status"); // SUCCESS / FAILED

        Payment payment = paymentService.updatePaymentStatus(orderId, paymentId, status);
        if (payment != null)
            return "Payment updated successfully!";
        return "Payment not found!";
    }
}

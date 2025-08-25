package in.falcon.backend.service;

import in.falcon.backend.model.Payment;
import in.falcon.backend.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    public Payment createPayment(Payment payment) {
        return paymentRepository.save(payment);
    }

    public Payment updatePaymentStatus(String razorpayOrderId, String razorpayPaymentId, String status) {
        Payment payment = paymentRepository.findByRazorpayOrderId(razorpayOrderId);
        if (payment != null) {
            payment.setRazorpayPaymentId(razorpayPaymentId);
            payment.setStatus(status);
            return paymentRepository.save(payment);
        }
        return null;
    }
}

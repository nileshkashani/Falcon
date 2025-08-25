package in.falcon.backend.service;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;

@Service
public class OtpService {

    private final JavaMailSender mailSender;
    private final Map<String, String> otpStorage = new HashMap<>();

    @Value("${twilio.accountSid}")
    private String twilioSid;

    @Value("${twilio.authToken}")
    private String twilioAuthToken;

    @Value("${twilio.phoneNumber}")
    private String twilioPhoneNumber;

    public OtpService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    private String normalizeKey(String key) {
        return key.trim().toLowerCase();
    }

    private String generateOtp() {
        return String.valueOf(100000 + new Random().nextInt(900000));
    }

    public boolean sendEmailOtp(String email) {
        String otp = generateOtp();
        otpStorage.put(normalizeKey(email), otp);

        System.out.println("Sending OTP: " + otp + " to email: " + email);
        System.out.println("OTP stored: " + otpStorage.get(normalizeKey(email)));

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("Your OTP Code ");
            message.setText("Your OTP is for logging in to Falcon: " + otp);
            mailSender.send(message);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private String normalizePhoneNumber(String phone) {
        // Remove spaces, dashes, brackets
        phone = phone.replaceAll("[^\\d]", "");

        // Prepend country code if missing (example: India +91)
        if (!phone.startsWith("+")) {
            phone = "+91" + phone;
        }
        return phone;
    }

    public boolean sendSmsOtp(String phone) {
        String otp = generateOtp();
        otpStorage.put(normalizeKey(phone), otp);

        try {
            Twilio.init(twilioSid, twilioAuthToken);
            Message.creator(
                    new com.twilio.type.PhoneNumber(normalizePhoneNumber(phone)),
                    new com.twilio.type.PhoneNumber(twilioPhoneNumber),
                    "Your OTP is: " + otp).create();
            return true;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean verifyOtp(String key, String otp) {
        String normalizedKey = normalizeKey(key);
        String storedOtp = otpStorage.get(normalizedKey);

        System.out.println("Verifying OTP for key: " + normalizedKey);
        System.out.println("otp from frontend: " + otp);
        System.out.println("otp from storage: " + storedOtp);

        if (storedOtp == null) {
            return false;
        }

        return otp.equals(storedOtp);
    }

}

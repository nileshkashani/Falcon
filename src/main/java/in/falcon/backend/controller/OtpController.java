package in.falcon.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import in.falcon.backend.repository.UserRepository;
import in.falcon.backend.service.OtpService;
import java.util.Optional;
import in.falcon.backend.model.User;

import java.util.Map;

@RestController
@RequestMapping("/otp")
@CrossOrigin(origins = "http://localhost:5173")
public class OtpController {

    private final OtpService otpService;
    private final UserRepository userRepository;

    @Autowired
    public OtpController(OtpService otpService, UserRepository userRepository) {
        this.otpService = otpService;
        this.userRepository = userRepository;
    }

    // Single endpoint for both email and phone OTP sending
    @PostMapping("/send")
    public ResponseEntity<Map<String, Object>> sendOtp(@RequestBody OtpRequest request) {
        String key = request.getKey().trim();
        boolean sent = key.contains("@") ? otpService.sendEmailOtp(key) : otpService.sendSmsOtp(key);

        return sent ? ResponseEntity.ok(Map.of(
                "success", true,
                "message", "OTP sent successfully!"))
                : ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                        "success", false,
                        "message", "Failed to send OTP!"));
    }

    // Verify OTP (no user existence check for registration flow)
    // For OTP verification during login
    @PostMapping("/verify-login")
    public ResponseEntity<?> verifyOtpForLogin(@RequestBody Map<String, String> request) {
        String key = request.get("key");
        String otp = request.get("otp");

        if (otpService.verifyOtp(key, otp)) {
            Optional<User> userOpt = key.contains("@")
                    ? userRepository.findByEmail(key)
                    : userRepository.findByPhoneNumber(key);

            if (userOpt.isEmpty()) {
                return ResponseEntity.status(401).body(Map.of(
                        "success", false,
                        "message", "User not found!"));
            }

            User user = userOpt.get();
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "OTP login successful!",
                    "user", user,
                    "role", user.getRole()));
        }

        return ResponseEntity.status(400).body(Map.of(
                "success", false,
                "message", "Invalid OTP"));
    }

    // For OTP verification before registration
    @PostMapping("/verify-register")
    public ResponseEntity<?> verifyOtpForRegister(@RequestBody Map<String, String> request) {
        String key = request.get("key");
        String otp = request.get("otp");

        if (otpService.verifyOtp(key, otp)) {
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "OTP verified, proceed with registration!"));
        }

        return ResponseEntity.status(400).body(Map.of(
                "success", false,
                "message", "Invalid OTP"));
    }

}

// DTOs
class OtpRequest {
    private String key; // email or phone

    public String getKey() {
        return key;
    }

    public void setKey(String key) {
        this.key = key;
    }
}

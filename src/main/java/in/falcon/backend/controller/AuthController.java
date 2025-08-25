package in.falcon.backend.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import in.falcon.backend.model.User;
import in.falcon.backend.repository.UserRepository;
import lombok.Data;

import java.util.Optional;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    // DTO for login
    @Data
    public static class LoginRequest {
        private String identifier; // email or phone
        private String password;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody User user) {
        try {
            if (userRepository.findByEmail(user.getEmail()).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "User with this email already exists!"));
            }

            if (userRepository.findByPhoneNumber(user.getPhoneNumber()).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "User with this phone number already exists!"));
            }

            // Default role
            if (user.getRole() == null || user.getRole().isEmpty()) {
                user.setRole("buyer");
            }

            // TODO: hash password before saving (e.g., BCrypt)
            User savedUser = userRepository.save(user);

            // TODO: generate JWT/session token here
            String token = "dummy-token"; // replace with real JWT later

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "User registered successfully!",
                    "token", token,
                    "role", savedUser.getRole(),
                    "userId", savedUser.getId()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                    "success", false,
                    "message", "Error: " + e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest request) {
        try {
            Optional<User> userOpt = request.getIdentifier().contains("@")
                    ? userRepository.findByEmail(request.getIdentifier())
                    : userRepository.findByPhoneNumber(request.getIdentifier());

            if (userOpt.isEmpty()) {
                return ResponseEntity.status(401).body(Map.of(
                        "success", false,
                        "message", "User not found!"));
            }

            User existingUser = userOpt.get();

            // TODO: check hashed password instead of plain equals
            if (!existingUser.getPassword().equals(request.getPassword())) {
                return ResponseEntity.status(401).body(Map.of(
                        "success", false,
                        "message", "Invalid password!"));
            }

            if (existingUser.getRole() == null || existingUser.getRole().isEmpty()) {
                existingUser.setRole("buyer");
                userRepository.save(existingUser);
            }

            // TODO: generate JWT/session token here
            String token = "dummy-token"; // replace with real JWT later

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Login successful!",
                    "token", token,
                    "role", existingUser.getRole(),
                    "userId", existingUser.getId()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                    "success", false,
                    "message", "Error: " + e.getMessage()));
        }
    }
}

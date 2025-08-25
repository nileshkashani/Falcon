package in.falcon.backend.controller;

import in.falcon.backend.model.User;
import in.falcon.backend.model.LocationRequest;
import in.falcon.backend.model.NearestSellerResponse; // <-- add this
import in.falcon.backend.service.UserService;
import in.falcon.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import in.falcon.backend.model.NearestDeliveryBoyResponse;


import java.util.List;

@RestController
@RequestMapping("/users")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class UserController {

    private final UserRepository userRepository;
    private final UserService userService;

    @Autowired
    public UserController(UserRepository userRepository, UserService userService) {
        this.userRepository = userRepository;
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<User> registerUser(@RequestBody User user) {
        User savedUser = userService.saveUser(user); // use service instead
        return ResponseEntity.ok(savedUser);
    }

    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Integer id) {
        User user = userService.getUserById(id);
        return user != null ? ResponseEntity.ok(user) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Integer id) {
        if (userService.getUserById(id) == null) {
            return ResponseEntity.notFound().build();
        }
        userService.deleteUser(id);
        return ResponseEntity.ok("User deleted successfully");
    }

    @PutMapping("/{id}/update-location") // <-- Match the frontend
    public ResponseEntity<User> updateLocation(
            @PathVariable Integer id,
            @RequestBody LocationRequest request) {
        User updatedUser = userService.updateLocation(id, request);
        return ResponseEntity.ok(updatedUser);
    }

    // ✅ New endpoint to get nearest seller & ETA
    @GetMapping("/{buyerId}/nearest-seller")
    public ResponseEntity<NearestSellerResponse> getNearestSeller(
            @PathVariable Integer buyerId,
            @RequestParam(defaultValue = "30") double avgSpeedKmPerHr) {

        NearestSellerResponse response = userService.getNearestSellerWithEta(buyerId, avgSpeedKmPerHr);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{buyerId}/nearest-delivery-boy")
    public ResponseEntity<NearestDeliveryBoyResponse> getNearestDeliveryBoy(
            @PathVariable Integer buyerId,
            @RequestParam(defaultValue = "30") double avgSpeedKmPerHr) {

            NearestDeliveryBoyResponse response = userService.getNearestDeliveryBoy(buyerId, avgSpeedKmPerHr);
            return ResponseEntity.ok(response);
    }

}

package in.falcon.backend.service;

import in.falcon.backend.model.LocationRequest;
import in.falcon.backend.model.User;
import in.falcon.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import in.falcon.backend.model.NearestSellerResponse;
import in.falcon.backend.model.NearestDeliveryBoyResponse;

@Service
public class UserService {
    @Autowired
    UserRepository userRepository;

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public User saveUser(User user) {
        return userRepository.save(user);
    }

    public User getUserById(Integer id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    public void deleteUser(Integer id) {
        userRepository.deleteById(id);
    }

    public User updateLocation(Integer id, LocationRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setLatitude(request.getLatitude());
        user.setLongitude(request.getLongitude());

        // Save human-readable address
        if (request.getAddress() != null) {
            user.setAddress(request.getAddress());
        }

        return userRepository.save(user);
    }

    public User findNearestSeller(Integer buyerId, List<User> sellers) {
        User buyer = userRepository.findById(buyerId)
                .orElseThrow(() -> new RuntimeException("Buyer not found"));

        User nearestSeller = null;
        double minDistance = Double.MAX_VALUE;

        for (User seller : sellers) {
            double distance = haversine(
                    buyer.getLatitude(), buyer.getLongitude(),
                    seller.getLatitude(), seller.getLongitude());

            if (distance < minDistance) {
                minDistance = distance;
                nearestSeller = seller;
            }
        }

        return nearestSeller;
    }

    private double haversine(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // km
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                        * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    public List<User> getAllSellers() {
        return userRepository.findAll()
                .stream()
                .filter(user -> "SUPPLIER".equalsIgnoreCase(user.getRole()))
                .filter(user -> user.getLatitude() != null && user.getLongitude() != null) // <- filter
                .collect(Collectors.toList());
    }

    public double calculateEtaMinutes(User seller, User buyer, double avgSpeedKmPerHr) {
        double distanceKm = haversine(
                buyer.getLatitude(), buyer.getLongitude(),
                seller.getLatitude(), seller.getLongitude());
        return (distanceKm / avgSpeedKmPerHr) * 60; // minutes
    }

    public NearestSellerResponse getNearestSellerWithEta(Integer buyerId, double avgSpeedKmPerHr) {
        List<User> sellers = getAllSellers();
        System.out.println("Total sellers: " + sellers.size());

        if (sellers.isEmpty()) {
            throw new RuntimeException("No sellers available with valid coordinates");
        }

        User buyer = getUserById(buyerId);
        System.out.println("Buyer coordinates: " + buyer.getLatitude() + ", " + buyer.getLongitude());

        User nearestSeller = findNearestSeller(buyerId, sellers);
        System.out.println("Nearest seller found: " + (nearestSeller != null ? nearestSeller.getId() : "null"));

        if (nearestSeller == null) {
            throw new RuntimeException("No nearest seller found");
        }

        double distanceKm = haversine(
                buyer.getLatitude(), buyer.getLongitude(),
                nearestSeller.getLatitude(), nearestSeller.getLongitude());
        double etaMinutes = (distanceKm / avgSpeedKmPerHr) * 60;

        System.out.println("Distance: " + distanceKm + " km, ETA: " + etaMinutes + " mins");

        return new NearestSellerResponse(nearestSeller, distanceKm, etaMinutes);
    }

    // ------------------- Nearest Delivery Boy -------------------
    public List<User> getAllDeliveryBoys() {
        return userRepository.findAll()
                .stream()
                .filter(user -> "DELIVERY BOY".equalsIgnoreCase(user.getRole()))
                .filter(user -> user.getLatitude() != null && user.getLongitude() != null)
                .collect(Collectors.toList());
    }

    public User findNearestDeliveryBoy(Integer buyerId, List<User> deliveryBoys) {
        User buyer = getUserById(buyerId);
        User nearestBoy = null;
        System.out.println("Buyer coordinates: " + buyer.getLatitude() + ", " + buyer.getLongitude());
        double minDistance = Double.MAX_VALUE;

        for (User boy : deliveryBoys) {
            double distance = haversine(
                    buyer.getLatitude(), buyer.getLongitude(),
                    boy.getLatitude(), boy.getLongitude());
            if (distance < minDistance) {
                minDistance = distance;
                nearestBoy = boy;
            }
        }
        System.out.println("Nearest boy found: " + (nearestBoy != null ? nearestBoy: "null"));
        return nearestBoy;
    }

    public NearestDeliveryBoyResponse getNearestDeliveryBoy(Integer buyerId, double avgSpeedKmPerHr) {
        List<User> deliveryBoys = getAllDeliveryBoys();
        if (deliveryBoys.isEmpty()) {
            throw new RuntimeException("No delivery boys available");
        }

        User buyer = getUserById(buyerId);
        User nearestBoy = findNearestDeliveryBoy(buyerId, deliveryBoys);
        if (nearestBoy == null) {
            throw new RuntimeException("No nearest delivery boy found");
        }

        double distanceKm = Math.round(haversine(
                buyer.getLatitude(), buyer.getLongitude(),
                nearestBoy.getLatitude(), nearestBoy.getLongitude()) * 100.0) / 100.0;
        double etaMinutes = Math.round((distanceKm / avgSpeedKmPerHr) * 60);

        return new NearestDeliveryBoyResponse(
                nearestBoy.getId(),
                nearestBoy.getName(),
                Math.round(distanceKm * 100.0) / 100.0,
                Math.round(etaMinutes),
                nearestBoy.getLatitude(),
                nearestBoy.getLongitude());
    }

}

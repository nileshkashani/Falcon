package in.falcon.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import in.falcon.backend.model.User;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> {

    Optional<User> findByEmail(String email);
    Optional<User> findByPhoneNumber(String phoneNumber);

    // This allows login with either email OR phone
    Optional<User> findByEmailOrPhoneNumber(String email, String phoneNumber);

    // findById(Integer id) is already included from JpaRepository
}

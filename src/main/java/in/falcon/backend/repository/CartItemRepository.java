package in.falcon.backend.repository;

import in.falcon.backend.model.CartItem;
import in.falcon.backend.model.User;
import in.falcon.backend.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.transaction.annotation.Transactional;


@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Integer> {

    // For adding/updating cart items
    List<CartItem> findAllByUserAndProduct(User user, Product product);

    // For getting all items of a user
    List<CartItem> findAllByUser(User user);

    List<CartItem> findByUserId(Integer userId);

    @Transactional
void deleteByUserId(Integer userId);


    // Use inherited Optional<CartItem> findById(Integer id) from JpaRepository
}

package in.falcon.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import in.falcon.backend.model.Order;
import org.springframework.stereotype.Repository;
import java.util.List;
@Repository
public interface OrderRepository extends JpaRepository<Order, Integer> {
    // Define custom query methods if needed
    public List<Order> findByUserId(Integer userId);
}

package in.falcon.backend.repository;
import in.falcon.backend.model.CancelOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CancelOrderRepository extends JpaRepository<CancelOrder, Long> {
    Optional<CancelOrder> findByOrderId(Integer orderId);
}

package in.falcon.backend.repository;

import in.falcon.backend.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Integer> {

    // Find products by category
    List<Product> findByCategory(String category);

    // Find products whose name contains a keyword (case-insensitive)
    List<Product> findByNameContainingIgnoreCase(String keyword);

    // Find products by supplierId
    List<Product> findBySupplierId(Integer supplierId);

    // ✅ Find top 4 products of same category excluding a given product
    List<Product> findTop4ByCategoryAndIdNot(String category, Integer id);
}

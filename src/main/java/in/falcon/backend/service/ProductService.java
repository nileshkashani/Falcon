package in.falcon.backend.service;

import in.falcon.backend.model.Product;
import in.falcon.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import java.util.List;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Integer id) {
        return productRepository.findById(id).orElse(null);
    }

    public Product saveProduct(Product product) {
        return productRepository.save(product);
    }

    public List<Product> getProductsByCategory(String category) {
        return productRepository.findByCategory(category);
    }

    public void deleteProduct(Integer id) {
        productRepository.deleteById(id);
    }

    // ✅ New method for supplier filtering
    public List<Product> getProductsBySupplierId(Integer supplierId) {
        return productRepository.findBySupplierId(supplierId);
    }

    public List<Product> getProductSuggestions(Integer productId) {
        Product mainProduct = productRepository.findById(productId).orElse(null);
        if (mainProduct == null)
            return List.of();
        return productRepository.findTop4ByCategoryAndIdNot(mainProduct.getCategory(), productId);
    }

}

package in.falcon.backend.controller;

import in.falcon.backend.model.Product;
import in.falcon.backend.service.ProductService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/products")
@CrossOrigin(origins = "http://localhost:5173")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // Public: Get all products
    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

    // Public: Get product by ID
    @GetMapping("/{id}")
    public Product getProductById(@PathVariable Integer id) {
        return productService.getProductById(id);
    }

    // Supplier: Add a product
    @PostMapping
    public Product createProduct(@RequestBody Product product, @RequestHeader("userId") Integer userId) {
        // Ensure supplier ID comes from backend (security)
        product.setSupplierId(userId);

        // Make sure all fields are passed in and saved
        // Lombok's @Data in Product ensures getters/setters for all attributes
        return productService.saveProduct(product);
    }

    // Supplier: Update a product
    @PutMapping("/{id}")
    public Product updateProduct(@PathVariable Integer id, @RequestBody Product product,
            @RequestHeader("userId") Integer userId) {
        Product existingProduct = productService.getProductById(id);

        if (existingProduct != null && existingProduct.getSupplierId().equals(userId)) {
            product.setId(id);
            product.setSupplierId(userId);
            return productService.saveProduct(product);
        }
        throw new RuntimeException("Access denied or product not found");
    }

    // Supplier: Delete a product
   @DeleteMapping("/{id}")
    public void deleteProduct(@PathVariable Integer id, @RequestHeader("userId") String userIdStr) {
        Integer userId = Integer.parseInt(userIdStr); // convert header to Integer
        Product existingProduct = productService.getProductById(id);
        if (existingProduct != null && existingProduct.getSupplierId().equals(userId)) {
            productService.deleteProduct(id);
        } else {
            throw new RuntimeException("Access denied or product not found");
        }
    }


    // Supplier: View own products
    @GetMapping("/my-products")
    public List<Product> getMyProducts(@RequestHeader("userId") Integer userId) {
        return productService.getProductsBySupplierId(userId);
    }

    // Supplier: View analytics
    @GetMapping("/my-products/insights")
    public SupplierInsights getMyProductInsights(@RequestHeader("userId") Integer userId) {
        List<Product> products = productService.getProductsBySupplierId(userId);
        double avgRating = products.stream()
                .mapToDouble(p -> p.getRating() != null ? p.getRating() : 0)
                .average()
                .orElse(0);
        return new SupplierInsights(products.size(), avgRating);
    }

    @GetMapping("/suggestions/{productId}")
    public List<Product> getSuggestions(@PathVariable Integer productId) {
        return productService.getProductSuggestions(productId);
    }

    // Inner class for supplier analytics
    public static class SupplierInsights {
        private int totalProducts;
        private double averageRating;

        public SupplierInsights(int totalProducts, double averageRating) {
            this.totalProducts = totalProducts;
            this.averageRating = averageRating;
        }

        public int getTotalProducts() {
            return totalProducts;
        }

        public double getAverageRating() {
            return averageRating;
        }
    }
}

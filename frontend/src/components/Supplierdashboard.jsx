// File: src/components/SupplierDashboard.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Simple spinner component
const Loader = () => (
  <div className="flex justify-center items-center py-10">
    <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

const SupplierDashboard = () => {
  const [products, setProducts] = useState([]);
  const [newProduct, setNewProduct] = useState({
    id: null,
    name: "",
    brand: "",
    category: "",
    description: "",
    imageUrl: "",
    is_available: true,
    price: "",
    quantity: "",
    rating: 0,
  });
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const [message, setMessage] = useState(null); // { type: "success" | "error", text: string }

  const userId = parseInt(localStorage.getItem("userId"));
  const token = localStorage.getItem("authToken");
  const headers = { Authorization: `Bearer ${token}`, userId };

  const navigate = useNavigate();

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8080/products/my-products", {
        headers,
      });
      setProducts(res.data);
    } catch (err) {
      console.error("Failed to fetch products:", err);
      setMessage({ type: "error", text: "Failed to load products." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewProduct((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000); // auto-hide after 3s
  };

  const handleAddOrUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      setAdding(true);
      const payload = {
        ...newProduct,
        price: Number(newProduct.price),
        quantity: Number(newProduct.quantity),
        rating: Number(newProduct.rating),
      };

      if (editing) {
        await axios.put(
          `http://localhost:8080/products/${newProduct.id}`,
          payload,
          { headers }
        );
        showMessage("success", "Product updated successfully!");
      } else {
        await axios.post("http://localhost:8080/products", payload, { headers });
        showMessage("success", "Product added successfully!");
      }

      setNewProduct({
        id: null,
        name: "",
        brand: "",
        category: "",
        description: "",
        imageUrl: "",
        is_available: true,
        price: "",
        quantity: "",
        rating: 0,
      });
      setEditing(false);
      fetchProducts();
    } catch (err) {
      console.error("Failed to add/update product:", err);
      showMessage("error", "Operation failed. Try again.");
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveProduct = async (id) => {
    if (!window.confirm("Are you sure you want to remove this product?")) return;
    try {
      setRemovingId(id);
      await axios.delete(`http://localhost:8080/products/${id}`, { headers });
      showMessage("success", "Product removed successfully!");
      fetchProducts();
    } catch (err) {
      console.error("Failed to remove product:", err);
      showMessage("error", "Failed to remove product.");
    } finally {
      setRemovingId(null);
    }
  };

  const handleEditProduct = (product) => {
    setNewProduct({ ...product });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userId");
    navigate("/login");
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-cyan-700">Supplier Dashboard</h1>
        <button
          onClick={handleLogout}
          className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-700 transition"
        >
          Logout
        </button>
      </div>

      {/* Global Message */}
      {message && (
        <div
          className={`mb-4 p-3 rounded ${
            message.type === "success"
              ? "bg-green-100 text-green-700 border border-green-300"
              : "bg-red-100 text-red-700 border border-red-300"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Add/Edit Product Form */}
      <div className="bg-white p-6 shadow-md rounded-lg mb-8 border">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">
          {editing ? "Edit Product" : "Add New Product"}
        </h2>
        <form
          onSubmit={handleAddOrUpdateProduct}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            type="text"
            name="name"
            value={newProduct.name}
            onChange={handleChange}
            placeholder="Product Name"
            className="border p-2 rounded w-full"
            required
          />
          <input
            type="text"
            name="brand"
            value={newProduct.brand}
            onChange={handleChange}
            placeholder="Brand"
            className="border p-2 rounded w-full"
          />
          <input
            type="text"
            name="category"
            value={newProduct.category}
            onChange={handleChange}
            placeholder="Category"
            className="border p-2 rounded w-full"
          />
          <input
            type="text"
            name="description"
            value={newProduct.description}
            onChange={handleChange}
            placeholder="Description"
            className="border p-2 rounded w-full"
          />
          <input
            type="text"
            name="imageUrl"
            value={newProduct.imageUrl}
            onChange={handleChange}
            placeholder="Image URL"
            className="border p-2 rounded w-full"
          />
          <input
            type="number"
            name="price"
            value={newProduct.price}
            onChange={handleChange}
            placeholder="Price"
            className="border p-2 rounded w-full"
            required
          />
          <input
            type="number"
            name="quantity"
            value={newProduct.quantity}
            onChange={handleChange}
            placeholder="Quantity"
            className="border p-2 rounded w-full"
            required
          />
          <input
            type="number"
            name="rating"
            value={newProduct.rating}
            onChange={handleChange}
            placeholder="Rating (0-5)"
            className="border p-2 rounded w-full"
            min="0"
            max="5"
          />
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="is_available"
              checked={newProduct.is_available}
              onChange={handleChange}
            />
            <span>Available</span>
          </div>
          <button
            type="submit"
            disabled={adding}
            className="bg-cyan-600 text-white py-2 px-4 rounded col-span-full hover:bg-cyan-700 transition-all duration-300 flex justify-center items-center gap-2"
          >
            {adding && (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            )}
            {adding
              ? editing
                ? "Updating..."
                : "Adding..."
              : editing
              ? "Update Product"
              : "Add Product"}
          </button>
        </form>
      </div>

      {/* Products List */}
      <div>
        <h2 className="text-xl font-semibold mb-4 text-gray-700">My Products</h2>
        {loading ? (
          <Loader />
        ) : products.length === 0 ? (
          <p className="text-gray-600">No products added yet.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white p-5 rounded-lg shadow-md flex flex-col border hover:shadow-lg transition"
              >
                <img
                  src={p.imageUrl || "https://via.placeholder.com/150"}
                  alt={p.name}
                  className="w-full h-44 object-cover mb-3 rounded"
                />
                <h3 className="text-md font-bold mb-1 text-cyan-700">
                  {p.name}
                </h3>
                <p className="text-sm">
                  <span className="font-semibold">Brand:</span>{" "}
                  <span className="text-gray-600">{p.brand}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Category:</span>{" "}
                  <span className="text-gray-600">{p.category}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Price:</span>{" "}
                  <span className="text-gray-600">₹{p.price}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Qty:</span>{" "}
                  <span className="text-gray-600">{p.quantity}</span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Available:</span>{" "}
                  <span className="text-gray-600">
                    {p.is_available ? "Yes" : "No"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Rating:</span>{" "}
                  <span className="text-gray-600">
                    {p.rating || "Not rated"}
                  </span>
                </p>
                <div className="mt-auto flex gap-2 pt-2">
                  <button
                    onClick={() => handleEditProduct(p)}
                    className="bg-cyan-600 text-white py-1 px-2 rounded hover:bg-cyan-700 text-xs flex-1"
                  >
                    Update
                  </button>
                  <button
                    onClick={() => handleRemoveProduct(p.id)}
                    disabled={removingId === p.id}
                    className="bg-gray-500 text-white py-1 px-2 rounded hover:bg-gray-700 text-xs flex-1 flex justify-center items-center gap-1 disabled:opacity-70"
                  >
                    {removingId === p.id ? (
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      "Remove"
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SupplierDashboard;

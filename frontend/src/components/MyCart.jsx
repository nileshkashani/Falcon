// File: src/components/MyCart.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const Loader = () => (
  <div className="flex justify-center items-center min-h-screen">
    <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

const MyCart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const navigate = useNavigate();

  const userId = parseInt(localStorage.getItem("userId"));

  useEffect(() => {
    if (!userId) {
      navigate("/");
      return;
    }

    // show spinner for 1 second
    setTimeout(() => {
      fetchCart();
      setInitialLoad(false);
    }, 1000);
  }, [userId, navigate]);

  const fetchCart = () => {
    setLoading(true);
    axios
      .get(`http://localhost:8080/cart/get/${userId}`)
      .then((res) => {
        setCartItems(
          res.data.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            product: item.product,
          }))
        );
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch cart items:", err);
        setLoading(false);
      });
  };

  const removeItem = (id) => {
    axios
      .delete(`http://localhost:8080/cart/remove/${id}?userId=${userId}`)
      .then(() => fetchCart())
      .catch((err) => console.error("Failed to remove item:", err));
  };

  const updateQuantity = (id, newQuantity) => {
    if (newQuantity < 1) return;

    axios
      .put(`http://localhost:8080/cart/update/${id}`, {
        userId: parseInt(userId),
        quantity: newQuantity,
      })
      .then(() => {
        setCartItems((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, quantity: newQuantity } : item
          )
        );
      })
      .catch((err) => console.error("Failed to update quantity:", err));
  };

  const getTotal = () =>
    cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleCheckout = () => {
    localStorage.setItem("checkoutItems", JSON.stringify(cartItems));
    navigate("/checkout");
  };

  if (initialLoad || loading) return <Loader />;

  if (!cartItems.length)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#EEEEEE] p-4">
        <h1 className="text-3xl font-bold mb-6 text-center">My Cart</h1>
        <p className="text-gray-500">Your cart is empty.</p>
        <Link to="/" className="text-cyan-600 underline mt-4">
          ← Back to Home
        </Link>
      </div>
    );

  return (
    <div className="min-h-screen bg-[#EEEEEE] p-4">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">My Cart</h1>
        <div className="grid grid-cols-1 gap-4">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between bg-white border rounded-lg p-4 shadow gap-2"
            >
              <img
                src={item.product.imageUrl || "https://via.placeholder.com/150"}
                alt={item.product.name}
                className="w-24 h-24 object-cover rounded"
              />
              <div className="flex-grow px-4">
                <h2 className="font-semibold">{item.product.name}</h2>
                <p className="text-gray-600">₹{item.product.price}</p>
                <p className="text-gray-500 text-sm">{item.product.category}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="px-3 py-1 bg-cyan-600 text-white rounded hover:bg-cyan-700 transition"
                >
                  -
                </button>
                <span className="px-2">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="px-3 py-1 bg-cyan-600 text-white rounded hover:bg-cyan-700 transition"
                >
                  +
                </button>
                <button
                  onClick={() => removeItem(item.id)}
                  className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-700 transition"
                >
                  Remove
                </button>
              </div>
              <div className="flex flex-col items-end gap-2">
                <p className="font-bold">₹{item.product.price * item.quantity}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-between items-center">
          <p className="text-xl font-bold">Total: ₹{getTotal()}</p>
          <button
            onClick={handleCheckout}
            className="bg-cyan-600 text-white px-6 py-2 rounded hover:bg-cyan-700 transition"
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default MyCart;

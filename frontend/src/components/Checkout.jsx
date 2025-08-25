import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";

const Checkout = () => {
  const [items, setItems] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [paymentOption, setPaymentOption] = useState("COD");
  const [loading, setLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [mode, setMode] = useState("cart"); // default: cart checkout


  const userId = parseInt(localStorage.getItem("userId"));
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const modeParam = queryParams.get("mode") || "cart";
    console.log(modeParam);
    setMode(modeParam);

    if (mode === "instant") {
      const instantItem = JSON.parse(localStorage.getItem("instantOrderItem")) || null;
      if (instantItem) {
        setItems([instantItem]);
      } else {
        // 🚨 Nothing to checkout → redirect to cart
        navigate("/mycart");
      }
    } else {
      const checkoutItems = JSON.parse(localStorage.getItem("checkoutItems")) || [];
      if (checkoutItems.length === 0) {
        // 🚨 Empty cart → redirect
        navigate("/mycart");

        return;
      }

      setItems(checkoutItems);

      // fetch suggestions
      const firstProductId = checkoutItems[0].product?.id || checkoutItems[0].id;
      axios
        .get(`http://localhost:8080/products/suggestions/${firstProductId}`)
        .then((res) => setSuggestions(res.data))
        .catch((err) => console.error("Failed to fetch suggestions:", err));
    }
  }, [location.search, navigate]);


  const getTotalAmount = () =>
    items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleAddSuggestionToCart = async (product) => {
    if (!userId) return;
    try {
      await axios.post("http://localhost:8080/cart/add", {
        userId,
        productId: product.id,
        quantity: 1,
      });
      const newItem = { product, quantity: 1 };
      const updatedItems = [...items, newItem];
      setItems(updatedItems);
      localStorage.setItem("checkoutItems", JSON.stringify(updatedItems));
    } catch (err) {
      console.error("Failed to add to cart:", err);
    }
  };

  const handleProceed = async () => {
    if (!userId) return;
    const amount = getTotalAmount();
    setLoading(true);

    try {
      let numericOrderId;

      if (mode === "instant") {
        // 🚀 Instant order endpoint
        const orderRes = await axios.post("http://localhost:8080/orders/instant", {
          userId,
          productId: items[0].product.id,
          quantity: items[0].quantity,
          paymentType: paymentOption,
        });
        numericOrderId = orderRes.data.orderId;
      } else {
        // 🛒 Cart checkout endpoint
        const orderRes = await axios.post(`http://localhost:8080/cart/checkout/${userId}`, {
          paymentType: paymentOption,
        });
        numericOrderId = orderRes.data.orderId;
      }

      if (paymentOption === "COD") {
        // ✅ COD Flow
        setShowConfirmation(true);
        setTimeout(() => {
          setShowConfirmation(false);
          navigate(`/order-confirmation/${numericOrderId}`);
        }, 1500);
      } else {
        // ✅ Online Payment Flow
        const res = await axios.post("http://localhost:8080/payment/create-order", {
          userId,
          amount,
        });

        const options = {
          key: res.data.key,
          amount: res.data.amount * 100,
          currency: res.data.currency,
          name: "SnackSource",
          description: "Order Payment",
          order_id: res.data.orderId,
          handler: async (response) => {
            await axios.post("http://localhost:8080/payment/verify", {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              status: "SUCCESS",
            });

            // ✅ Success animation → redirect
            setShowConfirmation(true);
            setTimeout(() => {
              setShowConfirmation(false);
              navigate(`/order-confirmation/${numericOrderId}`);
            }, 1500);
          },
          prefill: {
            name: "Customer Name",
            email: "customer@example.com",
            contact: "9999999999",
          },
          theme: { color: "#f59e0b" },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      console.error("Checkout failed:", err);
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <div className="min-h-screen bg-[#EEEEEE] p-4 relative">
      {/* CONFIRMATION OVERLAY */}
      {showConfirmation && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex flex-col items-center animate-pulse">
            <svg
              className="w-16 h-16 text-green-500 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-lg font-bold text-green-600">Order Confirmed!</p>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 text-center">Checkout</h1>

        {items.length === 0 ? (
          <p className="text-center text-gray-500">No items to checkout.</p>
        ) : (
          <>
            {items.map((item, index) => (
              <div key={index} className="flex flex-wrap items-center bg-white border rounded-lg p-4 shadow mb-4">
                <img
                  src={item.product.imageUrl || "https://via.placeholder.com/150"}
                  alt={item.product.name}
                  className="w-24 h-24 object-cover rounded"
                />
                <div className="flex-grow px-4">
                  <h2 className="font-semibold">{item.product.name}</h2>
                  <p className="text-gray-600">₹{item.product.price}</p>
                  <p className="text-gray-500 text-sm">Quantity: {item.quantity}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <p className="font-bold">₹{item.product.price * item.quantity}</p>
                </div>
              </div>
            ))}

            <p className="text-xl font-bold mt-2">Total: ₹{getTotalAmount()}</p>

            <div className="mt-4 flex flex-col md:flex-row md:items-center md:gap-6">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="COD"
                    checked={paymentOption === "COD"}
                    onChange={(e) => setPaymentOption(e.target.value)}
                  />
                  Cash on Delivery
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="ONLINE"
                    checked={paymentOption === "ONLINE"}
                    onChange={(e) => setPaymentOption(e.target.value)}
                  />
                  Online Payment
                </label>
              </div>

              <button
                onClick={handleProceed}
                disabled={loading || showConfirmation}
                className="bg-cyan-600 text-white px-6 py-2 rounded hover:bg-gray-800 mt-4 md:mt-0"
              >
                {loading ? "Processing..." : "Proceed"}
              </button>
            </div>
          </>
        )}

        {suggestions.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">You may also like</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {suggestions.map((s) => (
                <div key={s.id} className="bg-white border rounded-lg p-4 shadow flex flex-col items-center">
                  <img src={s.imageUrl} alt={s.name} className="w-full h-60 object-cover mb-2 rounded" />
                  <h3 className="font-medium text-center">{s.name}</h3>
                  <p className="font-semibold">₹{s.price}</p>
                  <button
                    onClick={() => handleAddSuggestionToCart(s)}
                    className="mt-2 bg-cyan-600 text-white px-3 py-1 rounded hover:bg-cyan-800"
                  >
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;

// File: src/components/MyOrders.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import CancelOrder from "./CancelOrder"; // ✅ use this instead of inline modal

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null); // for map modal
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelOrderId, setCancelOrderId] = useState(null);
  const [selectedReason, setSelectedReason] = useState("");
  const [cancelMessage, setCancelMessage] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);

  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("authToken");
  const navigate = useNavigate();

  useEffect(() => {
    const startTime = Date.now();
    setLoading(true);

    if (!userId) {
      navigate("/login");
      return;
    }

    axios
      .get(`http://localhost:8080/orders/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setOrders(res.data))
      .catch((err) => console.log(err))
      .finally(() => {
        const elapsed = Date.now() - startTime;
        const remaining = 1000 - elapsed;
        setTimeout(() => setLoading(false), remaining > 0 ? remaining : 0);
      });
  }, [userId]);

  // Cancel Order modal handlers
  const openCancelModal = (orderId) => {
    setCancelOrderId(orderId);
    setSelectedReason("");
    setCancelMessage("");
    setIsCancelOpen(true);
  };

  const closeCancelModal = () => setIsCancelOpen(false);

  const handleCancelSubmit = async () => {
    if (!selectedReason) {
      setCancelMessage("Please select a reason for cancellation.");
      return;
    }

    setCancelLoading(true);
    setCancelMessage("");

    try {
      await axios.post(
        "http://localhost:8080/orders/cancel",
        {
          orderId: cancelOrderId,
          userId,
          reason: selectedReason,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setCancelMessage("Order cancelled successfully.");

      // update local UI immediately
      setOrders((prev) =>
        prev.map((o) =>
          o.id === cancelOrderId ? { ...o, status: "CANCELLED" } : o
        )
      );

      setTimeout(closeCancelModal, 1500);
    } catch (error) {
      console.error(error);
      setCancelMessage(
        error.response?.data
          ? typeof error.response.data === "string"
            ? error.response.data
            : JSON.stringify(error.response.data)
          : "Error cancelling order."
      );
    } finally {
      setCancelLoading(false);
    }
  };

  const Loader = () => (
    <div className="flex justify-center items-center min-h-screen">
      <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen p-4 bg-[#EEEEEE]">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <p className="text-center text-gray-500">You have no orders yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-lg shadow p-4 flex flex-col justify-between hover:shadow-lg transition transform hover:scale-[1.02]"
            >
              <h2 className="font-semibold text-lg mb-2">{order.productName}</h2>
              <p className="text-gray-600 mb-1">Price: ₹{order.price}</p>
              <p className="text-gray-600 mb-1">Quantity: {order.quantity || 1}</p>
              <p className="text-gray-600 mb-1">
                Supplier: {order.supplierAddress || "Unknown"}
              </p>
              <p className="text-gray-600 mb-2">
                Status:{" "}
                <span
                  className={`font-semibold ${order.status === "Delivered"
                      ? "text-green-600"
                      : order.status === "Shipped"
                        ? "text-yellow-600"
                        : order.status === "CANCELLED"
                          ? "text-red-600"
                          : "text-gray-500"
                    }`}
                >
                  {order.status || "Pending"}
                </span>
              </p>

              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => navigate(`/order-confirmation/${order.id}`)}
                  className="flex-1 bg-gray-500 text-white py-1 px-2 rounded text-xs hover:bg-gray-700 transition"
                >
                  Details
                </button>

                {/* ✅ Show Cancel button only if not cancelled/delivered */}
                {order.status !== "CANCELLED" && order.status !== "Delivered" && (
                  <button
                    onClick={() => openCancelModal(order.id)}
                    className="flex-1 bg-cyan-600 text-white py-1 px-2 rounded text-xs hover:bg-cyan-700 transition"
                  >
                    Cancel Order
                  </button>

                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delivery Map Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-3xl p-4 relative">
            <h2 className="text-xl font-semibold mb-2">Delivery Details</h2>
            <button
              className="absolute top-2 right-2 text-gray-600 hover:text-gray-800"
              onClick={() => setSelectedOrder(null)}
            >
              ✕
            </button>
            {selectedOrder.deliveryLat && selectedOrder.deliveryLng ? (
              <iframe
                title="Delivery Location"
                width="100%"
                height="400"
                className="rounded"
                src={`https://www.google.com/maps?q=${selectedOrder.deliveryLat},${selectedOrder.deliveryLng}&hl=es;z=14&output=embed`}
              ></iframe>
            ) : (
              <p className="text-gray-500 mt-4">Delivery location not available.</p>
            )}
          </div>
        </div>
      )}

      {/* ✅ Use reusable CancelOrder component */}
      <CancelOrder
        isOpen={isCancelOpen}
        onClose={closeCancelModal}
        onSubmit={handleCancelSubmit}
        cancelMessage={cancelMessage}
        cancelLoading={cancelLoading}
        selectedReason={selectedReason}
        setSelectedReason={setSelectedReason}
      />
    </div>
  );
};

export default MyOrders;

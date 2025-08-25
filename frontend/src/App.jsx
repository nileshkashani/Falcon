import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./components/Home";
import Login from "./components/Login";
import Register from "./components/Register";
import OtpLogin from "./components/OtpLogin";
import ProductDetails from "./components/ProductDetails";
import MyCart from "./components/MyCart";
import SupplierDashboard from "./components/SupplierDashboard";
import Checkout from "./components/Checkout";
import DeliveryDetails from "./components/DeliveryDetails";
import MyOrders from "./components/MyOrders"; // ✅ import MyOrders
import DeliveryDashboard from "./components/DeliveryDashboard";

function App() {
  const role = localStorage.getItem("role");

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/otp-verification" element={<OtpLogin />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/mycart" element={<MyCart />} />
      <Route
        path="/supplier-dashboard"
        element={         
             <SupplierDashboard />
        }
      />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-confirmation/:orderId" element={<DeliveryDetails />} />
      <Route path="/delivery-dashboard" element={<DeliveryDashboard />} />
      <Route path="/my-orders" element={<MyOrders />} /> {/* ✅ New route */}
    </Routes>
  );
}

export default App;

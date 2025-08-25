// File: src/components/Login.jsx
import React, { useState } from "react";
import axios from "axios";
import { Link, Navigate } from "react-router-dom";

const Login = () => {
  const [loginMethod, setLoginMethod] = useState("password");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [redirectTo, setRedirectTo] = useState(""); // new state

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 4000);
  };

  const sendOtp = async () => {
    if (!emailOrPhone) {
      showMessage("error", "Please enter your email or phone number first.");
      return;
    }
    try {
      setIsSendingOtp(true);
      const response = await axios.post("http://localhost:8080/otp/send", { key: emailOrPhone });
      const msg = typeof response.data === "string"
        ? response.data
        : response.data?.message || "OTP sent successfully.";
      showMessage("success", msg);
    } catch (error) {
      console.error(error);
      showMessage("error", "Failed to send OTP. Try again.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const storeUserSession = (token, user, roleFromResponse, userIdFromResponse) => {
    const uid = Number(user?.id || userIdFromResponse);
    if (!uid || isNaN(uid)) return;
    const role = roleFromResponse || user?.role || "buyer";
    const safeRole = role.toLowerCase();

    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("userId", String(uid));
    localStorage.setItem("authToken", token || "");
    localStorage.setItem("role", safeRole);

    // instead of navigate, set redirect state
    if (safeRole === "buyer") {
      setRedirectTo("/");
    } else if (safeRole === "supplier") {
      setRedirectTo("/supplier-dashboard");
    } else if (safeRole === "delivery boy") {
      setRedirectTo("/delivery-dashboard");
    } else {
      setRedirectTo("/"); // fallback
    }

  };

  const handleLogin = async () => {
    if (!emailOrPhone) {
      showMessage("error", "Please enter your email or phone number.");
      return;
    }
    setIsLoggingIn(true);

    try {
      let res;
      if (loginMethod === "password") {
        res = await axios.post("http://localhost:8080/auth/login", { identifier: emailOrPhone, password });
      } else {
        res = await axios.post("http://localhost:8080/otp/verify-login", { key: emailOrPhone, otp });
      }

      if (res.data?.success || res.data?.user || res.data?.userId) {
        const { token, user, role, message, userId } = res.data;
        if (message) showMessage("success", message);
        const userObj = user || { id: userId, role };
        storeUserSession(token, userObj, role, userId);
      } else if (typeof res.data === "string" && res.data.includes("OTP verified")) {
        showMessage("success", res.data);
        storeUserSession(null, null, "buyer");
      } else {
        const msg = res.data?.message || "Login failed";
        showMessage("error", msg);
        if (msg === "User not found!") setRedirectTo("/register");
      }
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || "Login failed";
      showMessage("error", msg);
      if (err.response?.status === 401 && msg === "User not found!") setRedirectTo("/register");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Loader
  const Loader = () => (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-[9999]">
      <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const isLoading = isSendingOtp || isLoggingIn;

  // ✅ Redirect if state is set
  if (redirectTo) return <Navigate to={redirectTo} replace />;

  return (
    <div className="flex justify-center items-center min-h-screen bg-[#EEEEEE] px-4 relative">
      {isLoading && <Loader />}

      <div className={`bg-white p-8 rounded-xl shadow-xl w-full max-w-md ${isLoading ? "opacity-50 pointer-events-none" : ""}`}>
        <h1 className="text-3xl font-extrabold text-center mb-6 text-cyan-700">Welcome Back</h1>

        {message.text && (
          <div className={`mb-4 p-3 rounded-md text-sm font-medium ${message.type === "success" ? "bg-green-100 text-green-700 border border-green-300" : "bg-red-100 text-red-700 border border-red-300"}`}>
            {message.text}
          </div>
        )}

        {/* Switch */}
        <div className="flex justify-center mb-6">
          <button onClick={() => setLoginMethod("password")} className={`px-4 py-2 rounded-l-md ${loginMethod === "password" ? "bg-cyan-600 text-white" : "bg-gray-200 text-gray-700"}`}>Password</button>
          <button onClick={() => setLoginMethod("otp")} className={`px-4 py-2 rounded-r-md ${loginMethod === "otp" ? "bg-cyan-600 text-white" : "bg-gray-200 text-gray-700"}`}>OTP</button>
        </div>

        {/* Inputs */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Email or Phone</label>
          <input type="text" value={emailOrPhone} onChange={(e) => setEmailOrPhone(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="Enter your email or phone" />
        </div>

        {loginMethod === "password" ? (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="Enter your password" />
          </div>
        ) : (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">OTP</label>
            <div className="flex gap-2">
              <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="Enter OTP" />
              <button onClick={sendOtp} type="button" disabled={isSendingOtp} className="bg-cyan-600 text-white px-4 rounded-md hover:bg-cyan-700 disabled:opacity-50">{isSendingOtp ? "Sending..." : "Send"}</button>
            </div>
          </div>
        )}

        <button onClick={handleLogin} disabled={isLoggingIn} className="w-full bg-cyan-600 text-white py-2 rounded-md hover:bg-cyan-700 disabled:opacity-50">
          {isLoggingIn ? (loginMethod === "otp" ? "Verifying..." : "Logging in...") : loginMethod === "otp" ? "Verify OTP & Login" : "Login"}
        </button>

        <p className="text-sm text-center mt-4 text-gray-600">
          New user? <Link to="/register" className="text-cyan-600 hover:underline">Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

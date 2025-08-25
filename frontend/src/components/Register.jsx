// File: src/components/Register.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    role: "",
    address: "",
    latitude: null,
    longitude: null,
    verificationMethod: "email",
  });

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1 = registration form, 2 = OTP verification
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 4000);
  };

  const sendOtp = async () => {
    const keyToVerify =
      form.verificationMethod === "email" ? form.email : form.phoneNumber;

    if (!keyToVerify) {
      showMessage(
        "error",
        `Please provide a valid ${form.verificationMethod === "email" ? "email" : "phone number"
        }.`
      );
      return;
    }

    setLoading(true);
    try {
      const otpResponse = await axios.post(
        "http://localhost:8080/otp/send",
        { key: keyToVerify },
        { headers: { "Content-Type": "application/json" } }
      );

      showMessage("success", otpResponse.data.message || "OTP sent successfully!");
      setStep(2); // Move to OTP step
    } catch (error) {
      console.error(error);
      showMessage("error", error.response?.data?.message || "Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      showMessage("error", "Passwords do not match!");
      return;
    }
    await sendOtp();
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const keyToVerify =
      form.verificationMethod === "email" ? form.email : form.phoneNumber;

    setLoading(true);
    try {
      const registerResponse = await axios.post("http://localhost:8080/auth/register", {
        name: form.name,
        email: form.email,
        phoneNumber: form.phoneNumber,
        password: form.password,
        role: form.role,
        address: form.address,
        latitude: form.latitude,
        longitude: form.longitude,
      });

      if (registerResponse.data.success) {
        showMessage("success", registerResponse.data.message || "Registration complete!");
        setTimeout(() => {
          if (form.role === "BUYER") navigate("/");
          else if (form.role === "SUPPLIER") navigate("/profile");
          else if (form.role === "DELIVERY BOY") navigate("/delivery-dashboard");
        }, 1500);
      } else {
        showMessage("error", registerResponse.data.message || "Registration failed");
      }
    } catch (error) {
      console.error(error);
      showMessage("error", error.response?.data?.message || "Error registering user");
    } finally {
      setLoading(false);
    }
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      showMessage("error", "Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          const detectedAddress = data.display_name || `${latitude}, ${longitude}`;
          setForm((prev) => ({
            ...prev,
            address: detectedAddress,
            latitude,
            longitude,
          }));
        } catch (err) {
          showMessage("error", "Failed to get address");
          console.error(err);
        }
      },
      (error) => {
        showMessage("error", "Location access denied");
        console.error(error);
      }
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#EEEEEE] p-4">
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {step === 1 ? "Create Account" : "Verify OTP"}
        </h2>

        {message.text && (
          <div
            className={`mb-4 p-3 rounded-md text-sm ${message.type === "success"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
              }`}
          >
            {message.text}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRegister} className="space-y-4">
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
              required
            />

            <input
              type="text"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
            />

            <input
              type="text"
              name="phoneNumber"
              placeholder="Phone Number"
              value={form.phoneNumber}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
            />

            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
              required
            >
              <option value="">Select Role</option>
              <option value="BUYER">Buyer</option>
              <option value="SUPPLIER">Supplier</option>
              <option value="DELIVERY BOY">Delivery Boy</option>
            </select>

            <div className="flex gap-2 items-center">
              <input
                type="text"
                name="address"
                placeholder="Address"
                value={form.address}
                onChange={handleChange}
                className="flex-1 p-3 border border-gray-300 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
                required
              />
              <button
                type="button"
                onClick={handleCurrentLocation}
                className="bg-cyan-600 text-white px-4 py-2 rounded-md hover:bg-cyan-700 transition"
              >
                Use My Location
              </button>
            </div>

            <select
              name="verificationMethod"
              value={form.verificationMethod}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
            >
              <option value="email">Verify by Email</option>
              <option value="phone">Verify by Phone</option>
            </select>

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
              required
            />
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
              required
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-600 text-white p-3 rounded-md hover:bg-cyan-700 transition"
            >
              {loading ? "Sending OTP..." : "Register"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-cyan-500 focus:border-cyan-500"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-600 text-white p-3 rounded-md hover:bg-cyan-700 transition"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>

            <button
              type="button"
              onClick={sendOtp}
              disabled={loading}
              className="w-full bg-gray-500 text-white p-3 rounded-md hover:bg-gray-600 transition"
            >
              Resend OTP
            </button>
          </form>
        )}

        {step === 1 && (
          <p className="text-center text-sm mt-4">
            Already have an account?{" "}
            <Link to="/login" className="text-cyan-600 hover:underline">
              Login here
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default Register;

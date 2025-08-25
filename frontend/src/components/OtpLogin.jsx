import axios from "axios";
import { useState } from "react";

function OtpLogin() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [method, setMethod] = useState("email");

  const sendOtp = async () => {
    const key = method === "email" ? email : phone;
    await axios.post("http://localhost:8080/otp/send", { key });
    alert("OTP sent!");
  };

  const verifyOtp = async () => {
    const key = method === "email" ? email : phone;
    const res = await axios.post("http://localhost:8080/otp/verify", {
      key,
      otp
    });
    alert(res.data);
  };

  return (
    <div>
      <h2>Login with OTP</h2>
      <select value={method} onChange={(e) => setMethod(e.target.value)}>
        <option value="email">Email</option>
        <option value="sms">SMS</option>
      </select>
      {method === "email" ? (
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      ) : (
        <input
          placeholder="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      )}
      <button onClick={sendOtp}>Send OTP</button>
      <input
        placeholder="Enter OTP"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
      />
      <button onClick={verifyOtp}>Verify</button>
    </div>
  );
}

export default OtpLogin;

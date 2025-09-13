import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const [isFocused, setIsFocused] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeTab, setActiveTab] = useState("Products");
  const [notifications, setNotifications] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buttonMessages, setButtonMessages] = useState({});
  const navigate = useNavigate();

  const placeholderSuggestions = [
    "Search milk",
    "Search groceries",
    "Search vegetables",
    "Search clothing for men",
    "Search clothing for women",
  ];
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = "success") => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    setLoading(true);

    const fetchData = async () => {
      try {
        const res = await axios.get("http://localhost:8080/products");
        const data = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data.products)
            ? res.data.products
            : [];
        setProducts(data);

        const loggedFlag = localStorage.getItem("isLoggedIn") === "true";
        setIsLoggedIn(loggedFlag);

        if (loggedFlag) {
          const token = localStorage.getItem("authToken");
          const userId = localStorage.getItem("userId");
          if (userId) {
            const userRes = await axios.get(
              `http://localhost:8080/users/${userId}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            setUser(userRes.data);
            setLocation(userRes.data.address);

            const ordersRes = await axios.get(
              `http://localhost:8080/orders/${userId}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            setOrders(ordersRes.data);
          }
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();

    const timer = setTimeout(() => setLoading(false), 1000); // 1 second loader
    return () => clearTimeout(timer);
  }, []);


  useEffect(() => {
    if (isFocused) return;
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setPlaceholderIndex(
          (prev) => (prev + 1) % placeholderSuggestions.length
        );
        setFade(true);
      }, 300);
    }, 2000);
    return () => clearInterval(interval);
  }, [isFocused]);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userId");
    setIsLoggedIn(false);
    setUser(null);
    setLocation(null);
    navigate("/login");
  };

  const filteredBySearch = products.filter((product) =>
    product.name?.toLowerCase().includes(search.toLowerCase())
  );

  const groupedProducts = filteredBySearch.reduce((groups, product) => {
    if (!groups[product.category]) groups[product.category] = [];
    groups[product.category].push(product);
    return groups;
  }, {});

  const viewProductDetails = (id) => navigate(`/product/${id}`);

  const handleAddToCart = async (productId) => {
    if (!isLoggedIn) {
      showNotification("login", "Please login to add to cart");
      return;
    }
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("authToken");
    try {
      await axios.post(
        "http://localhost:8080/cart/add",
        { userId: Number(userId), productId: Number(productId), quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showNotification(productId, "Product added to cart!");
    } catch {
      showNotification(productId, "Failed to add product to cart.");
    }
  };

  const handleOrderNow = (product) => {
    if (!isLoggedIn) {
      showNotification("order", "Please login to order");
      return;
    }
    const checkoutItems = [{ product, quantity: 1 }];
    localStorage.setItem("checkoutItems", JSON.stringify(checkoutItems));
    navigate("/checkout?mode=instant");
  };

  const renderProductCard = (product) => (
    <div
      key={product.id}
      className="bg-white p-5 rounded shadow-md flex flex-col transition-transform transform hover:shadow-lg"
    >
      <img
        src={product.imageUrl || "/shopping.webp"}
        alt={product.name}
        className="w-full h-52 object- mb-3 rounded cursor-pointer hover:opacity-90 transition-opacity duration-300"
        onClick={() => viewProductDetails(product.id)}
      />
      <h3 className="text-md font-bold mb-1">{product.name}</h3>
      <p className="text-sm">
        <span className="font-semibold">Brand:</span>{" "}
        <span className="text-gray-600">{product.brand}</span>
      </p>
      <p className="text-sm">
        <span className="font-semibold">Category:</span>{" "}
        <span className="text-gray-600">{product.category}</span>
      </p>
      <p className="text-sm">
        <span className="font-semibold">Price:</span>{" "}
        <span className="text-gray-600">₹{product.price}</span>
      </p>

      <div className="flex gap-3 mt-3">
        <button
          onClick={() => handleAddToCart(product.id)}
          className="bg-cyan-500 text-white py-2 px-3 rounded-md hover:bg-cyan-600 text-sm flex-1 transition-transform duration-300 transform "
        >
          Add to Cart
        </button>
        <button
          onClick={() => handleOrderNow(product)}
          className="bg-gray-500 text-white py-2 px-3 rounded-md hover:bg-gray-600 text-sm flex-1 transition-transform duration-300 transform "
        >
          Order Now
        </button>
      </div>

      {(buttonMessages[product.id] || buttonMessages["order"]) && (
        <div className="bg-gray-500 text-white text-xs px-2 py-1 rounded mt-2">
          {buttonMessages[product.id] || buttonMessages["order"]}
        </div>
      )}
    </div>
  );

  const handleMyOrders = () => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn) {
      alert("Please login to view your orders");
      navigate("/login");
      return;
    }
    setActiveTab("My Orders");
    navigate("/my-orders");
  };

  const Loader = () => (
    <div className="flex justify-center items-center min-h-screen">
      <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          // Reverse geocoding using OpenStreetMap
          const res = await axios.get(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const address = res.data.address?.city
            ? `${res.data.address.city}, ${res.data.address.state}`
            : res.data.display_name;
          setLocation(address);
        } catch (err) {
          console.error("Failed to get address:", err);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        alert("Unable to retrieve your location.");
      }
    );
  };



  return (
    <div className="container mx-auto p-4 font-sans relative bg-[#EEEEEE] min-h-screen">
      {loading ? (
        <Loader />
      ) : (
        <>
          {/* HEADER */}
          <div className="sticky top-0 flex items-center justify-between mb-6 bg-[#EEEEEE] shadow p-4 gap-4 flex-wrap z-10">
            <img
              src="/falcon.jpg"
              alt="Falcon Logo"
              className="w-10 h-10 rounded-full object-cover"
            />

            {isLoggedIn ? (
              <div className="flex items-center gap-2">
                <div
                  className="bg-cyan-600 text-white px-4 py-2 rounded-md text-sm max-w-xs break-words transition"
                  title={location}
                >
                  {location || "Location not available"}
                </div>
                <button
                  onClick={() => {
                    getCurrentLocation(); // <-- call your location function
                    showNotification("success", "Location Updated!");
                  }}
                  className="bg-gray-500 text-white px-4 py-2 rounded-md text-sm hover:bg-gray-700 transition"
                >
                  Update Location
                </button>

                {buttonMessages["loc"] && (
                  <div className="bg-gray-500 text-white text-xs px-2 py-1 rounded mt-1">
                    {buttonMessages["loc"]}
                  </div>
                )}
              </div>
            ) : (
              <button className="bg-gray-500 text-white px-4 py-2 rounded-md text-xs hover:bg-gray-700 transition" onClick={getCurrentLocation}>
                {location || "Share Location"}
              </button>
            )}

            <div className="relative flex-grow min-w-[150px] max-w-md">
              <input
                type="text"
                placeholder={placeholderSuggestions[placeholderIndex]}
                className="border rounded-full px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-sky-300 transition text-sm"
                value={search}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {isLoggedIn ? (
              <>
                <Link
                  to="/mycart"
                  className="px-4 py-2 rounded-md text-sm bg-cyan-600 text-white hover:bg-cyan-800 transition"
                >
                  My Cart
                </Link>
                <button
                  onClick={handleMyOrders}
                  className={`px-4 py-2 rounded-md text-sm ${activeTab === "My Orders"
                    ? "bg-cyan-600 text-white"
                    : "bg-cyan-600 text-white"
                    } hover:bg-cyan-800 transition`}
                >
                  My Orders
                </button>
                <button
                  onClick={handleLogout}
                  className="bg-gray-500 text-white px-4 py-2 rounded-md text-sm hover:bg-gray-700 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="bg-gray-500 text-white px-3 py-2 rounded-md text-sm hover:bg-gray-700 transition"
              >
                Login
              </Link>
            )}
          </div>

          {/* CATEGORY TABS */}
          {activeTab === "Products" && (
            <div className="bg-[#EEEEEE] w-full sticky top-[68px] z-10 py-2">
              <div className="flex gap-2 overflow-x-auto px-4">
                {["All", ...new Set(products.map((p) => p.category))].map(
                  (cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1 rounded-full border ${activeCategory === cat
                        ? "bg-cyan-600 text-white border-white"
                        : "bg-gray-100 text-gray-700 border-gray-200"
                        } transition`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {/* MAIN CONTENT */}
          {activeTab === "Products" ? (
            activeCategory === "All" ? (
              Object.keys(groupedProducts).map((cat) => (
                <div key={cat} className="mb-6">
                  <h2 className="text-lg font-semibold mb-3">{cat}</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {groupedProducts[cat].map(renderProductCard)}
                  </div>
                </div>
              ))
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-6">
                {filteredBySearch
                  .filter((p) => p.category === activeCategory)
                  .map(renderProductCard)}
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {orders.length === 0 ? (
                <p className="text-gray-500">No orders found.</p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="border p-3 rounded-lg shadow-sm hover:shadow-md transition transform bg-cyan-600 hover:scale-105 text-white"
                  >
                    <h3 className="font-semibold text-md mb-1">
                      {order.productName}
                    </h3>
                    <p className="text-gray-200 mb-1">Price: ₹{order.price}</p>
                    <p className="text-gray-200 mb-1">
                      Supplier: {order.supplierAddress || "Unknown"}
                    </p>
                    <p className="text-gray-200 mb-1">
                      Estimated Delivery: {order.estimatedTime || "N/A"}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;

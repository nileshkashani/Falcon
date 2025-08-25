import React, { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Tooltip } from "react-leaflet";
import L from "leaflet";
import axios from "axios";
import "leaflet-routing-machine";
import { useParams, useNavigate } from "react-router-dom";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import "leaflet/dist/leaflet.css";



// Bike icon for Delivery Boy
const bikeIcon = new L.Icon({
  iconUrl: "/icon.png", // or host locally
  iconSize: [60, 60],
  iconAnchor: [15, 30],
  tooltipAnchor: [0, -20],
});

const DeliveryDetails = () => {
  const [totalDistance, setTotalDistance] = useState(null); // in meters
  const items = localStorage.getItem("checkoutItems");
  console.log("Checkout items:", items ? JSON.parse(items) : "No items in checkout")
  const { orderId } = useParams();
  const navigate = useNavigate();
  // Parse checkout items from localStorage
  const [checkoutItems, setCheckoutItems] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem("checkoutItems");
    if (stored) {
      try {
        setCheckoutItems(JSON.parse(stored));
      } catch (err) {
        console.error("Failed to parse checkoutItems:", err);
      }
    }
  }, []);
  const [deliveryData, setDeliveryData] = useState(null);      // { order, buyer }
  const [etaData, setEtaData] = useState(null);                // { seller, etaMinutes, ... }
  const [deliveryBoyData, setDeliveryBoyData] = useState(null);// { latitude, longitude, etaMinutes, name, ... }
  const [loading, setLoading] = useState(true);

  const mapRef = useRef(null);
  const routingControlRef = useRef(null);

  // 1) Fetch order + buyer
  useEffect(() => {
    if (!orderId) return;
    setLoading(true);

    axios
      .get(`http://localhost:8080/orders/${orderId}/delivery-details`)
      .then((res) => setDeliveryData(res.data))
      .catch((err) => console.error("Failed to fetch delivery details:", err))
      .finally(() => setLoading(false));
  }, [orderId]);

  // 2) Using the BUYER ID, fetch nearest seller and nearest delivery boy
  useEffect(() => {
    if (!deliveryData?.buyer?.id) return;
    const buyerId = deliveryData.buyer.id;

    const getNearestSeller = axios.get(`http://localhost:8080/users/${buyerId}/nearest-seller`);
    const getNearestDeliveryBoy = axios.get(`http://localhost:8080/users/${buyerId}/nearest-delivery-boy`);

    Promise.all([getNearestSeller, getNearestDeliveryBoy])
      .then(([sellerRes, deliveryBoyRes]) => {
        setEtaData(sellerRes.data);           // expects { seller: { latitude, longitude, name, ... }, etaMinutes, ... }
        setDeliveryBoyData(deliveryBoyRes.data); // expects { latitude, longitude, name, etaMinutes, ... }
      })
      .catch((err) => console.error("Failed to fetch nearest info:", err));
  }, [deliveryData]);

  // 3) Draw routing line when all coordinates are available
  useEffect(() => {
    const map = mapRef.current;
    const buyer = deliveryData?.buyer;
    const seller = etaData?.seller;
    const rider = deliveryBoyData;
    const distance = etaData?.distance || 0;

    if (!map || !buyer || !seller || !rider) return;

    // Convert to numbers
    const toNum = (v) => v != null ? Number(v) : 0;


    const riderLatLng = L.latLng(toNum(rider.latitude), toNum(rider.longitude));
    const sellerLatLng = L.latLng(toNum(seller.latitude), toNum(seller.longitude));
    const buyerLatLng = L.latLng(toNum(buyer.latitude), toNum(buyer.longitude));

    console.log("Routing waypoints:", riderLatLng, sellerLatLng, buyerLatLng);
    console.log(deliveryBoyData, etaData, deliveryData);
    // Remove previous routing control
    if (routingControlRef.current) {
      routingControlRef.current.remove();
      routingControlRef.current = null;
    }

    const control = L.Routing.control({
      waypoints: [riderLatLng, sellerLatLng, buyerLatLng],
      router: L.Routing.osrmv1({
        serviceUrl: "https://router.project-osrm.org/route/v1",
      }),
      lineOptions: { styles: [{ color: "blue", weight: 4 }] },
      addWaypoints: false,
      routeWhileDragging: false,
      draggableWaypoints: false,
      createMarker: () => null,
      show: false,
    })
      .on("routesfound", (e) => {
        const r = e.routes?.[0];
        if (r?.bounds) {
          map.fitBounds(r.bounds, { padding: [30, 30] });
        }
        console.log("Route found:", r?.summary);
        if (r?.summary) {
          setTotalDistance(r.summary.totalDistance ?? 0);
        } else {
          setTotalDistance(0);
        }
      })

      .on("routingerror", (e) => {
        console.error("Routing error:", e?.error || e);
      })
      .addTo(map);


    routingControlRef.current = control;

    return () => {
      if (routingControlRef.current) {
        routingControlRef.current.remove();
        routingControlRef.current = null;
      }
    };
  }, [deliveryData, etaData, deliveryBoyData]);

  if (loading) return <p>Loading...</p>;
  if (!deliveryData) return <p className="text-center mt-10 text-red-500">Failed to load delivery details.</p>;

  const { order, buyer } = deliveryData;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* 🔒 Inline fix for leaflet-routing-machine unwanted box */}
      <style>{`
      .leaflet-routing-container {
        display: none !important;
      }
    `}</style>

      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-cyan-700">Delivery Details</h2>
        <button
          onClick={() => navigate("/")}
          className="bg-cyan-600 text-white px-4 py-2 rounded hover:bg-cyan-700 transition"
        >
          Back to Home
        </button>
      </div>

      {/* Order Info */}
      <div className="bg-white shadow-md rounded-lg p-6 space-y-3 border">
        <p><strong>Order ID:</strong> {order.id}</p>
        <p><strong>Status:</strong> {order.status}</p>
        <p><strong>Buyer:</strong> {buyer.name}</p>
        <p><strong>Address:</strong> {buyer.address}</p>

        {/* If order is cancelled */}
        {order.status === "CANCELLED" && deliveryData.cancellation && (
          <div className="mt-4 p-3 border rounded bg-red-50 text-red-700">
            <h3 className="font-bold mb-2">Cancellation Details</h3>
            <p><strong>Reason:</strong> {deliveryData.cancellation.reason}</p>
            <p><strong>Cancelled At:</strong> {deliveryData.cancellation.timestamp}</p>
            <p><strong>Status:</strong> {deliveryData.cancellation.status}</p>

            {/* Payment Info */}
            {deliveryData.cancellation.paymentId && (
              <p><strong>Payment ID:</strong> {deliveryData.cancellation.paymentId}</p>
            )}
            {deliveryData.cancellation.amount && (
              <p><strong>Amount:</strong> ₹{deliveryData.cancellation.amount}</p>
            )}
            {deliveryData.cancellation.refundId && (
              <p><strong>Refund ID:</strong> {deliveryData.cancellation.refundId}</p>
            )}   
            {
              <p><strong>Refund Status:</strong> Pending</p>
            }
            <p><strong>Note:</strong>your refund will be credited in your accound within time peirod of 5-7 working days.</p>
          </div>
        )}



        {/* If multiple products */}
        {order.products && checkoutItems.length > 0 ? (
          <div>
            <strong>Products:</strong>
            <ul className="list-disc pl-6">
              {checkoutItems.map((p, idx) => (
                <li key={idx}>
                  {p.product?.name ?? "Unknown"} — {p.quantity}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <>
            <p><strong>Product:</strong> {order.productName}</p>
            <p><strong>Quantity:</strong> {order.quantity}</p>
          </>
        )}

      </div>



      {/* ETA Info (only if not cancelled) */}
      {order.status !== "CANCELLED" && etaData && deliveryBoyData && (
        <div className="bg-white shadow-md rounded-lg p-6 space-y-3 border">
          <p>
            <strong>Delivery Route:</strong> Delivery Boy → Product Seller → You
          </p>
          <p>
            <strong>Distance: </strong>
            {totalDistance !== null
              ? (totalDistance / 1000).toFixed(2) + " km"
              : "Calculating..."}
          </p>

          <p>
            <strong>Estimated Arrival:</strong>{" "}
            {(deliveryBoyData?.etaMinutes != null && etaData?.etaMinutes != null)
              ? (Number(deliveryBoyData.etaMinutes) + Number(etaData.etaMinutes)).toFixed(0) + " mins"
              : "Calculating..."}

          </p>
        </div>
      )}

      {/* Map (only if not cancelled) */}
      {order.status !== "CANCELLED" &&
        buyer.latitude &&
        buyer.longitude && (
          <div className="bg-white shadow-md rounded-lg border overflow-hidden">
            <MapContainer
              center={[Number(buyer.latitude), Number(buyer.longitude)]}
              zoom={13}
              style={{ height: "400px", width: "100%" }}
              whenCreated={(map) => (mapRef.current = map)}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              {/* Delivery Boy */}
              {deliveryBoyData?.latitude && deliveryBoyData?.longitude && (
                <Marker
                  position={[
                    Number(deliveryBoyData.latitude),
                    Number(deliveryBoyData.longitude),
                  ]}
                  icon={bikeIcon}
                >
                  <Tooltip permanent direction="top">
                    Delivery Boy
                  </Tooltip>
                </Marker>
              )}

              {/* Seller */}
              {etaData?.seller?.latitude && etaData?.seller?.longitude && (
                <Marker
                  position={[
                    Number(etaData.seller.latitude),
                    Number(etaData.seller.longitude),
                  ]}
                >
                  <Tooltip permanent direction="top">Product Seller</Tooltip>
                </Marker>
              )}

              {/* Buyer */}
              <Marker
                position={[Number(buyer.latitude), Number(buyer.longitude)]}
              >
                <Tooltip permanent direction="top">
                  Buyer ({buyer.name})
                </Tooltip>
              </Marker>
            </MapContainer>
          </div>
        )}
    </div>
  );
};

export default DeliveryDetails;

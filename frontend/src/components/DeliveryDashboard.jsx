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
  iconUrl: "/icon.png",
  iconSize: [60, 60],
  iconAnchor: [15, 30],
  tooltipAnchor: [0, -20],
});

const DeliveryDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [checkoutItems, setCheckoutItems] = useState([]);
  const [deliveryData, setDeliveryData] = useState(null);
  const [etaData, setEtaData] = useState(null);
  const [deliveryBoyData, setDeliveryBoyData] = useState(null);
  const [totalDistance, setTotalDistance] = useState(null);

  // Loader states
  const [loading, setLoading] = useState(true);
  const [routeReady, setRouteReady] = useState(false);
  const [minTimePassed, setMinTimePassed] = useState(false);

  const mapRef = useRef(null);
  const routingControlRef = useRef(null);

  // Load checkout items from localStorage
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

  // Fetch order + buyer details
  useEffect(() => {
    if (!orderId) return;

    setLoading(true);
    setRouteReady(false);
    setMinTimePassed(false);

    const timer = setTimeout(() => setMinTimePassed(true), 1000); // enforce 1s minimum

    axios
      .get(`http://localhost:8080/orders/${orderId}/delivery-details`)
      .then(async (res) => {
        const deliveryDetails = res.data;
        setDeliveryData(deliveryDetails);

        if (deliveryDetails?.buyer?.id) {
          const buyerId = deliveryDetails.buyer.id;

          try {
            const [sellerRes, deliveryBoyRes] = await Promise.all([
              axios.get(`http://localhost:8080/users/${buyerId}/nearest-seller`),
              axios.get(`http://localhost:8080/users/${buyerId}/nearest-delivery-boy`),
            ]);
            setEtaData(sellerRes.data);
            setDeliveryBoyData(deliveryBoyRes.data);
          } catch (err) {
            console.error("Failed to fetch nearest info:", err);
          }
        }
      })
      .catch((err) => console.error("Failed to fetch delivery details:", err));

    return () => clearTimeout(timer);
  }, [orderId]);

  // End loader only when both conditions are met
  useEffect(() => {
    if (minTimePassed && routeReady) {
      setLoading(false);
    }
  }, [minTimePassed, routeReady]);

  // Draw routing line only when all three are ready
  useEffect(() => {
    const map = mapRef.current;
    const buyer = deliveryData?.buyer;
    const seller = etaData?.seller;
    const rider = deliveryBoyData;

    if (
      !map ||
      !buyer?.latitude ||
      !buyer?.longitude ||
      !seller?.latitude ||
      !seller?.longitude ||
      !rider?.latitude ||
      !rider?.longitude
    ) {
      return;
    }

    const toNum = (v) => (typeof v === "string" ? Number(v) : v);

    const riderLatLng = L.latLng(toNum(rider.latitude), toNum(rider.longitude));
    const sellerLatLng = L.latLng(toNum(seller.latitude), toNum(seller.longitude));
    const buyerLatLng = L.latLng(toNum(buyer.latitude), toNum(buyer.longitude));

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
      draggableWaypoints: false,
      createMarker: () => null,
      show: false,
    })
      .on("routesfound", (e) => {
        const r = e.routes?.[0];
        if (r?.bounds) {
          map.fitBounds(r.bounds, { padding: [30, 30] });
        }
        setTotalDistance(r?.summary?.totalDistance ?? 0);
        setRouteReady(true); // ✅ route is ready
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

  const Loader = () => (
    <div className="flex justify-center items-center min-h-screen">
      <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (loading) return <Loader />;

  if (!deliveryData)
    return <p className="text-center mt-10 text-red-500">Failed to load delivery details.</p>;

  const { order, buyer } = deliveryData;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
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

        {order.status === "CANCELLED" && order.cancellation && (
          <div className="mt-4 p-3 border rounded bg-red-50 text-red-700">
            <h3 className="font-bold mb-2">Cancellation Details</h3>
            <p><strong>Reason:</strong> {order.cancellation.reason}</p>
            <p><strong>Cancelled At:</strong> {order.cancellation.timestamp}</p>
            <p><strong>Status:</strong> {order.cancellation.status}</p>
            {order.paymentId && <p><strong>Payment ID:</strong> {order.paymentId}</p>}
            {order.amount && <p><strong>Amount:</strong> ₹{order.amount}</p>}
            {order.refundId ? (
              <p><strong>Refund ID:</strong> {order.refundId}</p>
            ) : (
              <p><strong>Refund Status:</strong> Pending</p>
            )}
          </div>
        )}

        {order.products ? (
          <div>
            <strong>Products:</strong>
            <ul className="list-disc pl-6">
              {checkoutItems.map((p, idx) => (
                <li key={idx}>
                  {p.product?.name} — {p.quantity}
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

      {/* ETA Info */}
      {order.status !== "CANCELLED" && etaData && deliveryBoyData && (
        <div className="bg-white shadow-md rounded-lg p-6 space-y-3 border">
          <p><strong>Delivery Route:</strong> Delivery Boy → Product Seller → You</p>
          <p>
            <strong>Distance: </strong>
            {totalDistance !== null ? (totalDistance / 1000).toFixed(2) + " km" : "Calculating..."}
          </p>
          <p>
            <strong>Estimated Arrival:</strong>{" "}
            {deliveryBoyData?.etaMinutes && etaData?.etaMinutes
              ? (Number(deliveryBoyData.etaMinutes) + Number(etaData.etaMinutes)).toFixed(0) + " mins"
              : "Calculating..."}
          </p>
        </div>
      )}

      {/* Map */}
      {order.status !== "CANCELLED" && buyer.latitude && buyer.longitude && (
        <div className="bg-white shadow-md rounded-lg border overflow-hidden">
          <MapContainer
            center={[Number(buyer.latitude), Number(buyer.longitude)]}
            zoom={13}
            style={{ height: "400px", width: "100%" }}
            whenCreated={(map) => (mapRef.current = map)}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            {deliveryBoyData?.latitude && deliveryBoyData?.longitude && (
              <Marker
                position={[Number(deliveryBoyData.latitude), Number(deliveryBoyData.longitude)]}
                icon={bikeIcon}
              >
                <Tooltip permanent direction="top">Delivery Boy</Tooltip>
              </Marker>
            )}

            {etaData?.seller?.latitude && etaData?.seller?.longitude && (
              <Marker position={[Number(etaData.seller.latitude), Number(etaData.seller.longitude)]}>
                <Tooltip permanent direction="top">Product Seller</Tooltip>
              </Marker>
            )}

            <Marker position={[Number(buyer.latitude), Number(buyer.longitude)]}>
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

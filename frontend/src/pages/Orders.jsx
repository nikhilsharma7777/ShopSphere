import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const statusBadgeStyle = (status) => {
  switch (status) {
    case "Delivered":
      return "bg-green-50 text-green-700 border-green-200";
    case "Shipped":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Processing":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Cancelled":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const fetchOrders = async () => {
    try {
      const res = await axiosInstance.get("/orders/get-orders");
      const list = Array.isArray(res.data) ? res.data : res.data.orders || [];
      setOrders(list);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load your orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    setMsg("");
    setError("");
    setCancellingId(orderId);

    try {
      await axiosInstance.put(`/orders/cancel-order/${orderId}`);
      setMsg("Order cancelled successfully.");
      await fetchOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel order");
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500">
        Loading your orders...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
          My Orders
        </h1>
        <Link
          to="/"
          className="text-sm font-semibold text-indigo-600 hover:underline"
        >
          Continue Shopping →
        </Link>
      </div>

      {msg && (
        <div className="p-3.5 text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl">
          {msg}
        </div>
      )}
      {error && (
        <div className="p-3.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-4">
          <p className="text-gray-500">You haven't placed any orders yet.</p>
          <Link
            to="/"
            className="inline-block px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition"
          >
            Browse Footwear
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const currentStatus = order.orderStatus || "Pending";
            const canCancel =
              currentStatus === "Pending" || currentStatus === "Processing";

            const addr = order.shippingAddress;
            const formattedAddress =
              typeof addr === "string"
                ? addr
                : addr
                  ? [addr.address, addr.city, addr.state, addr.postalCode]
                      .filter(Boolean)
                      .join(", ")
                  : "";

            return (
              <div
                key={order._id}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
              >
                {/* Order Summary Header */}
                <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="grid grid-cols-2 sm:flex sm:items-center gap-4 sm:gap-8 text-sm">
                    <div>
                      <p className="text-xs text-gray-500">Order ID</p>
                      <p className="font-mono font-bold text-gray-900">
                        #{order._id?.slice(-8)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Date</p>
                      <p className="font-semibold text-gray-900">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                              { timeZone: "Asia/Kolkata" },
                            )
                          : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Payment</p>
                      <p className="font-bold text-gray-900">
                        {order.paymentMethod || "COD"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Total</p>
                      <p className="font-extrabold text-gray-900">
                        ₹{order.totalAmount}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 text-xs font-semibold rounded-full border ${statusBadgeStyle(
                        currentStatus,
                      )}`}
                    >
                      {currentStatus}
                    </span>

                    {canCancel && (
                      <button
                        type="button"
                        disabled={cancellingId === order._id}
                        onClick={() => handleCancelOrder(order._id)}
                        className="px-3.5 py-1.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 disabled:opacity-50 rounded-xl transition cursor-pointer"
                      >
                        {cancellingId === order._id
                          ? "Cancelling..."
                          : "Cancel Order"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Delivery Address Bar */}
                {(formattedAddress || addr?.phone) && (
                  <div className="px-4 sm:px-6 py-2.5 bg-gray-50/70 border-b border-gray-100 text-xs text-gray-600">
                    {formattedAddress && (
                      <span>
                        <strong className="text-gray-800">Deliver to:</strong>{" "}
                        {formattedAddress}
                      </span>
                    )}
                    {addr?.phone && (
                      <span>
                        {" "}
                        | <strong className="text-gray-800">Phone:</strong>{" "}
                        {addr.phone}
                      </span>
                    )}
                  </div>
                )}

                {/* Order Items */}
                <div className="divide-y divide-gray-100">
                  {(order.items || []).map((item, idx) => {
                    const productObj =
                      typeof item.product === "object" ? item.product : null;
                    const productId = productObj?._id || item.product;
                    const imageSrc =
                      productObj?.images?.[0] ||
                      productObj?.image ||
                      item.images?.[0] ||
                      item.image;
                    const itemName =
                      item.name || productObj?.name || "Footwear Item";
                    const unitPrice = Number(
                      item.price ?? productObj?.price ?? 0,
                    );
                    const qty = Number(item.quantity || 1);

                    return (
                      <div
                        key={item._id || `${productId}-${idx}`}
                        className="p-4 sm:px-6 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          {imageSrc ? (
                            <img
                              src={imageSrc}
                              alt={itemName}
                              className="w-16 h-16 rounded-xl object-cover bg-gray-100 border border-gray-100 shrink-0"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-xl bg-gray-200 flex items-center justify-center text-xs text-gray-500 shrink-0">
                              Item
                            </div>
                          )}

                          <div className="min-w-0">
                            {productId ? (
                              <Link
                                to={`/product/${productId}`}
                                className="font-bold text-gray-900 hover:text-indigo-600 transition block truncate"
                              >
                                {itemName}
                              </Link>
                            ) : (
                              <p className="font-bold text-gray-900 truncate">
                                {itemName}
                              </p>
                            )}

                            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mt-1">
                              <span>
                                Qty: {qty} × ₹{unitPrice}
                              </span>
                              {item.size && (
                                <span className="px-2 py-0.5 font-semibold rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                                  Size: {item.size}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <p className="font-extrabold text-gray-900 shrink-0">
                          ₹{unitPrice * qty}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;

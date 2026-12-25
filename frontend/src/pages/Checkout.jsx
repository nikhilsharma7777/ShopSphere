import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const GET_CART_API = "/cart/get-cart";
const CLEAR_CART_API = "/cart/clear-cart";
const CREATE_ORDER_API = "/orders/create-order";
const MOCK_PAYMENT_BASE = "/payments/mock-payment";

const Checkout = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    shippingAddress: "",
    city: "",
    phoneNumber: "",
    pinCode: "",
    state: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [mockOutcome, setMockOutcome] = useState("success");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await axiosInstance.get(GET_CART_API);
        const cartData = res.data.cart || res.data;
        const cartItems = Array.isArray(cartData?.items) ? cartData.items : [];
        if (cartItems.length === 0) {
          navigate("/cart");
          return;
        }
        setItems(cartItems);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load cart for checkout",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [navigate]);

  const handleInputChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const subtotal = items.reduce((sum, item) => {
    const prod = item.product || item.productId || item;
    return sum + (prod.price || 0) * item.quantity;
  }, 0);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const formattedItems = items.map((item) => {
        const prod = item.product || item.productId || item;
        return {
          product: prod._id,
          size: item.size || prod.sizes?.[0] || "UK 8",
          quantity: Number(item.quantity),
        };
      });

      const orderPayload = {
        items: formattedItems,
        shippingAddress: formData.shippingAddress.trim(),
        city: formData.city.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        pinCode: formData.pinCode.trim(),
        state: formData.state.trim(),
        paymentMethod,
      };

      const orderRes = await axiosInstance.post(CREATE_ORDER_API, orderPayload);
      const createdOrder = orderRes.data.order || orderRes.data;

      if (paymentMethod === "Mock" && createdOrder?._id) {
        const orderId = createdOrder._id;
        const initRes = await axiosInstance.post(
          `${MOCK_PAYMENT_BASE}/${orderId}`,
        );
        const mockPaymentId = initRes.data?.payment?.mockPaymentId;

        await axiosInstance.post(
          `${MOCK_PAYMENT_BASE}/${orderId}/${mockOutcome}`,
          {
            mockPaymentId,
            ...(mockOutcome === "failure" && {
              reason: "Simulated gateway failure",
            }),
          },
        );
      }

      await axiosInstance.delete(CLEAR_CART_API).catch(() => {});
      navigate("/orders");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Order placement failed. Please check your details.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500">
        Preparing checkout...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <Link
        to="/cart"
        className="inline-block text-sm text-indigo-600 hover:underline mb-3 sm:mb-4"
      >
        &larr; Back to Cart
      </Link>

      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
        Checkout
      </h1>

      {error && (
        <div className="mb-6 p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8"
      >
        {/* Left: Shipping & Payment Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
              Shipping Address
            </h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Street Address
              </label>
              <input
                type="text"
                name="shippingAddress"
                required
                value={formData.shippingAddress}
                onChange={handleInputChange}
                placeholder="House No., Building, Street, Landmark"
                className="w-full px-3 py-2.5 text-base sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phoneNumber"
                  required
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  placeholder="9876543210"
                  className="w-full px-3 py-2.5 text-base sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pin Code
                </label>
                <input
                  type="text"
                  name="pinCode"
                  required
                  value={formData.pinCode}
                  onChange={handleInputChange}
                  placeholder="171202"
                  className="w-full px-3 py-2.5 text-base sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="Pragatinagar"
                  className="w-full px-3 py-2.5 text-base sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  name="state"
                  required
                  value={formData.state}
                  onChange={handleInputChange}
                  placeholder="Himachal Pradesh"
                  className="w-full px-3 py-2.5 text-base sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
              Payment Method
            </h2>

            <div className="space-y-3">
              <label className="flex items-start sm:items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 sm:mt-0 text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <p className="font-medium text-gray-900 text-sm sm:text-base">
                    Cash on Delivery (COD)
                  </p>
                  <p className="text-xs text-gray-500">
                    Pay when your order arrives at your doorstep
                  </p>
                </div>
              </label>

              <label className="flex items-start sm:items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Mock"
                  checked={paymentMethod === "Mock"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 sm:mt-0 text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <p className="font-medium text-gray-900 text-sm sm:text-base">
                    Mock Payment Gateway
                  </p>
                  <p className="text-xs text-gray-500">
                    Simulate instant online payment
                  </p>
                </div>
              </label>

              {paymentMethod === "Mock" && (
                <div className="sm:ml-7 p-3 bg-indigo-50 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-medium text-indigo-900">
                    Simulate Gateway Outcome:
                  </span>
                  <select
                    value={mockOutcome}
                    onChange={(e) => setMockOutcome(e.target.value)}
                    className="text-xs bg-white border border-indigo-200 rounded px-2.5 py-1.5 text-gray-800"
                  >
                    <option value="success">Simulate Success</option>
                    <option value="failure">Simulate Failure</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 h-fit shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
            Order Summary
          </h2>

          <div className="space-y-3 max-h-60 overflow-y-auto">
            {items.map((item) => {
              const prod = item.product || item.productId || item;
              const itemSize = item.size || "UK 8";
              return (
                <div
                  key={item._id || `${prod._id}-${itemSize}`}
                  className="flex items-start justify-between gap-2 text-sm"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-gray-800 font-medium truncate">
                      {prod.name} &times; {item.quantity}
                    </p>
                    <span className="inline-block mt-0.5 px-2 py-0.5 text-[11px] font-semibold rounded bg-indigo-50 text-indigo-700">
                      Size: {itemSize}
                    </span>
                  </div>
                  <span className="font-semibold text-gray-900 shrink-0">
                    ₹{(prod.price || 0) * item.quantity}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-gray-100 pt-3 flex justify-between text-sm text-gray-600">
            <span>Shipping</span>
            <span className="text-green-600 font-medium">Free</span>
          </div>

          <div className="border-t border-gray-100 pt-3 flex justify-between text-base font-bold text-gray-900">
            <span>Total Payable</span>
            <span>₹{subtotal}</span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg transition cursor-pointer"
          >
            {submitting ? "Placing Order..." : "Place Order"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Checkout;

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingKey, setUpdatingKey] = useState(null);
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const res = await axiosInstance.get("/cart/get-cart");
      const items =
        res.data?.cart?.items ||
        res.data?.items ||
        (Array.isArray(res.data) ? res.data : []);
      setCartItems(items);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleUpdateQuantity = async (
    productId,
    size,
    newQuantity,
    itemKey,
  ) => {
    if (newQuantity < 1) return;
    setUpdatingKey(itemKey);
    try {
      await axiosInstance.put(`/cart/update-cart/${productId}`, {
        quantity: newQuantity,
        size,
      });
      await fetchCart();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update quantity");
    } finally {
      setUpdatingKey(null);
    }
  };

  const handleRemoveItem = async (productId, size, itemKey) => {
    setUpdatingKey(itemKey);
    try {
      await axiosInstance.delete(`/cart/remove-from-cart/${productId}`, {
        params: size ? { size } : {},
      });
      await fetchCart();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove item");
    } finally {
      setUpdatingKey(null);
    }
  };

  const handleClearCart = async () => {
    if (!window.confirm("Clear all items from your cart?")) return;
    try {
      await axiosInstance.delete("/cart/clear-cart");
      setCartItems([]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to clear cart");
    }
  };

  const totalAmount = cartItems.reduce((sum, item) => {
    const product = item.product || item;
    const price = Number(product?.price || 0);
    return sum + price * Number(item.quantity || 1);
  }, 0);

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500">
        Loading your cart...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
          Your Shopping Cart
        </h1>
        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={handleClearCart}
            className="text-sm text-red-600 hover:underline font-medium cursor-pointer"
          >
            Clear Cart
          </button>
        )}
      </div>

      {error && (
        <div className="p-3 mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
          {error}
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-4">
          <p className="text-gray-500">Your shopping cart is empty.</p>
          <Link
            to="/"
            className="inline-block px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {cartItems.map((item) => {
            const product = item.product || item;
            const productId = product?._id || item.productId;
            const itemSize = item.size || "UK 8";
            const itemKey = item._id || `${productId}-${itemSize}`;
            const imageSrc = product?.images?.[0] || product?.image;
            const unitPrice = Number(product?.price || 0);
            const qty = Number(item.quantity || 1);
            const isBusy = updatingKey === itemKey;

            return (
              <div
                key={itemKey}
                className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  {imageSrc ? (
                    <img
                      src={imageSrc}
                      alt={product?.name || "Product"}
                      className="w-20 h-20 rounded-xl object-cover bg-gray-100 border border-gray-100 shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-gray-200 flex items-center justify-center text-xs text-gray-500 shrink-0">
                      Item
                    </div>
                  )}

                  <div>
                    <Link
                      to={`/product/${productId}`}
                      className="text-lg font-bold text-gray-900 hover:text-indigo-600 transition"
                    >
                      {product?.name}
                    </Link>
                    <p className="text-sm text-gray-500 mt-0.5">
                      ₹{unitPrice} each
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      <span className="inline-block px-2.5 py-0.5 text-xs font-semibold rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                        Size: {itemSize}
                      </span>
                      {product?.color && (
                        <span className="text-xs text-gray-500">
                          • {product.color}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6">
                  <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden">
                    <button
                      type="button"
                      disabled={qty <= 1 || isBusy}
                      onClick={() =>
                        handleUpdateQuantity(
                          productId,
                          itemSize,
                          qty - 1,
                          itemKey,
                        )
                      }
                      className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 py-1.5 text-sm font-semibold text-gray-900">
                      {qty}
                    </span>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        handleUpdateQuantity(
                          productId,
                          itemSize,
                          qty + 1,
                          itemKey,
                        )
                      }
                      className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      handleRemoveItem(productId, itemSize, itemKey)
                    }
                    className="text-sm font-medium text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>

                  <p className="text-lg font-extrabold text-gray-900 min-w-20 text-right">
                    ₹{unitPrice * qty}
                  </p>
                </div>
              </div>
            );
          })}

          <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm mt-6">
            <div>
              <p className="text-sm text-gray-500">Subtotal</p>
              <p className="text-2xl font-extrabold text-gray-900">
                ₹{totalAmount}
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/checkout")}
              className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;

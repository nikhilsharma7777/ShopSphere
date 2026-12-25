import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [busyId, setBusyId] = useState(null);

  const fetchWishlist = async () => {
    try {
      const res = await axiosInstance.get("/wishlist/get-wishlist");
      const items =
        res.data?.wishlist?.products ||
        res.data?.wishlist?.items ||
        res.data?.products ||
        res.data?.wishlist ||
        (Array.isArray(res.data) ? res.data : []);
      setWishlistItems(Array.isArray(items) ? items : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load wishlist");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (productId) => {
    setMsg("");
    setError("");
    setBusyId(productId);
    try {
      await axiosInstance.delete(`/wishlist/remove/${productId}`);
      setWishlistItems((prev) =>
        prev.filter((item) => {
          const prod = item.product || item;
          return prod._id !== productId;
        }),
      );
      setMsg("Removed from wishlist");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove item");
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveToCart = async (product) => {
    setMsg("");
    setError("");
    setBusyId(product._id);
    try {
      await axiosInstance.post("/cart/add-cart", {
        productId: product._id,
        quantity: 1,
      });
      await axiosInstance.delete(`/wishlist/remove/${product._id}`);
      setWishlistItems((prev) =>
        prev.filter((item) => {
          const prod = item.product || item;
          return prod._id !== product._id;
        }),
      );
      setMsg(`Moved "${product.name}" to your cart!`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to move item to cart");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500">
        Loading your wishlist...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
          My Wishlist ({wishlistItems.length})
        </h1>
        <Link
          to="/"
          className="text-sm font-semibold text-indigo-600 hover:underline"
        >
          Explore Storefront →
        </Link>
      </div>

      {msg && (
        <div className="p-3.5 mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl">
          {msg}
        </div>
      )}
      {error && (
        <div className="p-3.5 mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
          {error}
        </div>
      )}

      {wishlistItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-4">
          <p className="text-gray-500">Your wishlist is currently empty.</p>
          <Link
            to="/"
            className="inline-block px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((item) => {
            const product = item.product || item;
            const imageSrc = product?.images?.[0] || product?.image;
            const inStock = Number(product?.stock || 0) > 0;

            return (
              <div
                key={item._id || product._id}
                className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <Link to={`/product/${product._id}`} className="block">
                    {imageSrc ? (
                      <img
                        src={imageSrc}
                        alt={product.name || "Product"}
                        className="w-full h-56 object-cover bg-gray-100"
                      />
                    ) : (
                      <div className="w-full h-56 bg-gray-200 flex items-center justify-center text-sm text-gray-500">
                        No Image
                      </div>
                    )}
                  </Link>

                  <div className="p-4 space-y-1.5">
                    {product.category && (
                      <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                        {product.category}
                      </p>
                    )}
                    <Link
                      to={`/product/${product._id}`}
                      className="block text-lg font-bold text-gray-900 hover:text-indigo-600 transition line-clamp-1"
                    >
                      {product.name}
                    </Link>
                    <p className="text-lg font-extrabold text-gray-900">
                      ₹{product.price}
                    </p>
                    <p
                      className={`text-xs font-medium ${
                        inStock ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {inStock ? `${product.stock} in stock` : "Out of stock"}
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-0 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!inStock || busyId === product._id}
                    onClick={() => handleMoveToCart(product)}
                    className="flex-1 py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                  >
                    {inStock ? "Move to Cart" : "Out of Stock"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === product._id}
                    onClick={() => handleRemove(product._id)}
                    className="py-2.5 px-3.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Wishlist;

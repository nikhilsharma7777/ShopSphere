import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const DEFAULT_SIZES = ["UK 7", "UK 8", "UK 9", "UK 10"];

const getIsAdmin = () => {
  try {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    return storedUser?.role === "admin";
  } catch {
    return false;
  }
};

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isAdmin = getIsAdmin();

  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("UK 7");
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axiosInstance.get(`/products/${id}`);
        const data = res.data.product || res.data;
        setProduct(data);

        const sizes =
          Array.isArray(data.sizes) && data.sizes.length > 0
            ? data.sizes
            : DEFAULT_SIZES;
        setSelectedSize(sizes[0]);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load product details",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2500);
  };

  const handleAddToCart = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    setError("");
    setBusy(true);

    try {
      await axiosInstance.post("/cart/add-cart", {
        productId: product._id,
        quantity,
        size: selectedSize,
      });
      showToast(
        `Added ${quantity} × "${product.name}" (${selectedSize}) to cart!`,
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add to cart");
    } finally {
      setBusy(false);
    }
  };

  const handleBuyNow = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    setError("");
    setBusy(true);

    try {
      await axiosInstance.post("/cart/add-cart", {
        productId: product._id,
        quantity,
        size: selectedSize,
      });
      navigate("/checkout");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to proceed to checkout");
      setBusy(false);
    }
  };

  const handleAddToWishlist = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    setError("");
    setBusy(true);

    try {
      await axiosInstance.post("/wishlist/add-wishlist", {
        productId: product._id,
      });
      showToast(`Saved "${product.name}" to wishlist!`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Already in wishlist or failed to save",
      );
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500">
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-gray-600">{error || "Product not found."}</p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  const imageSrc = product.images?.[0] || product.image;
  const availableSizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : DEFAULT_SIZES;
  const maxStock = Number(product.stock || 0);
  const inStock = maxStock > 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <Link
        to="/"
        className="inline-block text-sm font-medium text-indigo-600 hover:underline"
      >
        &larr; Back to Products
      </Link>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-xl border border-slate-700">
          {toast}
        </div>
      )}

      {error && (
        <div className="p-3.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
          {error}
        </div>
      )}

      <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-2">
        {/* Left: Product Image + Floating Wishlist Button (customers only) */}
        <div className="relative bg-gray-100 min-h-80 sm:min-h-105">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sm text-gray-400">
              No Image Available
            </div>
          )}

          {!isAdmin && (
            <button
              type="button"
              disabled={busy}
              onClick={handleAddToWishlist}
              title="Save to Wishlist"
              aria-label="Save to Wishlist"
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-gray-700 hover:text-rose-600 flex items-center justify-center text-lg shadow-md transition cursor-pointer disabled:opacity-50"
            >
              ♥
            </button>
          )}
        </div>

        {/* Right: Product Details, Size, Quantity & Action Buttons */}
        <div className="p-6 sm:p-10 flex flex-col justify-center space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold uppercase tracking-wider text-indigo-600">
              {product.category}
              {product.brand ? ` • ${product.brand}` : ""}
            </span>
            {product.gender && (
              <span className="px-2.5 py-0.5 font-semibold rounded-full bg-gray-100 text-gray-700">
                {product.gender}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              {product.name}
            </h1>
            <p className="text-2xl font-extrabold text-gray-900">
              ₹{product.price}
            </p>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">
            {product.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <p className="text-gray-600">
              Availability:{" "}
              <span
                className={`font-semibold ${
                  inStock ? "text-green-600" : "text-red-600"
                }`}
              >
                {inStock ? `${maxStock} in stock` : "Out of stock"}
              </span>
            </p>
            {product.color && (
              <p className="text-gray-600">
                Color:{" "}
                <span className="font-semibold text-gray-900">
                  {product.color}
                </span>
              </p>
            )}
          </div>

          {/* UK Size Selector */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">
                {isAdmin ? "Available Sizes:" : "Select Size:"}
              </span>
              {!isAdmin && (
                <span className="font-bold text-indigo-600">
                  {selectedSize}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map((size) => {
                const active = !isAdmin && selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                      active
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                        : "bg-white text-gray-800 border-gray-300 hover:border-indigo-400"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Action Buttons */}
          {isAdmin ? (
            <div className="pt-2">
              <Link
                to="/admin"
                className="block w-full py-3.5 px-5 text-center bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-2xl shadow-sm transition"
              >
                Manage Product in Admin Dashboard
              </Link>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4 pt-1">
                <span className="text-sm font-medium text-gray-700">
                  Quantity:
                </span>
                <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    disabled={quantity <= 1 || busy}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 py-1.5 text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 text-sm font-bold text-gray-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={!inStock || quantity >= maxStock || busy}
                    onClick={() =>
                      setQuantity((q) => Math.min(maxStock, q + 1))
                    }
                    className="px-3.5 py-1.5 text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={!inStock || busy}
                  onClick={handleAddToCart}
                  className="w-full py-3.5 px-5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 disabled:opacity-50 text-sm font-bold rounded-2xl transition cursor-pointer"
                >
                  {inStock
                    ? `Add ${quantity} (${selectedSize}) to Cart`
                    : "Out of Stock"}
                </button>

                <button
                  type="button"
                  disabled={!inStock || busy}
                  onClick={handleBuyNow}
                  className="w-full py-3.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 text-sm font-bold rounded-2xl shadow-sm transition cursor-pointer"
                >
                  Buy Now
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const CATEGORIES = ["All", "Running", "Sneakers", "Training", "Casual"];
const GENDERS = ["All", "Men", "Women", "Unisex", "Kids"];

const getIsAdmin = () => {
  try {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    return storedUser?.role === "admin";
  } catch {
    return false;
  }
};

const Home = () => {
  const navigate = useNavigate();
  const isAdmin = getIsAdmin();

  const [products, setProducts] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedGender, setSelectedGender] = useState("All");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(keyword.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [keyword]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError("");
      try {
        const params = {
          page,
          limit: 12,
        };
        if (debouncedKeyword) params.keyword = debouncedKeyword;
        if (selectedCategory !== "All") params.category = selectedCategory;
        if (selectedGender !== "All") params.gender = selectedGender;
        if (sort) params.sort = sort;

        const res = await axiosInstance.get("/products/get-all", { params });

        const list = Array.isArray(res.data)
          ? res.data
          : res.data.products || [];

        setProducts(list);
        setTotalPages(res.data.totalPages || 1);
        setTotalProducts(res.data.totalProducts ?? list.length);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load products",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [page, debouncedKeyword, selectedCategory, selectedGender, sort]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2500);
  };

  const handleQuickAddToCart = async (product) => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const defaultSize = product.sizes?.[0] || "UK 8";
    setError("");
    setBusyId(product._id);

    try {
      await axiosInstance.post("/cart/add-cart", {
        productId: product._id,
        quantity: 1,
        size: defaultSize,
      });
      showToast(`Added "${product.name}" (${defaultSize}) to cart!`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add to cart");
    } finally {
      setBusyId(null);
    }
  };

  const handleBuyNow = async (product) => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const defaultSize = product.sizes?.[0] || "UK 8";
    setError("");
    setBusyId(product._id);

    try {
      await axiosInstance.post("/cart/add-cart", {
        productId: product._id,
        quantity: 1,
        size: defaultSize,
      });
      navigate("/checkout");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to proceed to checkout");
      setBusyId(null);
    }
  };

  const handleAddToWishlist = async (e, product) => {
    e.preventDefault();
    e.stopPropagation();

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    setError("");
    setBusyId(product._id);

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
      setBusyId(null);
    }
  };

  const resetFilters = () => {
    setKeyword("");
    setDebouncedKeyword("");
    setSelectedCategory("All");
    setSelectedGender("All");
    setSort("");
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Hero Banner */}
      <div className="bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 rounded-full">
            ShopSphere Footwear Collection
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Find Your Next Pair
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Explore {totalProducts || 40}+ curated pairs across Running,
            Sneakers, Training, and Casual styles with UK sizing.
          </p>
        </div>

        {/* Search Input */}
        <div className="w-full md:w-80">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search Nike, Ultraboost, Vans..."
            className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder-slate-300 focus:outline-none focus:bg-white/15 focus:border-indigo-400 transition"
          />
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-xl border border-slate-700">
          {toast}
        </div>
      )}

      {/* Filter & Sort Controls */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setPage(1);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Gender & Price Sort Dropdowns */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedGender}
              onChange={(e) => {
                setSelectedGender(e.target.value);
                setPage(1);
              }}
              className="flex-1 sm:flex-initial px-3.5 py-2 border border-gray-300 rounded-xl text-xs sm:text-sm font-medium bg-white text-gray-700"
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g === "All" ? "All Genders" : g}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="flex-1 sm:flex-initial px-3.5 py-2 border border-gray-300 rounded-xl text-xs sm:text-sm font-medium bg-white text-gray-700"
            >
              <option value="">Sort: Featured</option>
              <option value="asc">Price: Low to High</option>
              <option value="desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-100">
          <span>
            Showing <strong>{products.length}</strong> of{" "}
            <strong>{totalProducts}</strong> pairs
          </span>
          {(selectedCategory !== "All" ||
            selectedGender !== "All" ||
            debouncedKeyword ||
            sort) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-indigo-600 font-semibold hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
          {error}
        </div>
      )}

      {/* Product Grid */}
      {loading ? (
        <div className="text-center py-20 text-gray-500">
          Loading footwear catalog...
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3">
          <p className="text-gray-600 font-medium">
            No shoes matched your filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map((product) => {
            const imageSrc = product.images?.[0];
            const inStock = Number(product.stock || 0) > 0;
            const isBusy = busyId === product._id;

            return (
              <div
                key={product._id}
                className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
              >
                <div>
                  <div className="relative overflow-hidden bg-gray-100 aspect-4/3">
                    <Link
                      to={`/product/${product._id}`}
                      className="block w-full h-full"
                    >
                      {imageSrc ? (
                        <img
                          src={imageSrc}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                          No Image
                        </div>
                      )}
                    </Link>

                    {product.gender && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 text-[11px] font-semibold rounded-full bg-white/90 text-gray-800 shadow-xs pointer-events-none">
                        {product.gender}
                      </span>
                    )}

                    {/* Floating Wishlist icon — customers only */}
                    {!isAdmin && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={(e) => handleAddToWishlist(e, product)}
                        title="Save to Wishlist"
                        aria-label="Save to Wishlist"
                        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-700 hover:text-rose-600 flex items-center justify-center shadow-sm transition cursor-pointer disabled:opacity-50"
                      >
                        ♥
                      </button>
                    )}
                  </div>

                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold uppercase tracking-wider text-indigo-600">
                        {product.category}
                      </span>
                      {product.brand && (
                        <span className="text-gray-500 font-medium">
                          {product.brand}
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/product/${product._id}`}
                      className="block text-base font-bold text-gray-900 hover:text-indigo-600 transition line-clamp-1"
                    >
                      {product.name}
                    </Link>

                    {product.color && (
                      <p className="text-xs text-gray-500 line-clamp-1">
                        {product.color}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <p className="text-lg font-extrabold text-gray-900">
                        ₹{product.price}
                      </p>
                      <span
                        className={`text-xs font-medium ${
                          inStock ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {inStock ? `${product.stock} left` : "Sold out"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Action Buttons */}
                {isAdmin ? (
                  <div className="p-4 pt-0">
                    <Link
                      to="/admin"
                      className="block w-full py-2.5 px-3 text-center bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition"
                    >
                      Manage in Admin
                    </Link>
                  </div>
                ) : (
                  <div className="p-4 pt-0 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={!inStock || isBusy}
                      onClick={() => handleQuickAddToCart(product)}
                      className="py-2.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 disabled:opacity-50 text-xs font-semibold rounded-xl border border-indigo-200 transition cursor-pointer"
                    >
                      {inStock ? "Add to Cart" : "Out of Stock"}
                    </button>

                    <button
                      type="button"
                      disabled={!inStock || isBusy}
                      onClick={() => handleBuyNow(product)}
                      className="py-2.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 text-xs font-semibold rounded-xl transition cursor-pointer"
                    >
                      Buy Now
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="px-4 py-2 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
          >
            ← Prev
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
            (pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => {
                  setPage(pageNum);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`w-9 h-9 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                  page === pageNum
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
              >
                {pageNum}
              </button>
            ),
          )}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="px-4 py-2 rounded-xl border border-gray-300 bg-white text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;

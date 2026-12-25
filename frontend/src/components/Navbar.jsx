import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const token = localStorage.getItem("token");

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const isAdmin = user?.role === "admin";

  // Close mobile menu whenever route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    setMobileMenuOpen(false);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link
          to={isAdmin ? "/admin" : "/"}
          className="text-2xl font-extrabold text-indigo-600 tracking-tight shrink-0"
        >
          ShopSphere
        </Link>

        {/* Desktop Links (md and above) */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-700">
          <Link to="/" className="hover:text-indigo-600 transition">
            Storefront
          </Link>

          {token && !isAdmin && (
            <>
              <Link to="/wishlist" className="hover:text-indigo-600 transition">
                Wishlist
              </Link>
              <Link to="/cart" className="hover:text-indigo-600 transition">
                Cart
              </Link>
              <Link to="/orders" className="hover:text-indigo-600 transition">
                My Orders
              </Link>
            </>
          )}

          {token && isAdmin && (
            <Link
              to="/admin"
              className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100 transition"
            >
              Admin Dashboard
            </Link>
          )}

          {token ? (
            <div className="flex items-center gap-4 pl-4 border-l border-gray-200">
              <Link
                to="/profile"
                className="text-gray-600 hover:text-indigo-600 transition"
                title="View & Edit Profile"
              >
                Hi,{" "}
                <strong className="text-gray-900 hover:text-indigo-600">
                  {user?.name}
                </strong>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-gray-700 hover:text-indigo-600 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Right Controls (below md) */}
        <div className="flex md:hidden items-center gap-2">
          {token && !isAdmin && (
            <Link
              to="/cart"
              className="px-2.5 py-1.5 text-sm font-medium text-gray-700 hover:text-indigo-600"
            >
              Cart
            </Link>
          )}

          {token && (
            <Link
              to="/profile"
              className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center uppercase shrink-0"
              title="My Profile"
            >
              {user?.name?.charAt(0) || "U"}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="p-2 rounded-lg text-gray-700 hover:bg-gray-100 focus:outline-none cursor-pointer"
          >
            {mobileMenuOpen ? (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 pt-3 pb-4 space-y-2 shadow-lg">
          {token && (
            <Link
              to="/profile"
              className="block px-3 py-2 rounded-lg bg-gray-50 text-sm font-medium text-gray-800 hover:text-indigo-600"
            >
              Hi, <strong>{user?.name}</strong>{" "}
              <span className="text-xs text-indigo-600 ml-1">(Profile)</span>
            </Link>
          )}

          <Link
            to="/"
            className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-indigo-600"
          >
            Storefront
          </Link>

          {token && !isAdmin && (
            <>
              <Link
                to="/wishlist"
                className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-indigo-600"
              >
                Wishlist
              </Link>
              <Link
                to="/cart"
                className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-indigo-600"
              >
                Cart
              </Link>
              <Link
                to="/orders"
                className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-indigo-600"
              >
                My Orders
              </Link>
            </>
          )}

          {token && isAdmin && (
            <Link
              to="/admin"
              className="block px-3 py-2 rounded-lg bg-indigo-50 text-sm font-semibold text-indigo-700"
            >
              Admin Dashboard
            </Link>
          )}

          {token ? (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full mt-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition cursor-pointer"
            >
              Logout
            </button>
          ) : (
            <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
              <Link
                to="/login"
                className="block text-center px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="block text-center px-4 py-2 rounded-lg bg-indigo-600 text-sm font-semibold text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;

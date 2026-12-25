import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";

const AVAILABLE_SIZES = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];
const DEFAULT_SIZES = ["UK 7", "UK 8", "UK 9", "UK 10"];
const CATEGORIES = ["Running", "Sneakers", "Training", "Casual"];

const initialForm = {
  name: "",
  brand: "",
  category: "Running",
  price: "",
  stock: "",
  color: "",
  gender: "Unisex",
  sizes: DEFAULT_SIZES,
  description: "",
  imageUrl: "",
};

const formatIST = (utcDate) => {
  if (!utcDate) return "—";
  return new Date(utcDate).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
};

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
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
  }
};

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const fetchAdminData = async () => {
    try {
      const [prodRes, ordRes] = await Promise.all([
        axiosInstance.get("/products/get-all", { params: { limit: 100 } }),
        axiosInstance.get("/orders/admin/all-orders"),
      ]);

      setProducts(
        Array.isArray(prodRes.data)
          ? prodRes.data
          : prodRes.data.products || [],
      );
      setOrders(
        Array.isArray(ordRes.data) ? ordRes.data : ordRes.data.orders || [],
      );
    } catch (error) {
      setErr(error.response?.data?.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const toggleSize = (size) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(size);
      const updated = exists
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size];
      return { ...prev, sizes: updated };
    });
  };

  const scrollToForm = () => {
    const formEl = document.getElementById("product-form");
    if (formEl) {
      formEl.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");

    if (form.sizes.length === 0) {
      setErr("Please select at least one UK shoe size.");
      return;
    }

    setSaving(true);

    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      color: form.color.trim(),
      gender: form.gender,
      sizes: form.sizes,
      description: form.description.trim(),
      images: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
    };

    try {
      if (editingId) {
        await axiosInstance.put(`/products/${editingId}`, payload);
        setMsg("Product updated successfully!");
      } else {
        await axiosInstance.post("/products", payload);
        setMsg("Product created successfully!");
      }
      setForm(initialForm);
      setEditingId(null);
      fetchAdminData();
    } catch (error) {
      setErr(error.response?.data?.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      brand: product.brand || "",
      category: product.category || "Running",
      price: product.price ?? "",
      stock: product.stock ?? "",
      color: product.color || "",
      gender: product.gender || "Unisex",
      sizes:
        Array.isArray(product.sizes) && product.sizes.length > 0
          ? product.sizes
          : DEFAULT_SIZES,
      description: product.description || "",
      imageUrl: product.images?.[0] || "",
    });
    scrollToForm();
  };

  const handleQuickRestock = async (product, addQty = 10) => {
    setMsg("");
    setErr("");
    try {
      const updatedStock = Number(product.stock || 0) + addQty;
      await axiosInstance.put(`/products/${product._id}`, {
        stock: updatedStock,
      });
      setMsg(
        `Added +${addQty} stock to "${product.name}" (Total: ${updatedStock})`,
      );
      fetchAdminData();
    } catch (error) {
      setErr(error.response?.data?.message || "Failed to update stock");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await axiosInstance.delete(`/products/${id}`);
      setMsg("Product deleted");
      fetchAdminData();
    } catch (error) {
      setErr(error.response?.data?.message || "Failed to delete product");
    }
  };

  const handleOrderStatus = async (orderId, newOrderStatus) => {
    setMsg("");
    setErr("");
    try {
      await axiosInstance.put(`/orders/update-order/${orderId}`, {
        orderStatus: newOrderStatus,
      });
      setMsg(`Order status updated to ${newOrderStatus}`);
      fetchAdminData();
    } catch (error) {
      setErr(error.response?.data?.message || "Failed to update order status");
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm("Delete this order record?")) return;
    setMsg("");
    setErr("");
    try {
      await axiosInstance.delete(`/orders/delete-order/${orderId}`);
      setMsg("Order deleted");
      fetchAdminData();
    } catch (error) {
      setErr(error.response?.data?.message || "Failed to delete order");
    }
  };

  const totalRevenue = orders
    .filter((o) => o.orderStatus !== "Cancelled")
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500">
        Loading Admin Dashboard...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Header + Quick Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Admin Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage ShopSphere products, inventory, and incoming customer orders
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm(initialForm);
              scrollToForm();
            }}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition cursor-pointer"
          >
            + Add Product
          </button>

          <button
            type="button"
            onClick={() => {
              setMsg("");
              setErr("");
              fetchAdminData();
            }}
            className="px-4 py-2.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 text-xs sm:text-sm font-semibold rounded-xl transition cursor-pointer"
          >
            Refresh
          </button>

          <Link
            to="/"
            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-semibold rounded-xl transition"
          >
            View Storefront
          </Link>
        </div>
      </div>

      {/* Quick Mobile-Friendly Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500">Total Orders</p>
          <p className="text-xl sm:text-2xl font-extrabold text-gray-900 mt-1">
            {orders.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500">Active Revenue</p>
          <p className="text-xl sm:text-2xl font-extrabold text-indigo-600 mt-1">
            ₹{totalRevenue}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500">Total Products</p>
          <p className="text-xl sm:text-2xl font-extrabold text-gray-900 mt-1">
            {products.length}
          </p>
        </div>
      </div>

      {msg && (
        <div className="p-3.5 text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl">
          {msg}
        </div>
      )}
      {err && (
        <div className="p-3.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
          {err}
        </div>
      )}

      {/* Customer Orders Section */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h2 className="text-base sm:text-lg font-bold text-gray-900">
            Customer Orders ({orders.length})
          </h2>
          <span className="text-xs text-gray-500">All times in IST</span>
        </div>

        {orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">
            No customer orders placed yet. Once a user completes checkout, their
            order will appear here.
          </div>
        ) : (
          <>
            {/* Mobile Cards View (below md) */}
            <div className="md:hidden divide-y divide-gray-100">
              {orders.map((order) => {
                const currentStatus = order.orderStatus || "Pending";
                return (
                  <div key={order._id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-gray-900 text-sm truncate">
                          {order.user?.name || "Customer"}
                        </p>
                        {order.user?.email && (
                          <p className="text-xs text-gray-500 truncate">
                            {order.user.email}
                          </p>
                        )}
                      </div>
                      <span
                        className={`px-2.5 py-1 text-xs font-semibold rounded-full border shrink-0 ${statusBadgeStyle(
                          currentStatus,
                        )}`}
                      >
                        {currentStatus}
                      </span>
                    </div>

                    {/* Ordered Shoes & UK Sizes */}
                    <div className="space-y-1.5 bg-gray-50 p-3 rounded-xl text-xs">
                      <p className="font-mono text-[11px] text-gray-500">
                        #{order._id?.slice(-8)} • {formatIST(order.createdAt)}
                      </p>

                      <div className="space-y-1 pt-1">
                        {(order.items || []).map((item, idx) => {
                          const prod =
                            typeof item.product === "object"
                              ? item.product
                              : null;
                          return (
                            <div
                              key={item._id || idx}
                              className="flex items-center justify-between gap-2 text-gray-700"
                            >
                              <span className="truncate">
                                {prod?.name || "Footwear"} × {item.quantity}
                              </span>
                              <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-indigo-50 text-indigo-700 rounded shrink-0">
                                {item.size || "UK 8"}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                        <span className="text-gray-600">
                          {order.paymentMethod} • {order.paymentStatus}
                        </span>
                        <span className="text-sm font-extrabold text-gray-900">
                          ₹{order.totalAmount}
                        </span>
                      </div>
                    </div>

                    {/* Quick Status & Delete Buttons */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          handleOrderStatus(order._id, "Processing")
                        }
                        className="px-2.5 py-1.5 text-[11px] font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg transition cursor-pointer"
                      >
                        Process
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOrderStatus(order._id, "Shipped")}
                        className="px-2.5 py-1.5 text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition cursor-pointer"
                      >
                        Ship
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleOrderStatus(order._id, "Delivered")
                        }
                        className="px-2.5 py-1.5 text-[11px] font-semibold bg-green-50 text-green-700 hover:bg-green-100 rounded-lg transition cursor-pointer"
                      >
                        Deliver
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleOrderStatus(order._id, "Cancelled")
                        }
                        className="px-2.5 py-1.5 text-[11px] font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(order._id)}
                        className="ml-auto px-2.5 py-1.5 text-[11px] font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View (md and above) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-3">Order ID</th>
                    <th className="px-6 py-3">Customer</th>
                    <th className="px-6 py-3">Items & UK Sizes</th>
                    <th className="px-6 py-3">Date (IST)</th>
                    <th className="px-6 py-3">Total & Payment</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Quick Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => {
                    const currentStatus = order.orderStatus || "Pending";
                    return (
                      <tr key={order._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-mono text-xs text-gray-700">
                          #{order._id?.slice(-8)}
                        </td>
                        <td className="px-6 py-4 text-gray-700">
                          <p className="font-medium text-gray-900">
                            {order.user?.name || "Customer"}
                          </p>
                          {order.user?.email && (
                            <p className="text-xs text-gray-500">
                              {order.user.email}
                            </p>
                          )}
                          {order.city && (
                            <p className="text-[11px] text-gray-400 mt-0.5">
                              {order.city}, {order.state} ({order.pinCode})
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-700 space-y-1">
                          {(order.items || []).map((item, idx) => {
                            const prod =
                              typeof item.product === "object"
                                ? item.product
                                : null;
                            return (
                              <div
                                key={item._id || idx}
                                className="flex items-center gap-1.5"
                              >
                                <span className="font-medium">
                                  {prod?.name || "Footwear"} × {item.quantity}
                                </span>
                                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-indigo-50 text-indigo-700 rounded">
                                  {item.size || "UK 8"}
                                </span>
                              </div>
                            );
                          })}
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-500">
                          {formatIST(order.createdAt)}
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-gray-900">
                            ₹{order.totalAmount}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.paymentMethod} • {order.paymentStatus}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${statusBadgeStyle(
                              currentStatus,
                            )}`}
                          >
                            {currentStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderStatus(order._id, "Processing")
                              }
                              className="px-2 py-1 text-[11px] font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-md cursor-pointer"
                            >
                              Process
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderStatus(order._id, "Shipped")
                              }
                              className="px-2 py-1 text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-md cursor-pointer"
                            >
                              Ship
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderStatus(order._id, "Delivered")
                              }
                              className="px-2 py-1 text-[11px] font-semibold bg-green-50 text-green-700 hover:bg-green-100 rounded-md cursor-pointer"
                            >
                              Deliver
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderStatus(order._id, "Cancelled")
                              }
                              className="px-2 py-1 text-[11px] font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-md cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(order._id)}
                              className="px-2 py-1 text-[11px] font-semibold bg-red-50 text-red-600 hover:bg-red-100 rounded-md cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Create / Edit Product Form */}
      <form
        id="product-form"
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h2 className="text-base sm:text-lg font-bold text-gray-900">
            {editingId ? "Edit Product" : "Add New Product"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(initialForm);
              }}
              className="px-3 py-1 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <input
            type="text"
            required
            placeholder="Product Name (e.g. Nike Pegasus 41)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
          />
          <input
            type="text"
            placeholder="Brand (e.g. Nike)"
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm bg-white"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                Category: {cat}
              </option>
            ))}
          </select>
          <select
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm bg-white"
          >
            <option value="Unisex">Gender: Unisex</option>
            <option value="Men">Gender: Men</option>
            <option value="Women">Gender: Women</option>
            <option value="Kids">Gender: Kids</option>
          </select>
          <input
            type="text"
            placeholder="Color (e.g. Olive Green)"
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
          />
          <input
            type="number"
            required
            min={0}
            placeholder="Price (₹)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
          />
          <input
            type="number"
            required
            min={0}
            placeholder="Stock Quantity"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
          />
          <input
            type="url"
            placeholder="Image URL (https://...)"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
          />
        </div>

        {/* Available UK Shoe Sizes */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
            Available UK Sizes
          </label>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_SIZES.map((size) => {
              const selected = form.sizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleSize(size)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    selected
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        <textarea
          required
          rows={3}
          placeholder="Product Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition cursor-pointer"
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Product"
                : "Add Product"}
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm(initialForm);
            }}
            className="w-full sm:w-auto px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold rounded-xl transition cursor-pointer"
          >
            Reset Form
          </button>
        </div>
      </form>

      {/* Products Section */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100">
          <h2 className="text-base sm:text-lg font-bold text-gray-900">
            All Products ({products.length})
          </h2>
        </div>

        {/* Mobile Cards View (below md) */}
        <div className="md:hidden divide-y divide-gray-100">
          {products.map((p) => (
            <div key={p._id} className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                {p.images?.[0] ? (
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="w-14 h-14 rounded-xl object-cover bg-gray-100 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-gray-200 flex items-center justify-center text-xs text-gray-500 shrink-0">
                    N/A
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-900 text-sm truncate">
                    {p.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {p.category} {p.brand && `• ${p.brand}`}{" "}
                    {p.gender && `• ${p.gender}`}
                  </p>
                  {p.color && (
                    <p className="text-[11px] text-gray-500">
                      Color: {p.color}
                    </p>
                  )}
                  <div className="flex items-center gap-3 mt-1 text-xs">
                    <span className="font-extrabold text-gray-900">
                      ₹{p.price}
                    </span>
                    <span className="text-gray-500">Stock: {p.stock}</span>
                  </div>
                </div>
              </div>

              {Array.isArray(p.sizes) && p.sizes.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {p.sizes.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 text-[11px] font-medium bg-gray-100 text-gray-700 rounded-md"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-4 gap-1.5">
                <Link
                  to={`/product/${p._id}`}
                  className="py-2 text-center text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition"
                >
                  View
                </Link>
                <button
                  type="button"
                  onClick={() => handleQuickRestock(p, 10)}
                  className="py-2 text-xs font-semibold text-green-700 bg-green-50 hover:bg-green-100 rounded-xl transition cursor-pointer"
                >
                  +10 Stock
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(p)}
                  className="py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteProduct(p._id)}
                  className="py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View (md and above) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3">Details</th>
                <th className="px-6 py-3">Sizes</th>
                <th className="px-6 py-3">Price</th>
                <th className="px-6 py-3">Stock</th>
                <th className="px-6 py-3 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 flex items-center gap-3">
                    {p.images?.[0] ? (
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="w-10 h-10 rounded-lg object-cover bg-gray-100"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center text-[10px] text-gray-500">
                        N/A
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-gray-900">{p.name}</p>
                      {p.brand && (
                        <p className="text-xs text-gray-500">{p.brand}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-600">
                    <p>{p.category}</p>
                    <p className="text-gray-400">
                      {p.gender || "Unisex"}
                      {p.color ? ` • ${p.color}` : ""}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1 max-w-44">
                      {(p.sizes?.length ? p.sizes : DEFAULT_SIZES).map((s) => (
                        <span
                          key={s}
                          className="px-1.5 py-0.5 text-[11px] font-medium bg-gray-100 text-gray-700 rounded"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    ₹{p.price}
                  </td>
                  <td className="px-6 py-4 text-gray-600">{p.stock}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Link
                        to={`/product/${p._id}`}
                        className="px-2.5 py-1 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition"
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleQuickRestock(p, 10)}
                        className="px-2.5 py-1 text-xs font-semibold text-green-700 bg-green-50 hover:bg-green-100 rounded-md cursor-pointer"
                      >
                        +10 Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(p)}
                        className="px-2.5 py-1 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p._id)}
                        className="px-2.5 py-1 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-md cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

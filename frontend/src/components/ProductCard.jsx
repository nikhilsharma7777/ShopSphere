import { Link } from "react-router-dom";

const ProductCard = ({ product, onAddToCart, onAddToWishlist }) => {
  const isOutOfStock = product.stock <= 0;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden">
      {/* Product Image */}
      <Link
        to={`/product/${product._id}`}
        className="block h-52 bg-gray-100 overflow-hidden"
      >
        <img
          src={
            product.image ||
            "https://via.placeholder.com/400x300?text=ShopSphere"
          }
          alt={product.name}
          className="w-full h-full object-cover hover:scale-105 transition duration-300"
        />
      </Link>

      {/* Product Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-xs font-medium text-indigo-600 uppercase tracking-wide">
            {product.category || "General"}
          </span>
          <Link to={`/product/${product._id}`}>
            <h3 className="mt-1 text-lg font-semibold text-gray-900 hover:text-indigo-600 line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 text-sm text-gray-500 line-clamp-2">
            {product.description}
          </p>
        </div>

        {/* Price & Actions */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-xl font-bold text-gray-900">
              ₹{product.price}
            </span>
            <p
              className={`text-xs mt-0.5 ${
                isOutOfStock ? "text-red-500 font-medium" : "text-gray-500"
              }`}
            >
              {isOutOfStock ? "Out of Stock" : `${product.stock} in stock`}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onAddToWishlist && (
              <button
                type="button"
                onClick={() => onAddToWishlist(product._id)}
                title="Add to Wishlist"
                className="px-3 py-2 text-sm font-medium text-indigo-600 border border-indigo-200 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
              >
                ♥
              </button>
            )}

            <button
              onClick={() => onAddToCart(product._id)}
              disabled={isOutOfStock}
              className="px-3.5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition cursor-pointer"
            >
              {isOutOfStock ? "Sold Out" : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

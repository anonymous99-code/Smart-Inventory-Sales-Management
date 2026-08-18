const LowStockAlert = ({ products = [] }) => {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden mt-6 sm:mt-8">
      <div className="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/30">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
              Low Stock Alert
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Products that need restocking
            </p>
          </div>

          <div className="bg-rose-50 text-rose-600 border border-rose-100 px-3 py-1 rounded-full text-xs sm:text-sm font-bold shrink-0">
            {products.length} {products.length === 1 ? "item" : "items"}
          </div>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="p-8 text-center bg-emerald-50/30 my-2 mx-4 sm:mx-6 rounded-xl border border-dashed border-emerald-200/60">
          <p className="text-emerald-700 font-bold text-sm sm:text-base flex items-center justify-center gap-2">
            <span>✓</span> All products are sufficiently stocked
          </p>

          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            No products currently require restocking.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {products.map((product) => (
            <div
              key={product.id}
              className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-slate-800 text-xs sm:text-sm truncate">
                  {product.name}
                </h3>

                <p className="text-xs text-slate-400 mt-0.5 truncate">
                  {product.category}
                </p>
              </div>

              <div className="text-right shrink-0">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-bold mb-1 ${
                    product.quantity === 0
                      ? "bg-rose-100 text-rose-700 border border-rose-200"
                      : "bg-amber-100 text-amber-700 border border-amber-200"
                  }`}
                >
                  {product.quantity === 0
                    ? "Out of stock"
                    : `${product.quantity} left`}
                </span>

                <p className="text-[11px] text-slate-400 font-medium">
                  Minimum: {product.minimum_stock}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LowStockAlert;
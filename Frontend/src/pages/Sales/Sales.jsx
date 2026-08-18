import { useEffect, useMemo, useState } from "react";

import DashboardLayout from "../../layouts/DashboardLayout";

import { getProducts } from "../../api/products";
import { getCustomers } from "../../api/customers";
import { createSale, getSales } from "../../api/sales";

const Sales = () => {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [cart, setCart] = useState([]);

  const [selectedCustomer, setSelectedCustomer] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("Cash");

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [sales, setSales] = useState([]);
  const [salesLoading, setSalesLoading] = useState(false);


  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [productsResponse, customersResponse] = await Promise.all([
        getProducts(),
        getCustomers(),
      ]);

      setProducts(productsResponse.data.results || productsResponse.data);

      setCustomers(customersResponse.data.results || customersResponse.data);
    } catch (err) {
      console.error("Sales data error:", err);

      setError("Unable to load sales data.");
    } finally {
      setLoading(false);
    }
  };

  const fetchSales = async () => {
    try {
      setSalesLoading(true);

      const response = await getSales();

      setSales(response.data.results || response.data);
    } catch (err) {
      console.error("Sales history error:", err);
    } finally {
      setSalesLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchSales();
  }, []);


  const filteredProducts = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) {
      return products;
    }

    return products.filter(
      (product) =>
        product.name?.toLowerCase().includes(query) ||
        product.barcode?.toLowerCase().includes(query),
    );
  }, [products, search]);


  const addToCart = (product) => {
    setError("");
    setSuccess("");

    if (product.quantity <= 0) {
      setError(`${product.name} is out of stock.`);

      return;
    }

    const existingItem = cart.find((item) => item.product === product.id);

    if (existingItem) {
      if (existingItem.quantity >= product.quantity) {
        setError(
          `Only ${product.quantity} units of ${product.name} are available.`,
        );

        return;
      }

      setCart(
        cart.map((item) =>
          item.product === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * Number(item.price),
              }
            : item,
        ),
      );

      return;
    }

    setCart([
      ...cart,

      {
        product: product.id,
        product_name: product.name,
        quantity: 1,
        price: Number(product.selling_price),
        subtotal: Number(product.selling_price),
        available_stock: product.quantity,
      },
    ]);
  };



  const updateQuantity = (productId, quantity) => {
    const item = cart.find((item) => item.product === productId);

    if (!item) {
      return;
    }

    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    if (quantity > item.available_stock) {
      setError(
        `Only ${item.available_stock} units of ${item.product_name} are available.`,
      );

      return;
    }

    setCart(
      cart.map((cartItem) =>
        cartItem.product === productId
          ? {
              ...cartItem,
              quantity,
              subtotal: quantity * Number(cartItem.price),
            }
          : cartItem,
      ),
    );

    setError("");
  };



  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item.product !== productId));
  };



  const total = useMemo(() => {
    return cart.reduce((sum, item) => sum + Number(item.subtotal), 0);
  }, [cart]);



  const handleCompleteSale = async () => {
    setError("");
    setSuccess("");

    if (cart.length === 0) {
      setError("Add at least one product to the cart.");

      return;
    }

    try {
      setSaving(true);

      const saleData = {
        customer: selectedCustomer ? Number(selectedCustomer) : null,

        payment_method: paymentMethod,

        items: cart.map((item) => ({
          product: item.product,
          quantity: item.quantity,
        })),
      };

      const response = await createSale(saleData);

      setSuccess(`Sale #${response.data.id} completed successfully.`);

      setCart([]);

      setSelectedCustomer("");

      setPaymentMethod("Cash");

      setSearch("");

      await fetchData();
      await fetchSales();
    } catch (err) {
      console.error("Sale error:", err);

      const data = err.response?.data;

      if (data) {
        const firstError = Object.values(data)[0];

        setError(
          Array.isArray(firstError)
            ? firstError[0]
            : firstError || "Unable to complete sale.",
        );
      } else {
        setError("Unable to complete sale.");
      }
    } finally {
      setSaving(false);
    }
  };



  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        

        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Sales Workbench
          </h1>

          <p className="text-gray-500 text-sm sm:text-base mt-1">
            Create sales, manage customer carts, and review sales history.
          </p>
        </div>

        

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm sm:text-base">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm sm:text-base">
            {success}
          </div>
        )}

        

        {loading ? (
          <div className="bg-white rounded-xl shadow-sm p-10 text-center text-gray-500 mb-8 sm:mb-12">
            Loading sales module...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8 sm:mb-12">
            

            <div className="lg:col-span-2 xl:col-span-3 bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-100">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                  Products
                </h2>

                <div className="w-full sm:w-72">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search product or barcode..."
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProducts.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => addToCart(product)}
                    disabled={product.quantity <= 0}
                    className="border border-gray-200 rounded-xl p-4 text-left hover:border-blue-500 hover:shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed bg-white"
                  >
                    <h3 className="font-semibold text-gray-800 line-clamp-1">
                      {product.name}
                    </h3>

                    <p className="text-gray-500 text-xs sm:text-sm mt-1">
                      Stock: {product.quantity}
                    </p>

                    <p className="font-bold text-base sm:text-lg text-blue-600 mt-3">
                      ₦{Number(product.selling_price).toLocaleString()}
                    </p>
                  </button>
                ))}
              </div>

              {filteredProducts.length === 0 && (
                <div className="text-center text-gray-500 py-12 text-sm">
                  No products match your search.
                </div>
              )}
            </div>

            

            <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 border border-gray-100 flex flex-col justify-between h-fit">
              <div>
                <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-5">
                  Current Sale
                </h2>

                

                <div className="mb-5">
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                    Customer
                  </label>

                  <select
                    value={selectedCustomer}
                    onChange={(e) => setSelectedCustomer(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="">Walk-in Customer</option>

                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.first_name} {customer.last_name}
                      </option>
                    ))}
                  </select>
                </div>

                

                <div className="space-y-3.5 max-h-72 sm:max-h-80 overflow-y-auto pr-1">
                  {cart.length === 0 ? (
                    <div className="text-center text-gray-400 py-8 text-sm">
                      Cart is empty. Select products to begin.
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div
                        key={item.product}
                        className="border-b border-gray-100 pb-3 last:border-b-0"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <p className="font-medium text-sm text-gray-800">
                              {item.product_name}
                            </p>

                            <p className="text-xs text-gray-500 mt-0.5">
                              ₦{item.price.toLocaleString()} each
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product)}
                            className="text-red-500 hover:text-red-700 text-xs font-medium transition"
                          >
                            Remove
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-2.5">
                          <input
                            type="number"
                            min="1"
                            max={item.available_stock}
                            value={item.quantity}
                            onChange={(e) =>
                              updateQuantity(
                                item.product,
                                Number(e.target.value),
                              )
                            }
                            className="w-16 sm:w-20 border border-gray-300 rounded-md px-2 py-1 text-sm text-center focus:ring-1 focus:ring-blue-500 outline-none"
                          />

                          <p className="font-semibold text-sm text-gray-800">
                            ₦{item.subtotal.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                

                <div className="mt-5">
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5">
                    Payment Method
                  </label>

                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="Cash">Cash</option>

                    <option value="Card">Card</option>

                    <option value="Transfer">Transfer</option>
                  </select>
                </div>
              </div>

              

              <div className="border-t border-gray-200 mt-6 pt-4">
                <div className="flex justify-between items-center text-lg sm:text-xl font-bold text-gray-900">
                  <span>Total</span>

                  <span>₦{total.toLocaleString()}</span>
                </div>

                <button
                  type="button"
                  onClick={handleCompleteSale}
                  disabled={saving || cart.length === 0}
                  className="w-full mt-4 bg-blue-600 text-white py-3 rounded-lg font-semibold text-sm sm:text-base hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed shadow-sm"
                >
                  {saving ? "Processing..." : "Complete Sale"}
                </button>
              </div>
            </div>
          </div>
        )}

        

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-gray-100">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
              Recent Sales
            </h2>

            <p className="text-gray-500 text-xs sm:text-sm mt-0.5">
              Overview of completed customer purchases.
            </p>
          </div>

          {salesLoading ? (
            <div className="p-8 text-center text-gray-500 text-sm">
              Loading sales history...
            </div>
          ) : sales.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">
              No sales have been recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm min-w-150">
                <thead className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5 font-semibold">Sale #</th>

                    <th className="px-6 py-3.5 font-semibold">Customer</th>

                    <th className="px-6 py-3.5 font-semibold">Total</th>

                    <th className="px-6 py-3.5 font-semibold">Payment</th>

                    <th className="px-6 py-3.5 font-semibold">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {sales.slice(0, 10).map((sale) => (
                    <tr
                      key={sale.id}
                      className="hover:bg-gray-50/80 transition"
                    >
                      <td className="px-6 py-4 font-medium text-gray-900">
                        #{sale.id}
                      </td>

                      <td className="px-6 py-4">
                        {sale.customer_name || "Walk-in Customer"}
                      </td>

                      <td className="px-6 py-4 font-semibold text-gray-900">
                        ₦{Number(sale.total_amount).toLocaleString()}
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {sale.payment_method}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-gray-500 text-xs sm:text-sm">
                        {new Date(sale.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Sales;

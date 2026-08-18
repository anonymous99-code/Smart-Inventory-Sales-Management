import { useEffect, useMemo, useState } from "react";

import DashboardLayout from "../../layouts/DashboardLayout";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../api/products";

import { getCategories } from "../../api/categories";
import { getSuppliers } from "../../api/suppliers";

const emptyForm = {
  name: "",
  barcode: "",
  category: "",
  supplier: "",
  quantity: "",
  cost_price: "",
  selling_price: "",
  minimum_stock: 5,
  image: null,
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [supplierFilter, setSupplierFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);


  const fetchProducts = async () => {
    try {
      const response = await getProducts();
      setProducts(response.data.results || response.data);
    } catch (err) {
      console.error("Products error:", err);
      setError("Unable to load products.");
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response.data.results || response.data);
    } catch (err) {
      console.error("Categories error:", err);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const response = await getSuppliers();
      setSuppliers(response.data.results || response.data);
    } catch (err) {
      console.error("Suppliers error:", err);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchProducts(), fetchCategories(), fetchSuppliers()]);
      setLoading(false);
    };

    loadData();
  }, []);


  const filteredProducts = useMemo(() => {
    const query = search.toLowerCase().trim();

    return products.filter((product) => {
      const matchesSearch =
        !query ||
        product.name?.toLowerCase().includes(query) ||
        product.barcode?.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "ALL" ||
        String(product.category) === String(categoryFilter);

      const matchesSupplier =
        supplierFilter === "ALL" ||
        String(product.supplier) === String(supplierFilter);

      const matchesStock =
        stockFilter === "ALL" || product.stock_status === stockFilter;

      return (
        matchesSearch && matchesCategory && matchesSupplier && matchesStock
      );
    });
  }, [products, search, categoryFilter, supplierFilter, stockFilter]);



  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: name === "image" ? files?.[0] || null : value,
    }));
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || "",
      barcode: product.barcode || "",
      category: product.category || "",
      supplier: product.supplier || "",
      quantity: product.quantity ?? "",
      cost_price: product.cost_price || "",
      selling_price: product.selling_price || "",
      minimum_stock: product.minimum_stock ?? 5,
      image: null,
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };



  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Product name is required.");
      return;
    }

    if (!form.barcode.trim()) {
      setError("Barcode is required.");
      return;
    }

    if (!form.category) {
      setError("Please select a category.");
      return;
    }

    if (!form.cost_price) {
      setError("Cost price is required.");
      return;
    }

    if (!form.selling_price) {
      setError("Selling price is required.");
      return;
    }

    try {
      setSaving(true);
      const data = new FormData();

      data.append("name", form.name);
      data.append("barcode", form.barcode);
      data.append("category", form.category);

      if (form.supplier) {
        data.append("supplier", form.supplier);
      }

      data.append("quantity", form.quantity || 0);
      data.append("cost_price", form.cost_price);
      data.append("selling_price", form.selling_price);
      data.append("minimum_stock", form.minimum_stock || 5);

      if (form.image) {
        data.append("image", form.image);
      }

      if (editingProduct) {
        await updateProduct(editingProduct.id, data);
        setSuccess("Product updated successfully.");
      } else {
        await createProduct(data);
        setSuccess("Product added successfully.");
      }

      await fetchProducts();
      setShowModal(false);
      setForm(emptyForm);
    } catch (err) {
      console.error("Product save error:", err);

      const responseData = err.response?.data;

      if (responseData) {
        const firstError = Object.values(responseData)[0];
        setError(
          Array.isArray(firstError)
            ? firstError[0]
            : firstError || "Unable to save product.",
        );
      } else {
        setError("Unable to save product.");
      }
    } finally {
      setSaving(false);
    }
  };



  const handleDelete = async (product) => {
    const confirmed = window.confirm(`Delete ${product.name}?`);

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await deleteProduct(product.id);
      setSuccess("Product deleted successfully.");

      await fetchProducts();
    } catch (err) {
      console.error("Delete product error:", err);
      setError("Unable to delete product.");
    }
  };



  const stockBadge = (product) => {
    if (product.stock_status === "OUT_OF_STOCK") {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20">
          Out of Stock
        </span>
      );
    }

    if (product.stock_status === "LOW_STOCK") {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700 ring-1 ring-inset ring-yellow-600/20">
          Low Stock
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20">
        In Stock
      </span>
    );
  };

  return (
    <DashboardLayout>
      <div className="w-full max-w-7xl mx-auto space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Products
            </h1>
            <p className="text-sm sm:text-base text-gray-500 mt-1">
              Manage your products and inventory catalog.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium text-sm sm:text-base hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all shadow-sm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-2 -ml-1"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                clipRule="evenodd"
              />
            </svg>
            Add Product
          </button>
        </div>

        
        {error && (
          <div
            className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg shadow-sm"
            role="alert"
          >
            <p className="font-medium text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div
            className="bg-green-50 border-l-4 border-green-500 text-green-700 p-4 rounded-r-lg shadow-sm"
            role="alert"
          >
            <p className="font-medium text-sm">{success}</p>
          </div>
        )}

        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Search product or barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow bg-gray-50/50"
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow bg-gray-50/50 text-gray-700"
            >
              <option value="ALL">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow bg-gray-50/50 text-gray-700"
            >
              <option value="ALL">All Suppliers</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.company_name}
                </option>
              ))}
            </select>

            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow bg-gray-50/50 text-gray-700"
            >
              <option value="ALL">All Stock Status</option>
              <option value="IN_STOCK">In Stock</option>
              <option value="LOW_STOCK">Low Stock</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
            </select>
          </div>
        </div>

        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-12 flex flex-col items-center justify-center text-gray-500 space-y-3">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm font-medium">Loading products...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                <span className="text-2xl">📦</span>
              </div>
              <h3 className="text-lg font-medium text-gray-900">
                No products found
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-gray-50/80 text-gray-600 font-medium border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Supplier</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Cost Price</th>
                    <th className="px-6 py-4">Selling Price</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-gray-50/80 transition-colors group"
                    >
                      
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-10 h-10 rounded-lg object-cover border border-gray-200 shadow-sm"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 shadow-sm">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-gray-900">
                              {product.name}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {product.barcode}
                            </p>
                          </div>
                        </div>
                      </td>

                      
                      <td className="px-6 py-4 text-gray-600">
                        {product.category_name || (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>

                      
                      <td className="px-6 py-4 text-gray-600">
                        {product.supplier_name || (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>

                      
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-900">
                            {product.quantity}
                          </span>
                          {stockBadge(product)}
                        </div>
                      </td>

                      
                      <td className="px-6 py-4 text-gray-600 font-medium">
                        ₦{Number(product.cost_price).toLocaleString()}
                      </td>

                      
                      <td className="px-6 py-4 text-gray-900 font-medium">
                        ₦{Number(product.selling_price).toLocaleString()}
                      </td>

                      
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openEditModal(product)}
                            className="text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-md font-medium text-xs transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(product)}
                            className="text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-md font-medium text-xs transition-colors"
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
          )}
        </div>

        
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            
            <div
              className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
              onClick={() => setShowModal(false)}
            ></div>

            
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl relative z-10 my-auto transform transition-all flex flex-col max-h-full">
              
              <div className="flex items-center justify-between p-5 sm:p-6 border-b border-gray-100 shrink-0">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {editingProduct ? "Edit Product" : "Add New Product"}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {editingProduct
                      ? "Update the information for this product below."
                      : "Fill in the details to add a new product to inventory."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              
              <form
                onSubmit={handleSubmit}
                className="p-5 sm:p-6 overflow-y-auto"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Product Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. Wireless Mouse"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Barcode <span className="text-red-500">*</span>
                    </label>
                    <input
                      name="barcode"
                      value={form.barcode}
                      onChange={handleChange}
                      placeholder="e.g. WM001"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow"
                    >
                      <option value="">Select category</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Supplier
                    </label>
                    <select
                      name="supplier"
                      value={form.supplier}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow"
                    >
                      <option value="">No supplier</option>
                      {suppliers.map((supplier) => (
                        <option key={supplier.id} value={supplier.id}>
                          {supplier.company_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Quantity in Stock
                    </label>
                    <input
                      type="number"
                      min="0"
                      name="quantity"
                      value={form.quantity}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Minimum Stock Alert
                    </label>
                    <input
                      type="number"
                      min="0"
                      name="minimum_stock"
                      value={form.minimum_stock}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Cost Price (₦) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      name="cost_price"
                      value={form.cost_price}
                      onChange={handleChange}
                      placeholder="0.00"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Selling Price (₦) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      name="selling_price"
                      value={form.selling_price}
                      onChange={handleChange}
                      placeholder="0.00"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-shadow"
                    />
                  </div>
                </div>

                
                <div className="pt-2 border-t border-gray-100">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5 mt-3">
                    Product Image
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <input
                        type="file"
                        name="image"
                        accept="image/*"
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors"
                      />
                    </div>
                    {editingProduct?.image && (
                      <img
                        src={editingProduct.image}
                        alt={editingProduct.name}
                        className="w-16 h-16 rounded-lg object-cover border border-gray-200 shadow-sm shrink-0"
                      />
                    )}
                  </div>
                </div>

                
                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 mt-6 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="w-full sm:w-auto px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200 font-medium text-sm transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-400 disabled:cursor-not-allowed font-medium text-sm transition-all flex justify-center items-center gap-2 shadow-sm"
                  >
                    {saving && (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    )}
                    {saving
                      ? "Saving..."
                      : editingProduct
                        ? "Update Product"
                        : "Add Product"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Products;

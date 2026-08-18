import { useEffect, useState } from "react";

import { getCategories } from "../api/categories";
import { getSuppliers } from "../api/suppliers";
import {
  createProduct,
  updateProduct,
} from "../api/products";

const ProductForm = ({
  product = null,
  onSuccess,
  onCancel,
}) => {
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    barcode: "",
    category: "",
    supplier: "",
    image: null,
    quantity: 0,
    cost_price: "",
    selling_price: "",
    minimum_stock: 5,
  });


  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [categoriesResponse, suppliersResponse] =
          await Promise.all([
            getCategories(),
            getSuppliers(),
          ]);

        setCategories(
          categoriesResponse.data.results ||
            categoriesResponse.data
        );

        setSuppliers(
          suppliersResponse.data.results ||
            suppliersResponse.data
        );
      } catch (err) {
        console.error("Options error:", err);

        setError(
          "Unable to load categories and suppliers."
        );
      } finally {
        setLoadingOptions(false);
      }
    };

    loadOptions();
  }, []);

  
  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || "",
        barcode: product.barcode || "",
        category: product.category || "",
        supplier: product.supplier || "",
        image: null,
        quantity: product.quantity ?? 0,
        cost_price: product.cost_price || "",
        selling_price: product.selling_price || "",
        minimum_stock: product.minimum_stock ?? 5,
      });
    }
  }, [product]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    setForm((current) => ({
      ...current,
      image: e.target.files[0] || null,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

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

    if (!form.cost_price || !form.selling_price) {
      setError(
        "Cost price and selling price are required."
      );
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("barcode", form.barcode);
      formData.append("category", form.category);

      if (form.supplier) {
        formData.append("supplier", form.supplier);
      }

      formData.append("quantity", form.quantity);
      formData.append("cost_price", form.cost_price);
      formData.append(
        "selling_price",
        form.selling_price
      );
      formData.append(
        "minimum_stock",
        form.minimum_stock
      );


      if (form.image) {
        formData.append("image", form.image);
      }

      if (product) {
        await updateProduct(product.id, formData);
      } else {
        await createProduct(formData);
      }

      onSuccess();
    } catch (err) {
      console.error(
        product
          ? "Update product error:"
          : "Create product error:",
        err
      );

      const backendError = err.response?.data;

      if (backendError) {
        const firstError =
          Object.values(backendError)[0];

        setError(
          Array.isArray(firstError)
            ? firstError[0]
            : String(firstError)
        );
      } else {
        setError(
          product
            ? "Unable to update product."
            : "Unable to create product."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingOptions) {
    return (
      <div className="p-8 text-center text-gray-500">
        Loading form...
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg">
          {error}
        </div>
      )}

      <div>
        <h3 className="text-lg font-semibold mb-4">
          Basic Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label className="block text-sm font-medium mb-2">
              Product Name
            </label>

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. HP Laptop"
              className="w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Barcode
            </label>

            <input
              type="text"
              name="barcode"
              value={form.barcode}
              onChange={handleChange}
              placeholder="e.g. 123456789"
              className="w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Category
            </label>

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">
                Select category
              </option>

              {categories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Supplier
            </label>

            <select
              name="supplier"
              value={form.supplier}
              onChange={handleChange}
              className="w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">
                Select supplier
              </option>

              {suppliers.map((supplier) => (
                <option
                  key={supplier.id}
                  value={supplier.id}
                >
                  {supplier.company_name}
                </option>
              ))}
            </select>
          </div>

        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">
          Pricing
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label className="block text-sm font-medium mb-2">
              Cost Price (₦)
            </label>

            <input
              type="number"
              name="cost_price"
              value={form.cost_price}
              onChange={handleChange}
              min="0"
              step="0.01"
              className="w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Selling Price (₦)
            </label>

            <input
              type="number"
              name="selling_price"
              value={form.selling_price}
              onChange={handleChange}
              min="0"
              step="0.01"
              className="w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">
          Inventory
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label className="block text-sm font-medium mb-2">
              Quantity
            </label>

            <input
              type="number"
              name="quantity"
              value={form.quantity}
              onChange={handleChange}
              min="0"
              className="w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Minimum Stock
            </label>

            <input
              type="number"
              name="minimum_stock"
              value={form.minimum_stock}
              onChange={handleChange}
              min="0"
              className="w-full px-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          Product Image
        </label>

        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="w-full px-4 py-3 border rounded-lg"
        />

        {product?.image && (
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-2">
              Current image
            </p>

            <img
              src={product.image}
              alt={product.name}
              className="w-20 h-20 object-cover rounded-lg"
            />
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">

        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="px-5 py-3 rounded-lg bg-gray-100 hover:bg-gray-200 transition"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition disabled:opacity-50"
        >
          {submitting
            ? "Saving..."
            : product
              ? "Save Changes"
              : "Create Product"}
        </button>

      </div>
    </form>
  );
};

export default ProductForm;
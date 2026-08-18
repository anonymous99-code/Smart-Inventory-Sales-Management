import api from "./axios";

export const getProducts = () => {
  return api.get("products/");
};

export const getProduct = (id) => {
  return api.get(`products/${id}/`);
};

export const createProduct = (data) => {
  return api.post("products/", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const updateProduct = (id, data) => {
  return api.patch(`products/${id}/`, data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const deleteProduct = (id) => {
  return api.delete(`products/${id}/`);
};
import api from "./axios";

export const getSuppliers = () => {
  return api.get("suppliers/");
};

export const getSupplier = (id) => {
  return api.get(`suppliers/${id}/`);
};

export const createSupplier = (data) => {
  return api.post("suppliers/", data);
};

export const updateSupplier = (id, data) => {
  return api.patch(`suppliers/${id}/`, data);
};

export const deleteSupplier = (id) => {
  return api.delete(`suppliers/${id}/`);
};
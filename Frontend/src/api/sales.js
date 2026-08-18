import api from "./axios";

export const getSales = () => {
  return api.get("sales/");
};

export const getSale = (id) => {
  return api.get(`sales/${id}/`);
};

export const createSale = (data) => {
  return api.post("sales/", data);
};

export const updateSale = (id, data) => {
  return api.put(`sales/${id}/`, data);
};

export const deleteSale = (id) => {
  return api.delete(`sales/${id}/`);
};
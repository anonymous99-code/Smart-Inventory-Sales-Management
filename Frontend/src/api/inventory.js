import api from "./axios";

export const getInventoryTransactions = () => {
  return api.get("inventory/");
};

export const createInventoryTransaction = (data) => {
  return api.post("inventory/", data);
};

export const getInventoryTransaction = (id) => {
  return api.get(`inventory/${id}/`);
};
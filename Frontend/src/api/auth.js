import api from "./axios";

export const login = (username, password) =>
  api.post("accounts/login/", { username, password });

export const logout = () =>
  api.post("accounts/logout/");

export const me = () =>
  api.get("accounts/me/");

export const changePassword = (data) => {
  return api.post("accounts/change-password/", data);
};
import api from "./axios";


export const getBusinessSettings = () => {
  return api.get("business-settings/");
};


export const updateBusinessSettings = (data) => {
  return api.patch(
    "business-settings/",
    data
  );
};
import api from "./axios";


export const getNotificationPreferences = () => {
  return api.get(
    "business-settings/notifications/"
  );
};


export const updateNotificationPreferences = (
  data
) => {
  return api.patch(
    "business-settings/notifications/",
    data
  );
};
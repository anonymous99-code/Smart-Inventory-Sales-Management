import api from "./axios";

export const getNotifications = () => {
  return api.get("business-settings/notifications/list/");
};

export const getUnreadNotificationCount = () => {
  return api.get("business-settings/notifications/unread-count/");
};

export const markNotificationAsRead = (id) => {
  return api.patch(`business-settings/notifications/${id}/read/`, {
    is_read: true,
  });
};

export const markAllNotificationsAsRead = () => {
  return api.post("business-settings/notifications/mark-all-read/");
};

export const deleteNotification = (id) => {
  return api.delete(`business-settings/notifications/${id}/delete/`);
};

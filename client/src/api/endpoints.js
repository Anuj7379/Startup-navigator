import { api } from "./client";

export const authApi = {
  register: (payload) => api.post("/auth/register", payload).then((res) => res.data),
  login: (payload) => api.post("/auth/login", payload).then((res) => res.data),
  verifyEmail: (payload) => api.post("/auth/verify-email", payload).then((res) => res.data),
  resendVerification: (payload) => api.post("/auth/resend-verification", payload).then((res) => res.data),
  me: () => api.get("/auth/me").then((res) => res.data),
  updateProfile: (payload) => api.patch("/auth/profile", payload).then((res) => res.data),
  forgotPassword: (payload) => api.post("/auth/forgot-password", payload).then((res) => res.data),
  resetPassword: (token, payload) => api.patch(`/auth/reset-password/${token}`, payload).then((res) => res.data)
};

export const contentApi = {
  categories: () => api.get("/categories").then((res) => res.data.data),
  articles: (params) => api.get("/articles", { params }).then((res) => res.data),
  article: (slug) => api.get(`/articles/${slug}`).then((res) => res.data.data),
  resources: (params) => api.get("/resources", { params }).then((res) => res.data),
  toggleBookmark: (payload) => api.post("/bookmarks/toggle", payload).then((res) => res.data),
  bookmarks: () => api.get("/bookmarks").then((res) => res.data.data)
};

export const aiApi = {
  ask: (question) => api.post("/ai/ask", { question }).then((res) => res.data.data),
  history: () => api.get("/ai/history").then((res) => res.data.data)
};

export const dashboardApi = {
  user: () => api.get("/dashboard/me").then((res) => res.data.data),
  admin: () => api.get("/dashboard/admin").then((res) => res.data.data),
  users: (params) => api.get("/users", { params }).then((res) => res.data),
  contacts: (params) => api.get("/contact", { params }).then((res) => res.data),
  updateContactStatus: (id, status) => api.patch(`/contact/${id}/status`, { status }).then((res) => res.data.data),
  createArticle: (payload) => api.post("/articles", payload).then((res) => res.data.data),
  updateArticle: (id, payload) => api.patch(`/articles/${id}`, payload).then((res) => res.data.data),
  deleteArticle: (id) => api.delete(`/articles/${id}`).then((res) => res.data),
  createResource: (payload) => api.post("/resources", payload).then((res) => res.data.data),
  updateResource: (id, payload) => api.patch(`/resources/${id}`, payload).then((res) => res.data.data),
  deleteResource: (id) => api.delete(`/resources/${id}`).then((res) => res.data),
  createCategory: (payload) => api.post("/categories", payload).then((res) => res.data.data),
  updateCategory: (id, payload) => api.patch(`/categories/${id}`, payload).then((res) => res.data.data),
  deleteCategory: (id) => api.delete(`/categories/${id}`).then((res) => res.data),
  deleteUser: (id) => api.delete(`/users/${id}`).then((res) => res.data),
  searchHistory: () => api.get("/search-history").then((res) => res.data.data)
};

export const contactApi = {
  submit: (payload) => api.post("/contact", payload).then((res) => res.data.data)
};

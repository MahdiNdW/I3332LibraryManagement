import axiosClient from "./axiosClient";

export const booksApi = {
  getAll: (params) => axiosClient.get("/books", { params }),
  getById: (id) => axiosClient.get(`/books/${id}`),
  create: (data) => axiosClient.post("/books", data),
  update: (id, data) => axiosClient.put(`/books/${id}`, data),
  delete: (id) => axiosClient.delete(`/books/${id}`),
  search: (query) => axiosClient.get("/books/search", { params: { q: query } }),
};

export const borrowApi = {
  borrowBook: (bookId) => axiosClient.post("/borrow", { bookId }),
  returnBook: (borrowId) => axiosClient.put(`/borrow/${borrowId}/return`),
  myBorrows: () => axiosClient.get("/borrow/my"),
  allBorrows: () => axiosClient.get("/borrow/all"),
};

export const authApi = {
  login: (data) => axiosClient.post("/auth/login", data),
  register: (data) => axiosClient.post("/auth/register", data),
  logout: () => axiosClient.post("/auth/logout"),
  me: () => axiosClient.get("/auth/me"),
};
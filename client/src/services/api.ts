import { ApiResponse } from "../types";
import { http } from "./http";

export const api = {
  get: async <T>(url: string, params?: object) => {
    const response = await http.get<ApiResponse<T>>(url, { params });
    return response.data;
  },
  post: async <T>(url: string, body?: unknown) => {
    const response = await http.post<ApiResponse<T>>(url, body);
    return response.data;
  },
  patch: async <T>(url: string, body?: unknown) => {
    const response = await http.patch<ApiResponse<T>>(url, body);
    return response.data;
  },
  delete: async <T>(url: string) => {
    const response = await http.delete<ApiResponse<T>>(url);
    return response.data;
  }
};

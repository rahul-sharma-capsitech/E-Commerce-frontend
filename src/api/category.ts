import api from "../api/axiosClient";
import axiosClient from "../api/axiosClient";
import { ApiResponse } from "../types/authTypes";
import { Category, CategoriesResponse } from "../types/category";

export const fetchCategories = async (page: number = 1, pageSize: number = 10): Promise<CategoriesResponse> => {
  const res = await axiosClient.get<{ result: CategoriesResponse }>("/Category", {
    params: { page, pageSize }
  });
  return res.data.result;
};

export const storeCategory = async(data: Category):  Promise<ApiResponse> => {
  const res = await api.post("/Category", data)
  return res.data;
}
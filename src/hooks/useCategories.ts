// hooks/useCategories.ts
import { useQuery } from "@tanstack/react-query";
import { fetchCategories } from "../api/category";
import { CategoriesResponse } from "../types/category";

export const useCategories = (page: number, pageSize: number) => {
  return useQuery<CategoriesResponse>({
    queryKey: ["categories", page, pageSize],
    queryFn: () => fetchCategories(page, pageSize),
    staleTime: 0,
  });
};
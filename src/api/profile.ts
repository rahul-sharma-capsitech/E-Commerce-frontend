import axiosClient from "../api/axiosClient";
import { User } from "../types/user";

type ApiResponse<T> = {
  status: boolean;
  message?: string;
  result?: T;
};

export const fetchProfile = async (): Promise<User> => {
  const userId = localStorage.getItem("userId");
  const endpoint = userId ? `/User/${userId}` : "/Auth/profile";
  const res = await axiosClient.get<ApiResponse<User>>(endpoint);  
  return (res.data.result ?? res.data) as User;
};
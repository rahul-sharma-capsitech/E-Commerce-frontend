import api from "./axiosClient";
import { SignInRequest, SignUpRequest, VerifyOtpRequest, ApiResponse } from "../types/authTypes";

export const signin = async (data: SignInRequest): Promise<ApiResponse> => {
  const response = await api.post("/Auth/login", data);
  return response.data;
};

export const signup = async (data: SignUpRequest): Promise<ApiResponse> => {
  const response = await api.post("/Auth/register", data);
  return response.data;
};

export const verifyOtp = async (data: VerifyOtpRequest): Promise<ApiResponse> => {
  const response = await api.post("/Auth/verify-otp", data);
  return response.data;
};

export const resendOtp = async (email: string): Promise<ApiResponse> => {
  const response = await api.post("/Auth/resend-otp", { email });
  return response.data;
}

const googleAuth = async (token: string): Promise<ApiResponse> => {
  const response = await api.post("/Auth/google-signup", { idToken: token });
  return response.data;
};

export const googleSignUp = googleAuth;
export const googleSignIn = googleAuth;
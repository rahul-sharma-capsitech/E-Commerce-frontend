export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  name: string;
  email: string;
  password: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface OtpVerifyResult {
  token: string;
  user: User;
}

export interface ApiResponse {
  status: boolean;
  message?: string;
  result?: string | OtpVerifyResult;
  user?: unknown;
}
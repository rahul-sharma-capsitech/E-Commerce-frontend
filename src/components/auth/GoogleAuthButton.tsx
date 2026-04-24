import { useNavigate } from "react-router-dom";
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";
import Swal from "sweetalert2";
import { ApiResponse } from "../../types/authTypes";

interface Props {
  mode: "signin" | "signup";
  apiAction: (idToken: string) => Promise<ApiResponse>;
  redirectTo: string;
  successTitle: string;
  className?: string;
}

function extractToken(result: ApiResponse["result"]): string {
  if (!result) return "";
  if (typeof result === "string") {
    return result.replace("Bearer ", "");
  }

  if (typeof result === "object" && result !== null && "token" in result) {
    const token = (result as { token?: string }).token;
    if (typeof token === "string") {
      return token.replace("Bearer ", "");
    }
  }

  return "";
}

function extractUserId(result: ApiResponse["result"]): string {
  if (!result || typeof result === "string") return "";
  if (typeof result === "object" && result !== null && "user" in result) {
    const user = (result as { user?: { id?: string } }).user;
    if (user && typeof user.id === "string") {
      return user.id;
    }
  }
  return "";
}

function saveAuthData(result: ApiResponse["result"]) {
  const token = extractToken(result);
  if (token) {
    localStorage.setItem("token", token);
  }

  const userId = extractUserId(result);
  if (userId) {
    localStorage.setItem("userId", userId);
  }
}

export default function GoogleAuthButton({
  apiAction,
  redirectTo,
  successTitle,
  mode,
  className,
}: Props) {
  const navigate = useNavigate();

  const showError = async (message = "Google authentication failed") => {
    await Swal.fire({
      icon: "error",
      title: "Error",
      text: message,
    });
  };

  const handleSuccess = async (credentialResponse: CredentialResponse) => {
    const idToken = credentialResponse.credential;
    if (!idToken) {
      await showError("No Google credential received.");
      return;
    }

    try {
      Swal.fire({
        title: mode === "signup" ? "Signing up..." : "Signing in...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const response = await apiAction(idToken);
      await Swal.close();

      if (response.status) {
        saveAuthData(response.result);

        await Swal.fire({
          icon: "success",
          title: successTitle,
          timer: 1500,
          showConfirmButton: false,
        });

        navigate(redirectTo);
      } else {
        await showError(response.message || `${mode === "signup" ? "Signup" : "Signin"} failed`);
      }
    } catch (error: unknown) {
      await Swal.close();
      let message = "Google authentication failed";
      if (error instanceof Error) message = error.message;
      await showError(message);
      console.error("Google auth error:", error);
    }
  };

  return (
    <div className={className}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => showError()}
        text={mode === "signup" ? "signup_with" : "signin_with"}
        shape="rectangular"
        theme="outline"
      />
    </div>
  );
}

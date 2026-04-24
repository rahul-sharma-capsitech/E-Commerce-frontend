import { useState, useRef, useEffect, ChangeEvent, FormEvent } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Button from "../ui/button/Button";
import Label from "../form/Label";
import Swal from "sweetalert2";
import { resendOtp, verifyOtp } from "../../api/auth";
import { OtpVerifyResult } from "../../types/authTypes";

export default function OtpForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";
  
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>(Array(6).fill(null));

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timerId = window.setTimeout(() => {
      setResendTimer((prev) => Math.max(prev - 1, 0));
    }, 1000);
    return () => window.clearTimeout(timerId);
  }, [resendTimer]);

  const handleChange = (index: number, value: string) => {
    // Only allow numeric input
    if (!/^\d*$/.test(value)) return;
    
    // Update OTP array
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus to next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace - move to previous input
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    // Handle arrow keys
    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    const digits = pastedData.replace(/\D/g, "").slice(0, 6);
    
    if (digits.length > 0) {
      const newOtp = digits.split("").concat(Array(6).fill("")).slice(0, 6);
      setOtp(newOtp);
      
      // Focus the last filled input
      const lastFilledIndex = Math.min(digits.length - 1, 5);
      inputRefs.current[lastFilledIndex]?.focus();
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    const otpValue = otp.join("");
    if (otpValue.length !== 6) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Please enter all 6 digits",
      });
      return;
    }

    try {
      setIsLoading(true);
      Swal.fire({
        title: "Verifying OTP...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const response = await verifyOtp({ email, otp: otpValue });
      
      await Swal.close();
      if (response.status) {
        const result = response.result as OtpVerifyResult;
        const rawToken = result.token || "";
        const token = rawToken.replace("Bearer ", "");
        localStorage.setItem("token", token);
        if (result.user?.id) {
          localStorage.setItem("userId", result.user.id);
        }
        localStorage.setItem("user", JSON.stringify(result.user));
        
        await Swal.fire({
          icon: "success",
          title: "OTP Verified! 🎉",
          timer: 1500,
          showConfirmButton: false,
        });
        
        // Redirect to dashboard
        navigate("/");
      } else {
        await Swal.fire({
          icon: "error",
          title: "Error",
          text: response.message || "OTP verification failed",
        });
      }
    } catch (error: unknown) {
      await Swal.close();
      let message = "Network error";
      if (error instanceof Error) {
        message = error.message;
      }
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    setResendTimer(60);

    try {
      Swal.fire({
        title: "Sending OTP...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const response = await resendOtp(email || "");
      if (!response.status) {
        throw new Error("Failed to resend OTP");
      }
      
      await Swal.close();
      setOtp(Array(6).fill(""));
      inputRefs.current[0]?.focus();
      
      await Swal.fire({
        icon: "success",
        title: "OTP Sent! 📧",
        text: `A new OTP has been sent to ${email}`,
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (error) {
      await Swal.close();
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to resend OTP",
      });
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Verify OTP
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter the 6-digit OTP sent to your email
            </p>
            {email && (
              <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
                Email: {email}
              </p>
            )}
          </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {/* OTP Input Fields */}
                <div>
                    <Label htmlFor="otp">6-Digit OTP</Label>
                    <div className="flex gap-2 mt-3 justify-center">
                        {otp.map((digit, index) => (
                        <input
                            key={index}
                            ref={(el) => {
                                inputRefs.current[index] = el;
                            }}
                            type="text"
                            maxLength={1}
                            value={digit}
                            onChange={(e: ChangeEvent<HTMLInputElement>) =>
                            handleChange(index, e.target.value)
                            }
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            onPaste={handlePaste}
                            className="w-12 h-12 sm:w-14 sm:h-14 text-center text-2xl font-semibold border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none dark:bg-gray-800 dark:border-gray-600 dark:text-white/90 transition-colors"
                            inputMode="numeric"
                            autoComplete="off"
                        />
                        ))}
                    </div>
                </div>

                {/* Submit Button */}
                <Button
                    type="submit"
                    disabled={isLoading || otp.join("").length !== 6}
                    className="mt-6 w-full"
                >
                    {isLoading ? "Verifying..." : "Verify OTP"}
                </Button>
            </form>

            {/* Resend OTP */}
            <div className="mt-6 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                Didn't receive the OTP?{" "}
                <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resendTimer > 0}
                    className={`font-medium transition-colors ${resendTimer > 0 ? "text-gray-400 dark:text-gray-600 cursor-not-allowed" : "text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300"}`}
                >
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
                </button>
                </p>
            </div>
        </div>
      </div>
    </div>
  );
}

import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import OtpForm from "../../components/auth/OtpForm";

export default function Otp() {
  return (
    <>
      <PageMeta
        title="React.js OTP Verification | E-Commerce Admin Panel"
        description="OTP Verification page for E-Commerce Admin Panel"
      />
      <AuthLayout>
        <OtpForm />
      </AuthLayout>
    </>
  );
}

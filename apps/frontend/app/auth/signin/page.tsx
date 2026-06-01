import { Suspense } from "react";
import { SiginSideBar } from "@/components/auth/SigninSidebar";
import SigninForm from "@/components/auth/SigninForm";

function LoginPageContent() {
  return (
    <div className="min-h-screen bg-linear-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Left Side - Brand & Information */}
        <SiginSideBar />

        {/* Right Side - Login Form */}
        <SigninForm />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginPageContent />
    </Suspense>
  );
}

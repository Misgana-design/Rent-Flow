import type { Metadata } from "next";

import { AuthForm } from "@/presentation/components/auth-form";

export const metadata: Metadata = {
  title: "Sign up — RentFlow",
};

export default function SignupPage() {
  return (
    <div className="py-8 sm:py-12">
      <AuthForm mode="signup" />
    </div>
  );
}

import type { Metadata } from "next";

import { AuthForm } from "@/presentation/components/auth-form";

export const metadata: Metadata = {
  title: "Log in — RentFlow",
};

export default function LoginPage() {
  return (
    <div className="py-8 sm:py-12">
      <AuthForm mode="login" />
    </div>
  );
}

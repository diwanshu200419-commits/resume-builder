import { Suspense } from "react";
import SignupForm from "./SignupForm";

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-text-primary">Loading...</div>}>
      <SignupForm />
    </Suspense>
  );
}

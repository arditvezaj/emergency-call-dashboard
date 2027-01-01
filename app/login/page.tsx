import { DemoLogin } from "@/components/demo-login";
import { LoginForm } from "@/components/login-form";
import { isDemo } from "@/lib/demo";

export default function LoginPage() {
  return isDemo ? <DemoLogin /> : <LoginForm />;
}

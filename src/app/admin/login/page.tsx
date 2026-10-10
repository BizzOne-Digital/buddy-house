import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin-login-form";
export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen w-full max-w-[100vw] items-center justify-center overflow-x-hidden bg-zinc-100 px-4 py-6 text-zinc-900">
      <AdminLoginForm />
    </div>
  );
}

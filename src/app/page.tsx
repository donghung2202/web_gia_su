import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/permissions";

export default async function HomePage() {
  const { user, profile } = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (profile?.status !== "approved") {
    redirect("/pending");
  }

  if (profile?.role === "teacher") {
    redirect("/teacher/dashboard");
  }

  redirect("/dashboard");
}

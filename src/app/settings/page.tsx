import { auth } from "@/auth";
import { db } from "@/lib/db";
import { SettingsClient } from "./settings-client"; // Named import
import { redirect } from "next/navigation";

export default async function SettingsPage() {
  const session = await auth();
  
  // 1. Security Check
  if (!session?.user) {
    redirect("/login");
  }

  const userId = Number(session.user.id);

  // 2. Data Fetching (Inheritance Join)
  const userProfile = await db.user.findUnique({
    where: { id: userId },
    include: {
      operator: true,
      driver: true,
    }
  });

  if (!userProfile) {
    return <div>User profile not found in database.</div>;
  }

  // 3. Rendering
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight italic text-slate-900">
          Account Settings
        </h1>
        <p className="text-muted-foreground text-sm">
          Management portal for {userProfile.userType} credentials.
        </p>
      </div>
      
      {/* Passing data to the client component */}
      <SettingsClient user={userProfile} />
    </div>
  );
}
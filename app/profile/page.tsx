import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Profile from "@/components/Profile";
import ProfileForm from "@/components/ProfileForm";
import { getProfile } from "@/lib/profile";
import { getActiveUser } from "@/lib/session";

export const metadata: Metadata = { title: "Profile · CareLoop Tracker" };

async function ProfileContent() {
  const user = await getActiveUser();
  if (!user) redirect("/login");

  const profile = await getProfile(user.id);
  if (!profile) redirect("/login"); // account was deleted

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <section aria-labelledby="profile-heading" className="space-y-4">
        <h1 id="profile-heading" className="text-2xl font-semibold">
          Your profile
        </h1>
        <Profile profile={profile} />
      </section>

      <section aria-labelledby="edit-heading" className="space-y-4">
        <h2 id="edit-heading" className="text-2xl font-semibold">
          Edit details
        </h2>
        <p className="text-sm text-muted">
          Email and role can&apos;t be changed here.
        </p>
        <ProfileForm profile={profile} />
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted" role="status">
          Loading your profile...
        </p>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}

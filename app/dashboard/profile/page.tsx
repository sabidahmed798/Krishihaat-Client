import {
  ProfileForm,
  type ProfileValues,
} from "@/components/dashboard/profile-form"
import { requireAuth } from "@/lib/session"

export const metadata = {
  title: "My Profile · KrishiHaat",
}

export default async function ProfilePage() {
  const session = await requireAuth()
  const user = session.user

  const initialValues: ProfileValues = {
    name: user.name ?? "",
    email: user.email ?? "",
    phone: user.phone ?? "",
    district: user.district ?? "",
    upazila: user.upazila ?? "",
    language: user.language ?? "",
    preferredCrop: user.preferredCrop ?? "",
    farmName: user.farmName ?? "",
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        My Profile
      </h1>
      <ProfileForm initialValues={initialValues} />
    </div>
  )
}

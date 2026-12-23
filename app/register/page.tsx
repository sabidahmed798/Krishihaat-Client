import Link from "next/link"
import { redirect } from "next/navigation"
import { Leaf } from "lucide-react"

import { RegisterForm } from "@/components/register-form"
import { dashboardPathForRole } from "@/lib/roles"
import { getCurrentSession } from "@/lib/session"

export const metadata = {
  title: "Register · KrishiHaat",
}

export default async function RegisterPage() {
  const session = await getCurrentSession()

  if (session) {
    redirect(dashboardPathForRole(session.user.role))
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-[2fr_3fr]">
      <section className="flex flex-col justify-between bg-brand-teal p-8 text-white sm:p-12">
        <Link href="/" className="flex w-fit items-center gap-2">
          <Leaf className="size-5 text-brand-green" aria-hidden="true" />
          <span className="text-lg font-bold tracking-tight">KrishiHaat</span>
        </Link>

        <div className="py-16">
          <h1 className="max-w-sm text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl">
            Join the farm-to-home marketplace
          </h1>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-white/70">
            Buyers browse upcoming harvests. Farmer groups can list batches in
            minutes.
          </p>
        </div>

        <p className="text-xs text-white/40">
          © 2026 KrishiHaat. All rights reserved.
        </p>
      </section>

      <section className="flex items-center justify-center bg-background px-6 py-16 sm:px-12">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Create your account
          </h2>

          <div className="mt-8">
            <RegisterForm />
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}

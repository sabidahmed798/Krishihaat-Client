import Link from "next/link"
import { redirect } from "next/navigation"
import { Leaf } from "lucide-react"

import { LoginForm } from "@/components/login-form"
import { dashboardPathForRole } from "@/lib/roles"
import { getCurrentSession } from "@/lib/session"

export const metadata = {
  title: "Login · KrishiHaat",
}

export default async function LoginPage() {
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
            Welcome back to the harvest
          </h1>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-white/70">
            Log in to track pre-orders and manage batches.
          </p>
        </div>

        <p className="text-xs text-white/40">
          © 2026 KrishiHaat. All rights reserved.
        </p>
      </section>

      <section className="flex items-center justify-center bg-background px-6 py-16 sm:px-12">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Login
          </h2>

          <div className="mt-8">
            <LoginForm />
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            New here?{" "}
            <Link
              href="/register"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Register
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}

"use client"

import { Toast } from "@base-ui/react/toast"
import type {
  ToastManagerPromiseOptions,
  ToastManagerUpdateOptions,
  ToastObject,
} from "@base-ui/react/toast"
import {
  CircleAlert,
  CircleCheck,
  Info,
  LoaderCircle,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "cn"

// App-wide toast manager. It is a plain object with no DOM access, so it can
// be created at module scope and called from any client component; the
// <Toaster /> below subscribes to it and renders whatever it emits.
export const toastManager = Toast.createToastManager()

export type ToastKind = "success" | "error" | "warning" | "info" | "loading"

export interface ToastOptions {
  /** Optional second line under the title. */
  description?: ReactNode
  /** Milliseconds before the toast dismisses itself; 0 keeps it open. */
  timeout?: number
  /** Reuses an id, replacing any toast already showing with it. */
  id?: string
}

function notify(kind: ToastKind, title: ReactNode, options: ToastOptions = {}) {
  const { description, id, timeout } = options

  return toastManager.add({
    id,
    type: kind,
    title,
    description,
    // Loading toasts wait to be updated or dismissed; errors interrupt.
    timeout: timeout ?? (kind === "loading" ? 0 : undefined),
    priority: kind === "error" ? "high" : "low",
  })
}

// Show a toast from anywhere: `toast.success("Batch deleted.")`.
export const toast = {
  success: (title: ReactNode, options?: ToastOptions) =>
    notify("success", title, options),
  error: (title: ReactNode, options?: ToastOptions) =>
    notify("error", title, options),
  warning: (title: ReactNode, options?: ToastOptions) =>
    notify("warning", title, options),
  info: (title: ReactNode, options?: ToastOptions) =>
    notify("info", title, options),
  loading: (title: ReactNode, options?: ToastOptions) =>
    notify("loading", title, options),
  /** Swap an existing toast in place, e.g. loading -> success. */
  update: (id: string, updates: ToastManagerUpdateOptions<object>) =>
    toastManager.update(id, updates),
  /** Dismiss one toast, or all of them when called with no id. */
  dismiss: (id?: string) => toastManager.close(id),
  /** Drive a loading toast from a promise: `toast.promise(save(), {…})`. */
  promise: <Value,>(
    promiseValue: Promise<Value>,
    options: ToastManagerPromiseOptions<Value, object>
  ) => toastManager.promise(promiseValue, options),
}

const KIND_ICON: Record<ToastKind, LucideIcon> = {
  success: CircleCheck,
  error: CircleAlert,
  warning: TriangleAlert,
  info: Info,
  loading: LoaderCircle,
}

const KIND_CHIP: Record<ToastKind, string> = {
  success: "bg-brand-sage text-brand-forest",
  error: "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400",
  warning: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  info: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  loading: "bg-brand-sage text-brand-forest",
}

function kindOf(type: string | undefined): ToastKind {
  if (type && type in KIND_ICON) {
    return type as ToastKind
  }
  return "info"
}

// Stacked-card layout, adapted from Base UI's toast demo: each toast peeks
// out from under the one in front (--peek) and shrinks as it falls back.
const ROOT_CLASS =
  "[--gap:0.75rem] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)+(var(--toast-index)*var(--gap))+var(--toast-swipe-movement-y))] absolute top-0 right-0 left-0 z-[calc(1000-var(--toast-index))] mx-auto w-full origin-top [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--peek))+(var(--shrink)*var(--height))))_scale(var(--scale))] rounded-xl border border-border bg-card text-foreground shadow-lg select-none after:absolute after:bottom-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-[''] data-ending-style:opacity-0 data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--offset-y)))] data-limited:opacity-0 data-starting-style:[transform:translateY(-150%)] [&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(-150%)] data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))] data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))] data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))] data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))] data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))] data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))] data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))] data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))] h-[var(--height)] data-expanded:h-[var(--toast-height)] [transition:transform_0.5s_cubic-bezier(0.22,1,0.36,1),opacity_0.5s,height_0.15s] focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring"

function ToastItem({ toast: item }: { toast: ToastObject<object> }) {
  const kind = kindOf(item.type)
  const Icon = KIND_ICON[kind]

  return (
    <Toast.Root toast={item} swipeDirection="up" className={ROOT_CLASS}>
      <Toast.Content className="flex items-start gap-3 p-4">
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            KIND_CHIP[kind]
          )}
        >
          <Icon
            aria-hidden="true"
            className={cn("h-4 w-4", kind === "loading" && "animate-spin")}
          />
        </span>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Toast.Title className="text-sm font-semibold" />
          <Toast.Description className="text-sm text-muted-foreground" />
        </div>

        <Toast.Close
          aria-label="Dismiss"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring"
        >
          <X aria-hidden="true" className="h-3.5 w-3.5" />
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  )
}

function ToastList() {
  const { toasts } = Toast.useToastManager()

  return toasts.map((item) => <ToastItem key={item.id} toast={item} />)
}

// Mounted once in the root layout. Renders nothing until a toast is shown.
export function Toaster() {
  return (
    <Toast.Provider toastManager={toastManager}>
      <Toast.Portal>
        <Toast.Viewport className="fixed top-4 right-4 z-[1000] w-[calc(100vw-2rem)] max-w-sm">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

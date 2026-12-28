// Shared order shapes and labels. Kept out of lib/orders.ts so client
// components can import them without pulling Stripe into the browser bundle.

export type OrderStatus =
  "confirmed" | "dispatched" | "delivered" | "cancelled" | "failed"

export type PaymentStatus = "paid" | "refund_pending" | "unpaid"

export interface Order {
  id: string
  batchId: string
  batchTitle: string
  farmName: string
  quantityKg: number
  totalTaka: number
  harvestDate: string | null
  status: OrderStatus
  payment: PaymentStatus
  createdAt: string
  /** Joined from the batch (falls back to checkout metadata) for charts. */
  cropName?: string
  category?: string
  image?: string
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
  failed: "Failed",
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: "Paid",
  refund_pending: "Refund Pending",
  unpaid: "Unpaid",
}

// One row of Payment History: the money movement itself, independent of how
// the order is progressing.
export type TransactionStatus = "valid" | "failed"

export interface Payment {
  id: string
  reference: string
  cropName: string
  amountTaka: number
  method: string
  status: TransactionStatus
  createdAt: string
}

export const TRANSACTION_STATUS_LABELS: Record<TransactionStatus, string> = {
  valid: "Valid",
  failed: "Failed",
}

// Admin Transactions view: every settled checkout on the platform with the
// buyer and operator joined in. "cancelled" covers payments whose Stripe
// payment intent was cancelled; an expired session reads as failed.
export type AdminTransactionStatus = "valid" | "failed" | "cancelled"

export interface AdminTransaction {
  id: string
  /** Short receipt reference, e.g. KH-4821. */
  reference: string
  buyer: string
  operator: string
  crop: string
  amountTaka: number
  method: string
  status: AdminTransactionStatus
  createdAt: string
}

export const ADMIN_TRANSACTION_STATUS_LABELS: Record<
  AdminTransactionStatus,
  string
> = {
  valid: "Valid",
  failed: "Failed",
  cancelled: "Cancelled",
}

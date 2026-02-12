// Order Types
import { Address } from './user'

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned'
  | 'refunded'

export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded'
  | 'partially_refunded'

export type PaymentMethod =
  | 'razorpay'
  | 'cod'
  | 'cash'
  | 'card'
  | 'upi'
  | 'wallet'

export type OrderSource = 'online' | 'pos'

export interface TaxBreakdown {
  cgst: number
  sgst: number
  igst: number
}

export interface AddressSnapshot {
  full_name: string
  phone: string
  email?: string
  address_line1: string
  address_line2?: string
  landmark?: string
  city: string
  state: string
  pincode: string
}

export interface AwbHistoryEntry {
  awb: string
  label_url?: string
  estimated_delivery_date?: string
  cancelled_at: string
}

export interface Order {
  id: string
  order_number: string
  user_id?: string
  customer_name?: string
  customer_email?: string
  customer_phone?: string
  order_source: OrderSource
  branch_id?: string
  counter_id?: string
  seller_id?: string
  order_status: OrderStatus
  payment_status: PaymentStatus
  payment_method?: PaymentMethod
  razorpay_order_id?: string
  razorpay_payment_id?: string
  razorpay_signature?: string
  subtotal: number
  discount_amount: number
  coupon_code?: string
  coupon_discount: number
  shipping_cost: number
  tax_amount: number
  tax_breakdown?: TaxBreakdown
  total_amount: number
  wallet_amount_used?: number
  amount_tendered?: number
  change_returned?: number
  shipping_address_id?: string
  billing_address_id?: string
  shipping_address_snapshot?: AddressSnapshot
  billing_address_snapshot?: AddressSnapshot
  shipping_method?: 'Manual' | 'BlueDart';
  bluedart_tracking_number?: string;
  bluedart_awb?: string;
  bluedart_pickup_token?: string;
  bluedart_label_pdf_url?: string;
  bluedart_tracking_data?: any;
  bluedart_awb_history?: AwbHistoryEntry[];
  estimated_delivery_date?: string
  delivery_notes?: string
  order_notes?: string
  paper_bag_charges?: number
  invoice_url?: string
  notes?: string
  created_at: string
  updated_at: string
  // Joined fields
  items?: OrderItem[]
  status_history?: OrderStatusHistory[]
  shipping_address?: AddressSnapshot
  billing_address?: AddressSnapshot
  user?: {
    full_name: string | null
    email: string | null
    phone: string | null
  }
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  variant_id?: string
  product_name: string
  variant_attributes?: Record<string, string | { name: string, value: string }>
  sku?: string
  quantity: number
  unit_price: number
  discount_per_unit: number
  tax_rate?: number
  tax_amount?: number
  line_total: number
  created_at: string
  // Joined fields
  product?: {
    id: string
    name: string
    slug: string
    images?: { url: string }[]
  }
}

export interface OrderStatusHistory {
  id: string
  order_id: string
  status: string
  notes?: string
  changed_by?: string
  created_at: string
}

// Return Types

export type ReturnType = 'return' | 'exchange'

export type ReturnStatus =
  | 'requested'
  | 'approved'
  | 'rejected'
  | 'picked_up'
  | 'inspected'
  | 'refunded'
  | 'completed'

export type RefundMethod = 'original_source' | 'wallet'

export interface Return {
  id: string
  return_number: string
  order_id: string
  user_id: string
  return_type: ReturnType
  reason: string
  status: ReturnStatus
  refund_amount?: number
  refund_method?: RefundMethod
  refund_transaction_id?: string
  admin_notes?: string
  requested_at: string
  processed_at?: string
  created_at: string
  // Joined fields
  items?: ReturnItem[]
  order?: Order
}

export interface ReturnItem {
  id: string
  return_id: string
  order_item_id: string
  quantity: number
  condition?: string
  images?: string[]
  // Joined fields
  order_item?: OrderItem
}

// Review Types

export interface Review {
  id: string
  user_id: string
  product_id: string
  order_id?: string
  rating: 1 | 2 | 3 | 4 | 5
  title?: string
  review_text?: string
  images?: string[]
  is_verified_purchase: boolean
  is_approved: boolean
  helpful_count: number
  created_at: string
  updated_at: string
  // Joined fields
  user?: {
    id: string
    full_name?: string
    profile_image_url?: string
  }
}

// Wallet Types

export type WalletTransactionType = 'credit' | 'debit'

export type WalletSource =
  | 'referral'
  | 'refund'
  | 'purchase'
  | 'admin_adjustment'
  | 'cashback'

export interface WalletTransaction {
  id: string
  user_id: string
  transaction_type: WalletTransactionType
  amount: number
  balance_after: number
  source: WalletSource
  reference_id?: string
  description?: string
  created_at: string
}

// Referral Types

export type RewardStatus = 'pending' | 'credited' | 'expired'

export interface Referral {
  id: string
  referrer_id: string
  referee_id: string
  referral_code: string
  referrer_reward_amount?: number
  referrer_reward_status: RewardStatus
  referee_reward_amount?: number
  referee_reward_status: RewardStatus
  first_order_id?: string
  created_at: string
  rewarded_at?: string
  // Joined fields
  referee?: {
    id: string
    full_name?: string
  }
}

// Coupon Types

export type DiscountType = 'flat' | 'percent' | 'free_shipping' | 'buy_x_get_y'

export interface Coupon {
  id: string
  code: string
  discount_type: DiscountType
  value: number
  min_order_value: number
  max_discount?: number
  expiry_at?: string
  usage_limit?: number
  used_count: number
  created_at: string
}

export interface CouponUsage {
  id: string
  coupon_id: string
  user_id?: string
  order_id: string
  discount_applied: number
  used_at: string
}

// Notification Types

export type NotificationType = 'order' | 'return' | 'promotion' | 'system'

export interface Notification {
  id: string
  user_id: string
  notification_type: NotificationType
  title: string
  message: string
  link?: string
  is_read: boolean
  created_at: string
}

// Contact Form

export type ContactStatus = 'new' | 'in_progress' | 'resolved'

export interface ContactSubmission {
  id: string
  name: string
  email: string
  phone?: string
  subject?: string
  message: string
  status: ContactStatus
  assigned_to?: string
  admin_notes?: string
  created_at: string
  resolved_at?: string
}

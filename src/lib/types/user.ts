

export type UserRole = 'customer' | 'admin' | 'seller' | 'blogger'

export interface User {
  id: string
  email: string
  phone?: string | null
  full_name?: string | null
  profile_image_url?: string | null
  role: UserRole
  referral_code?: string
  referred_by?: string
  wallet_balance: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Address {
  id: string
  user_id: string
  address_type?: 'home' | 'office' | 'other'
  full_name: string
  phone?: string
  email?: string
  address_line1: string
  address_line2?: string | null
  landmark?: string
  city: string
  state: string
  country?: string
  pincode: string
  is_default: boolean
  created_at: string
  updated_at: string
}

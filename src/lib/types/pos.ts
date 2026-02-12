// POS Types

export type ShiftStatus = 'open' | 'closed'

export interface POSShift {
  id: string
  branch_id: string
  counter_id: string
  seller_id: string
  shift_start: string
  shift_end?: string
  opening_cash: number
  closing_cash?: number
  // expected_cash, actual_cash, cash_difference removed
  total_sales?: number
  total_orders?: number
  payment_breakdown?: {
    cash: number
    card: number
    upi: number
    wallet: number
  }
  notes?: string
  status: ShiftStatus
  created_at: string
  // Joined fields
  branch?: Branch
  counter?: Counter
  seller?: Seller
}

export interface Branch {
  id: string
  branch_name: string
  branch_code: string
  address_id?: string
  // address fields removed from text columns, now in address relation
  contact_person?: string
  phone?: string
  email?: string
  working_hours?: Record<string, string>
  number_of_counters?: number
  gst_number?: string
  is_active: boolean
  created_at: string
  updated_at: string
  address?: BranchAddress
}

export interface BranchAddress {
  id: string
  address_line1?: string
  address_line2?: string
  city?: string
  state?: string
  pincode?: string
  country?: string
}

export interface Counter {
  id: string
  branch_id: string
  counter_number: number
  counter_name?: string
  device_id?: string
  assigned_printer?: string
  assigned_cash_drawer?: string
  is_active: boolean
  created_at: string
}

export interface Seller {
  id: string
  user_id: string
  employee_id: string
  branch_id: string
  assigned_counters?: string[]
  commission_percentage?: number
  is_active: boolean
  created_at: string
  updated_at: string
  // Joined fields
  user?: {
    id: string
    full_name?: string
    email?: string
  }
  branch?: Branch
}

// Inventory Types

export type MovementType =
  | 'purchase'
  | 'sale'
  | 'return'
  | 'adjustment'
  | 'transfer'

export interface InventoryMovement {
  id: string
  product_id: string
  variant_id?: string
  branch_id?: string
  movement_type: MovementType
  quantity_change: number
  reference_type?: string
  reference_id?: string
  notes?: string
  performed_by?: string
  created_at: string
}

export type TransferStatus =
  | 'pending'
  | 'in_transit'
  | 'completed'
  | 'cancelled'

export interface StockTransfer {
  id: string
  transfer_number: string
  from_branch_id: string
  to_branch_id: string
  status: TransferStatus
  notes?: string
  initiated_by?: string
  created_at: string
  completed_at?: string
  // Items are now JSONB
  items?: StockTransferItem[]
  // Joined fields
  from_branch?: Branch
  to_branch?: Branch
}

export interface StockTransferItem {
  product_id: string
  variant_id?: string
  quantity: number
  // Optional for UI/display
  product_name?: string
  sku?: string
  variant_attributes?: Record<string, string>
}

// Renamed from BranchInventory to Inventory (interface name can stay generic or match table)
export interface Inventory {
  id?: string
  branch_id: string
  product_id: string
  variant_id?: string
  stock_quantity: number
  low_stock_threshold: number
  updated_at: string
}


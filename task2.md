# 🚀 PHASE 2: PRODUCTION-READY E-COMMERCE IMPLEMENTATION
## Complete WooCommerce-Level Functionality + POS + Indian Integrations

---

## 📋 OBJECTIVE
Transform your existing Next.js e-commerce app into a **fully functional, production-ready** system with:
- ✅ Complete business logic for all user flows
- ✅ Proper error handling & edge cases
- ✅ Razorpay payment integration (online + POS)
- ✅ BlueDart shipping integration
- ✅ WhatsApp notifications
- ✅ Robust RLS policies
- ✅ Mobile-responsive UI
- ✅ POS system with offline support
- ✅ Admin dashboard with all controls
- ✅ Customer account features
- ✅ Referral system, wallet, reviews
- ✅ Inventory management
- ✅ Return/refund workflows

---

## 🎯 IMPLEMENTATION CHECKLIST

### ✅ Core Features to Implement

#### 1. **Authentication & User Management**
- [ ] Email/password login with proper validation
- [ ] Social login (Google OAuth)
- [ ] Password reset flow
- [ ] Email verification
- [ ] User profile management
- [ ] Role-based access control (customer/admin/seller)
- [ ] Session management & auto-refresh

#### 2. **Product Catalog**
- [ ] Product listing with filters (category, price, availability)
- [ ] Product sorting (price, newest, popularity)
- [ ] Search functionality
- [ ] Product detail page with gallery
- [ ] Variant selector with real-time stock check
- [ ] Quick view modal
- [ ] Related products
- [ ] Product reviews & ratings display
- [ ] Breadcrumb navigation
- [ ] Recently viewed products

#### 3. **Shopping Cart**
- [ ] Add to cart with stock validation
- [ ] Update quantity with stock check
- [ ] Remove items
- [ ] Cart persistence (logged in & guest)
- [ ] Cart drawer/sheet (mobile-friendly)
- [ ] Apply coupon code
- [ ] Calculate totals (subtotal, discount, shipping, tax)
- [ ] Save for later functionality
- [ ] Empty cart state

#### 4. **Checkout & Orders**
- [ ] Multi-step checkout flow
- [ ] Address management (add/edit/delete/select)
- [ ] Pincode validation & shipping cost calculation
- [ ] Payment method selection (Razorpay, COD, Wallet)
- [ ] Order summary with all breakdowns
- [ ] Razorpay integration (create order, verify payment)
- [ ] COD order creation
- [ ] Wallet payment deduction
- [ ] Order confirmation page
- [ ] Email & WhatsApp notifications
- [ ] Invoice PDF generation
- [ ] Inventory deduction on order
- [ ] Referral reward processing

#### 5. **Customer Account**
- [ ] Dashboard with order stats
- [ ] Order history with filters
- [ ] Order details with tracking
- [ ] Cancel order (before shipped)
- [ ] Return/exchange request
- [ ] Download invoice
- [ ] Track order (BlueDart integration)
- [ ] Manage addresses
- [ ] Wishlist management
- [ ] Wallet balance & transactions
- [ ] Referral dashboard (code, earnings, share)
- [ ] Write/edit reviews
- [ ] Notifications center
- [ ] Profile settings

#### 6. **Admin Dashboard**
- [ ] Overview with key metrics & charts
- [ ] Product management (CRUD with variants)
- [ ] Bulk product import/export
- [ ] Order management (view, edit status, refund)
- [ ] Generate shipping labels (BlueDart)
- [ ] Customer management
- [ ] Inventory tracking
- [ ] Stock transfers between branches
- [ ] Low stock alerts
- [ ] Coupon management
- [ ] Referral program settings
- [ ] Blog/CMS management
- [ ] Review moderation
- [ ] Return/refund approvals
- [ ] Reports & analytics
- [ ] Settings configuration
- [ ] Media library
- [ ] User & role management

#### 7. **POS System**
- [ ] POS login (branch/counter/seller selection)
- [ ] Product search with barcode scanning
- [ ] Add items to POS cart
- [ ] Customer search/creation
- [ ] Apply discounts
- [ ] Multiple payment methods (cash, card, UPI)
- [ ] Split payments
- [ ] Cash drawer management
- [ ] Print receipt (thermal printer)
- [ ] Send receipt (WhatsApp/Email)
- [ ] Shift management (open/close)
- [ ] End-of-day reconciliation
- [ ] Offline mode with sync
- [ ] Branch-wise inventory

#### 8. **Integrations**
- [ ] **Razorpay**: Order creation, payment verification, refunds, webhooks
- [ ] **BlueDart**: Pincode check, rate calculation, shipment booking, tracking, label generation
- [ ] **WhatsApp**: Order confirmations, shipping updates, delivery notifications
- [ ] **Email**: Order confirmations, invoices, password reset
- [ ] **Google Analytics**: Track events & conversions

#### 9. **Advanced Features**
- [ ] Referral system with rewards
- [ ] Wallet system with transactions
- [ ] Coupon validation & usage tracking
- [ ] Product reviews with moderation
- [ ] Wishlist with sharing
- [ ] Return/refund workflow
- [ ] Inventory movements logging
- [ ] Activity audit logs
- [ ] SEO optimization (meta tags, structured data)
- [ ] Sitemap generation

---

## 🔐 ENHANCED RLS POLICIES

### Critical RLS Updates Needed

```sql
-- ==========================================
-- ENHANCED RLS POLICIES FOR PRODUCTION
-- ==========================================

-- Helper function: Check if user is admin or seller
CREATE OR REPLACE FUNCTION public.is_admin_or_seller()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role IN ('admin', 'seller')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function: Check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- USERS TABLE
-- ==========================================
DROP POLICY IF EXISTS "Admins can view all users" ON users;
CREATE POLICY "Admins can view all users" ON users
  FOR SELECT USING (is_admin());

DROP POLICY IF EXISTS "Admins can manage all users" ON users;
CREATE POLICY "Admins can manage all users" ON users
  FOR ALL USING (is_admin());

-- ==========================================
-- PRODUCTS TABLE
-- ==========================================
DROP POLICY IF EXISTS "Admins can manage all products" ON products;
CREATE POLICY "Admins can manage all products" ON products
  FOR ALL USING (is_admin_or_seller());

-- ==========================================
-- ORDERS TABLE
-- ==========================================
-- Allow guest checkout (POS & online)
DROP POLICY IF EXISTS "Allow anonymous order creation" ON orders;
CREATE POLICY "Allow anonymous order creation" ON orders
  FOR INSERT WITH CHECK (true);

-- Users can only view their own orders OR orders where their phone matches
DROP POLICY IF EXISTS "Users can view their own orders" ON orders;
CREATE POLICY "Users can view their own orders" ON orders
  FOR SELECT USING (
    auth.uid() = user_id OR 
    (auth.uid() IS NOT NULL AND customer_phone IN (
      SELECT phone FROM users WHERE id = auth.uid()
    ))
  );

-- Admins and sellers can manage all orders
DROP POLICY IF EXISTS "Admins can manage all orders" ON orders;
CREATE POLICY "Admins can manage all orders" ON orders
  FOR ALL USING (is_admin_or_seller());

-- Sellers can only manage orders from their branch
DROP POLICY IF EXISTS "Sellers can manage branch orders" ON orders;
CREATE POLICY "Sellers can manage branch orders" ON orders
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM sellers
      WHERE user_id = auth.uid() AND branch_id = orders.branch_id
    )
  );

-- ==========================================
-- CART TABLE
-- ==========================================
-- Allow anonymous cart (for guest users)
DROP POLICY IF EXISTS "Anonymous users can manage cart" ON cart;
CREATE POLICY "Anonymous users can manage cart" ON cart
  FOR ALL USING (session_id IS NOT NULL);

-- ==========================================
-- ADDRESSES TABLE
-- ==========================================
-- Allow anonymous address creation during checkout
DROP POLICY IF EXISTS "Anonymous can create addresses" ON addresses;
CREATE POLICY "Anonymous can create addresses" ON addresses
  FOR INSERT WITH CHECK (true);

-- ==========================================
-- REVIEWS TABLE
-- ==========================================
-- Only allow reviews for verified purchases
DROP POLICY IF EXISTS "Users can create verified reviews" ON reviews;
CREATE POLICY "Users can create verified reviews" ON reviews
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM orders o
      JOIN order_items oi ON oi.order_id = o.id
      WHERE o.user_id = auth.uid()
      AND oi.product_id = reviews.product_id
      AND o.order_status = 'delivered'
    )
  );

-- ==========================================
-- INVENTORY MOVEMENTS
-- ==========================================
DROP POLICY IF EXISTS "Admins can log inventory movements" ON inventory_movements;
CREATE POLICY "Admins can log inventory movements" ON inventory_movements
  FOR ALL USING (is_admin_or_seller());

-- ==========================================
-- WALLET TRANSACTIONS
-- ==========================================
-- Only admins can create wallet credits/debits
DROP POLICY IF EXISTS "Admins can create wallet transactions" ON wallet_transactions;
CREATE POLICY "Admins can create wallet transactions" ON wallet_transactions
  FOR INSERT WITH CHECK (is_admin());

-- ==========================================
-- COUPONS
-- ==========================================
DROP POLICY IF EXISTS "Admins can manage coupons" ON coupons;
CREATE POLICY "Admins can manage coupons" ON coupons
  FOR ALL USING (is_admin());

-- ==========================================
-- BRANCHES & POS
-- ==========================================
DROP POLICY IF EXISTS "Sellers can view their branch" ON branches;
CREATE POLICY "Sellers can view their branch" ON branches
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM sellers
      WHERE user_id = auth.uid() AND branch_id = branches.id
    ) OR is_admin()
  );

DROP POLICY IF EXISTS "Admins can manage branches" ON branches;
CREATE POLICY "Admins can manage branches" ON branches
  FOR ALL USING (is_admin());
```

---

## 💻 CORE SERVER ACTIONS IMPLEMENTATION

### 1. Cart Actions (`lib/actions/cart.ts`)

```typescript
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addToCart(
  productId: string,
  variantId: string | null,
  quantity: number = 1
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Please login to add items to cart' }
    }

    // Check stock availability
    let stockQuery
    if (variantId) {
      stockQuery = supabase
        .from('product_variants')
        .select('stock_quantity, is_available')
        .eq('id', variantId)
        .single()
    } else {
      stockQuery = supabase
        .from('products')
        .select('stock_quantity, is_active, track_inventory')
        .eq('id', productId)
        .single()
    }

    const { data: stockData, error: stockError } = await stockQuery

    if (stockError || !stockData) {
      return { success: false, error: 'Product not found' }
    }

    if (variantId && !stockData.is_available) {
      return { success: false, error: 'This variant is not available' }
    }

    if (!variantId && !stockData.is_active) {
      return { success: false, error: 'This product is not available' }
    }

    if (stockData.stock_quantity < quantity) {
      return { 
        success: false, 
        error: `Only ${stockData.stock_quantity} units available` 
      }
    }

    // Check if item already in cart
    const { data: existingItem } = await supabase
      .from('cart')
      .select('id, quantity')
      .eq('user_id', user.id)
      .eq('product_id', productId)
      .eq('variant_id', variantId)
      .maybeSingle()

    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + quantity

      if (newQuantity > stockData.stock_quantity) {
        return { 
          success: false, 
          error: `Cannot add more. Only ${stockData.stock_quantity} units available` 
        }
      }

      const { error: updateError } = await supabase
        .from('cart')
        .update({ quantity: newQuantity })
        .eq('id', existingItem.id)

      if (updateError) {
        return { success: false, error: 'Failed to update cart' }
      }
    } else {
      // Insert new item
      const { error: insertError } = await supabase
        .from('cart')
        .insert({
          user_id: user.id,
          product_id: productId,
          variant_id: variantId,
          quantity
        })

      if (insertError) {
        return { success: false, error: 'Failed to add to cart' }
      }
    }

    revalidatePath('/cart')
    return { success: true, message: 'Added to cart successfully' }

  } catch (error) {
    console.error('Add to cart error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}

export async function updateCartItemQuantity(cartItemId: string, quantity: number) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    if (quantity <= 0) {
      return removeFromCart(cartItemId)
    }

    // Get cart item details
    const { data: cartItem } = await supabase
      .from('cart')
      .select('product_id, variant_id')
      .eq('id', cartItemId)
      .eq('user_id', user.id)
      .single()

    if (!cartItem) {
      return { success: false, error: 'Cart item not found' }
    }

    // Check stock
    let stockQuery
    if (cartItem.variant_id) {
      stockQuery = supabase
        .from('product_variants')
        .select('stock_quantity')
        .eq('id', cartItem.variant_id)
        .single()
    } else {
      stockQuery = supabase
        .from('products')
        .select('stock_quantity')
        .eq('id', cartItem.product_id)
        .single()
    }

    const { data: stockData } = await stockQuery

    if (!stockData || stockData.stock_quantity < quantity) {
      return { 
        success: false, 
        error: `Only ${stockData?.stock_quantity || 0} units available` 
      }
    }

    // Update quantity
    const { error } = await supabase
      .from('cart')
      .update({ quantity })
      .eq('id', cartItemId)

    if (error) {
      return { success: false, error: 'Failed to update quantity' }
    }

    revalidatePath('/cart')
    return { success: true }

  } catch (error) {
    console.error('Update cart error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}

export async function removeFromCart(cartItemId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    const { error } = await supabase
      .from('cart')
      .delete()
      .eq('id', cartItemId)
      .eq('user_id', user.id)

    if (error) {
      return { success: false, error: 'Failed to remove item' }
    }

    revalidatePath('/cart')
    return { success: true }

  } catch (error) {
    console.error('Remove from cart error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}

export async function getCartWithDetails() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { items: [], subtotal: 0, totalItems: 0 }
    }

    const { data: cartItems } = await supabase
      .from('cart')
      .select(`
        id,
        quantity,
        product:products!inner (
          id,
          name,
          slug,
          selling_price,
          base_price,
          stock_quantity,
          is_active,
          tax_rate
        ),
        variant:product_variants (
          id,
          sku,
          variant_attributes,
          price_adjustment,
          stock_quantity,
          is_available
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (!cartItems || cartItems.length === 0) {
      return { items: [], subtotal: 0, totalItems: 0 }
    }

    // Get product media
    const productIds = cartItems.map(item => item.product.id)
    const { data: mediaData } = await supabase
      .from('product_media')
      .select('product_id, variant_id, url, media_type, is_featured')
      .in('product_id', productIds)
      .order('position', { ascending: true })

    // Attach media to products
    const itemsWithMedia = cartItems.map(item => {
      const productMedia = mediaData?.filter(m => 
        m.product_id === item.product.id && 
        (item.variant ? m.variant_id === item.variant.id : !m.variant_id)
      ) || []

      const featuredImage = productMedia.find(m => m.is_featured) || productMedia[0]

      return {
        ...item,
        image: featuredImage?.url || null,
        price: item.variant 
          ? item.product.selling_price + (item.variant.price_adjustment || 0)
          : item.product.selling_price,
        availableStock: item.variant 
          ? item.variant.stock_quantity 
          : item.product.stock_quantity
      }
    })

    const subtotal = itemsWithMedia.reduce((acc, item) => 
      acc + (item.price * item.quantity), 0
    )

    const totalItems = itemsWithMedia.reduce((acc, item) => 
      acc + item.quantity, 0
    )

    return { 
      items: itemsWithMedia, 
      subtotal, 
      totalItems 
    }

  } catch (error) {
    console.error('Get cart error:', error)
    return { items: [], subtotal: 0, totalItems: 0 }
  }
}

export async function validateCoupon(code: string, subtotal: number) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: coupon, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .single()

    if (error || !coupon) {
      return { valid: false, error: 'Invalid coupon code' }
    }

    // Check expiry
    if (coupon.expiry_at && new Date(coupon.expiry_at) < new Date()) {
      return { valid: false, error: 'Coupon has expired' }
    }

    // Check usage limit
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      return { valid: false, error: 'Coupon usage limit reached' }
    }

    // Check user usage (if logged in)
    if (user) {
      const { count } = await supabase
        .from('coupon_usage')
        .select('id', { count: 'exact', head: true })
        .eq('coupon_id', coupon.id)
        .eq('user_id', user.id)

      if (count && count > 0) {
        return { valid: false, error: 'You have already used this coupon' }
      }
    }

    // Check minimum order value
    if (coupon.min_order_value && subtotal < coupon.min_order_value) {
      return { 
        valid: false, 
        error: `Minimum order value of ₹${coupon.min_order_value} required` 
      }
    }

    // Calculate discount
    let discount = 0
    if (coupon.discount_type === 'flat') {
      discount = coupon.value
    } else if (coupon.discount_type === 'percent') {
      discount = (subtotal * coupon.value) / 100
      if (coupon.max_discount) {
        discount = Math.min(discount, coupon.max_discount)
      }
    }

    return {
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discount,
        type: coupon.discount_type
      }
    }

  } catch (error) {
    console.error('Validate coupon error:', error)
    return { valid: false, error: 'Failed to validate coupon' }
  }
}
```

---

### 2. Checkout & Orders (`lib/actions/checkout.ts`)

```typescript
'use server'

import { createClient } from '@/utils/supabase/server'
import { createRazorpayOrder } from '@/lib/services/razorpay'
import { calculateShipping } from '@/lib/services/bluedart'
import { generateInvoice } from '@/lib/services/invoice'
import { sendOrderConfirmation } from '@/lib/services/notifications'
import { revalidatePath } from 'next/cache'

interface CheckoutData {
  addressId: string
  paymentMethod: 'razorpay' | 'cod' | 'wallet'
  couponCode?: string
  useWallet?: boolean
  walletAmount?: number
}

export async function createOrder(data: CheckoutData) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Please login to place order' }
    }

    // Get cart items
    const { data: cartItems } = await supabase
      .from('cart')
      .select(`
        id,
        quantity,
        product:products!inner (
          id, name, selling_price, tax_rate, stock_quantity, track_inventory
        ),
        variant:product_variants (
          id, sku, variant_attributes, price_adjustment, stock_quantity
        )
      `)
      .eq('user_id', user.id)

    if (!cartItems || cartItems.length === 0) {
      return { success: false, error: 'Cart is empty' }
    }

    // Validate stock for all items
    for (const item of cartItems) {
      const availableStock = item.variant 
        ? item.variant.stock_quantity 
        : item.product.stock_quantity

      if (availableStock < item.quantity) {
        return { 
          success: false, 
          error: `Insufficient stock for ${item.product.name}` 
        }
      }
    }

    // Get address
    const { data: address } = await supabase
      .from('addresses')
      .select('*')
      .eq('id', data.addressId)
      .eq('user_id', user.id)
      .single()

    if (!address) {
      return { success: false, error: 'Invalid address' }
    }

    // Calculate amounts
    let subtotal = 0
    let taxAmount = 0

    const orderItems = cartItems.map(item => {
      const unitPrice = item.variant
        ? item.product.selling_price + (item.variant.price_adjustment || 0)
        : item.product.selling_price

      const itemSubtotal = unitPrice * item.quantity
      const itemTax = (itemSubtotal * (item.product.tax_rate || 0)) / 100

      subtotal += itemSubtotal
      taxAmount += itemTax

      return {
        product_id: item.product.id,
        variant_id: item.variant?.id || null,
        product_name: item.product.name,
        variant_attributes: item.variant?.variant_attributes || null,
        sku: item.variant?.sku || null,
        quantity: item.quantity,
        unit_price: unitPrice,
        tax_rate: item.product.tax_rate || 0,
        tax_amount: itemTax,
        line_total: itemSubtotal + itemTax
      }
    })

    // Apply coupon
    let couponDiscount = 0
    let couponId = null
    if (data.couponCode) {
      const couponValidation = await validateCoupon(data.couponCode, subtotal)
      if (couponValidation.valid && couponValidation.coupon) {
        couponDiscount = couponValidation.coupon.discount
        couponId = couponValidation.coupon.id
      }
    }

    // Calculate shipping
    const { data: shippingCost } = await calculateShipping(address.pincode, cartItems)

    // Apply wallet
    let walletDeduction = 0
    if (data.useWallet && data.walletAmount) {
      const { data: userData } = await supabase
        .from('users')
        .select('wallet_balance')
        .eq('id', user.id)
        .single()

      walletDeduction = Math.min(
        data.walletAmount,
        userData?.wallet_balance || 0
      )
    }

    const total = subtotal - couponDiscount + (shippingCost || 0) + taxAmount - walletDeduction

    // For Razorpay, create payment order
    if (data.paymentMethod === 'razorpay') {
      const razorpayOrder = await createRazorpayOrder(total, user.email)
      
      if (!razorpayOrder.success) {
        return { success: false, error: 'Failed to create payment order' }
      }

      // Create order with pending payment
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          customer_email: user.email,
          customer_phone: address.phone,
          order_source: 'online',
          order_status: 'pending',
          payment_status: 'pending',
          payment_method: 'razorpay',
          razorpay_order_id: razorpayOrder.orderId,
          subtotal,
          coupon_code: data.couponCode,
          coupon_discount: couponDiscount,
          shipping_cost: shippingCost || 0,
          tax_amount: taxAmount,
          total_amount: total,
          shipping_address_id: address.id,
          billing_address_id: address.id,
          shipping_address_snapshot: address,
          billing_address_snapshot: address
        })
        .select()
        .single()

      if (orderError || !order) {
        return { success: false, error: 'Failed to create order' }
      }

      // Insert order items
      const itemsToInsert = orderItems.map(item => ({
        ...item,
        order_id: order.id
      }))

      await supabase.from('order_items').insert(itemsToInsert)

      // Record coupon usage
      if (couponId) {
        await supabase.from('coupon_usage').insert({
          coupon_id: couponId,
          user_id: user.id,
          order_id: order.id,
          discount_applied: couponDiscount
        })
      }

      return {
        success: true,
        orderId: order.id,
        razorpayOrderId: razorpayOrder.orderId,
        amount: total
      }
    }

    // For COD/Wallet, create confirmed order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        customer_email: user.email,
        customer_phone: address.phone,
        order_source: 'online',
        order_status: 'confirmed',
        payment_status: data.paymentMethod === 'wallet' ? 'paid' : 'pending',
        payment_method: data.paymentMethod,
        subtotal,
        coupon_code: data.couponCode,
        coupon_discount: couponDiscount,
        shipping_cost: shippingCost || 0,
        tax_amount: taxAmount,
        total_amount: total,
        shipping_address_id: address.id,
        billing_address_id: address.id,
        shipping_address_snapshot: address,
        billing_address_snapshot: address
      })
      .select()
      .single()

    if (orderError || !order) {
      return { success: false, error: 'Failed to create order' }
    }

    // Insert order items
    const itemsToInsert = orderItems.map(item => ({
      ...item,
      order_id: order.id
    }))

    await supabase.from('order_items').insert(itemsToInsert)

    // Deduct inventory
    for (const item of cartItems) {
      if (item.variant) {
        await supabase.rpc('decrement_variant_stock', {
          variant_id: item.variant.id,
          quantity: item.quantity
        })
      } else if (item.product.track_inventory) {
        await supabase.rpc('decrement_product_stock', {
          product_id: item.product.id,
          quantity: item.quantity
        })
      }
    }

    // Deduct wallet
    if (walletDeduction > 0) {
      await deductWallet(user.id, walletDeduction, order.id)
    }

    // Record coupon usage
    if (couponId) {
      await supabase.from('coupon_usage').insert({
        coupon_id: couponId,
        user_id: user.id,
        order_id: order.id,
        discount_applied: couponDiscount
      })

      // Increment coupon used_count
      await supabase.rpc('increment_coupon_usage', {
        coupon_id: couponId
      })
    }

    // Clear cart
    await supabase.from('cart').delete().eq('user_id', user.id)

    // Generate invoice
    await generateInvoice(order.id)

    // Send notifications
    await sendOrderConfirmation(order.id)

    // Process referral rewards (if first order)
    await processReferralRewards(user.id, order.id)

    revalidatePath('/account/orders')

    return {
      success: true,
      orderId: order.id,
      orderNumber: order.order_number
    }

  } catch (error) {
    console.error('Create order error:', error)
    return { success: false, error: 'Failed to create order' }
  }
}

export async function verifyRazorpayPayment(
  orderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
) {
  try {
    const supabase = await createClient()

    // Get order
    const { data: order } = await supabase
      .from('orders')
      .select('*, user:users!inner(*)')
      .eq('id', orderId)
      .single()

    if (!order) {
      return { success: false, error: 'Order not found' }
    }

    // Verify signature
    const crypto = require('crypto')
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(`${order.razorpay_order_id}|${razorpayPaymentId}`)
      .digest('hex')

    if (generatedSignature !== razorpaySignature) {
      return { success: false, error: 'Invalid payment signature' }
    }

    // Update order
    await supabase
      .from('orders')
      .update({
        payment_status: 'paid',
        order_status: 'confirmed',
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature
      })
      .eq('id', orderId)

    // Deduct inventory
    const { data: orderItems } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', orderId)

    for (const item of orderItems || []) {
      if (item.variant_id) {
        await supabase.rpc('decrement_variant_stock', {
          variant_id: item.variant_id,
          quantity: item.quantity
        })
      } else {
        await supabase.rpc('decrement_product_stock', {
          product_id: item.product_id,
          quantity: item.quantity
        })
      }
    }

    // Clear cart
    await supabase.from('cart').delete().eq('user_id', order.user_id)

    // Generate invoice
    await generateInvoice(orderId)

    // Send notifications
    await sendOrderConfirmation(orderId)

    // Process referral rewards
    await processReferralRewards(order.user_id, orderId)

    return { success: true }

  } catch (error) {
    console.error('Verify payment error:', error)
    return { success: false, error: 'Payment verification failed' }
  }
}

// Helper functions
async function deductWallet(userId: string, amount: number, orderId: string) {
  const supabase = await createClient()
  
  // Get current balance
  const { data: user } = await supabase
    .from('users')
    .select('wallet_balance')
    .eq('id', userId)
    .single()

  const newBalance = (user?.wallet_balance || 0) - amount

  // Update balance
  await supabase
    .from('users')
    .update({ wallet_balance: newBalance })
    .eq('id', userId)

  // Log transaction
  await supabase.from('wallet_transactions').insert({
    user_id: userId,
    transaction_type: 'debit',
    amount,
    balance_after: newBalance,
    source: 'purchase',
    reference_id: orderId,
    description: `Payment for order`
  })
}

async function processReferralRewards(userId: string, orderId: string) {
  const supabase = await createClient()

  // Check if this is user's first order
  const { count } = await supabase
    .from('orders')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('payment_status', 'paid')

  if (count !== 1) return // Not first order

  // Get referral record
  const { data: referral } = await supabase
    .from('referrals')
    .select('*')
    .eq('referee_id', userId)
    .eq('referrer_reward_status', 'pending')
    .single()

  if (!referral) return

  // Credit referrer
  await creditWallet(
    referral.referrer_id,
    referral.referrer_reward_amount,
    'Referral reward'
  )

  // Update referral status
  await supabase
    .from('referrals')
    .update({
      referrer_reward_status: 'credited',
      first_order_id: orderId,
      rewarded_at: new Date().toISOString()
    })
    .eq('id', referral.id)

  // Create notification
  await supabase.from('notifications').insert({
    user_id: referral.referrer_id,
    notification_type: 'referral_reward',
    title: 'Referral Reward Credited!',
    message: `You earned ₹${referral.referrer_reward_amount} for referring a friend!`
  })
}

async function creditWallet(userId: string, amount: number, description: string) {
  const supabase = await createClient()
  
  const { data: user } = await supabase
    .from('users')
    .select('wallet_balance')
    .eq('id', userId)
    .single()

  const newBalance = (user?.wallet_balance || 0) + amount

  await supabase
    .from('users')
    .update({ wallet_balance: newBalance })
    .eq('id', userId)

  await supabase.from('wallet_transactions').insert({
    user_id: userId,
    transaction_type: 'credit',
    amount,
    balance_after: newBalance,
    source: 'referral',
    description
  })
}
```
UNify the schema.sql wih the new rls
---

## 🔥 NEXT STEPS - COMPLETE IMPLEMENTATION

Due to character limits, I'll provide this in **modular sections**. Here's what you need to implement next:

### **Priority Order:**

1. ✅ **Cart & Checkout** (provided above)
2. **Wishlist Actions**
3. **Order Management (Admin)**
4. **Returns & Refunds**
5. **Reviews System**
6. **POS System**
7. **Razorpay Service**
8. **BlueDart Service**
9. **WhatsApp Service**
10. **Invoice Generation**
11. **UI Components (Mobile-Responsive)**
12. **Error Handling & Validation**

- **A) Wishlist + Reviews + Returns implementation**
- **B) POS System complete implementation**
- **C) Razorpay + BlueDart + WhatsApp services**
- **D) Mobile-responsive UI components**
continue All of the above in sequence



bluedart
# BlueDart Shipping Integration - Master Prompt

## Objective
Implement complete BlueDart shipping integration matching all features from the `bluedart-shipping-woocommerce` plugin for Next.js e-commerce app with Supabase backend.

---

## Environment Variables Required
Add these to `.env.local`:
```
BLUEDART_API_URL=
BLUEDART_API_KEY=
BLUEDART_LICENSE_KEY=
BLUEDART_CUSTOMER_CODE=
BLUEDART_LOGIN_ID=
BLUEDART_AREA=
BLUEDART_PINCODE=
BLUEDART_PRODUCT_CODE=
BLUEDART_SUBPRODUCT_CODE=
BLUEDART_ORIGIN_AREA=
```

---

## Core Features to Implement

### 1. **Shipping Method Selection**
- Add "Manual" and "BlueDart" delivery options during checkout
- Show BlueDart option only if destination pincode is serviceable
- Calculate and display BlueDart shipping cost in real-time based on:
  - Origin pincode
  - Destination pincode
  - Package weight
  - Package dimensions
  - Product code & subproduct code

### 2. **Order Placement Flow**
When customer places order with BlueDart selected:
- **Auto-generate AWB number** via BlueDart API
- **Register pickup request** automatically
- Store AWB, tracking number, and shipment details in `orders` table
- Send AWB number to customer via WhatsApp & Email

### 3. **AWB Generation (Auto + Manual)**
- **Automatic**: Generate AWB immediately after order confirmation (payment success)
- **Manual**: Admin can generate AWB from order details page if not auto-generated
- API call: `CreateAWB` or equivalent from plugin
- Store in `orders.bluedart_awb` and `orders.bluedart_tracking_number`

### 4. **Pickup Registration**
- Auto-register pickup when AWB is generated
- Pickup details from settings:
  - Pickup date/time
  - Ready time
  - Pickup location (origin address)
  - Number of pieces
  - Total weight
- API call: `RegisterPickup` or equivalent

### 5. **Order Tracking (Customer)**
- Public tracking page: `/track/[orderId]` (no login required)
- Customer can track using Order Number + Phone Number
- Show real-time tracking status from BlueDart API
- Display tracking events:
  - Booked
  - Picked Up
  - In Transit
  - Out for Delivery
  - Delivered
  - Failed Delivery / RTO
  - Exceptions
- Auto-refresh tracking every 30 seconds on tracking page
- API call: `TrackShipment` using AWB number

### 6. **Automatic Status Updates**
- Set up cron job (Next.js API route) to check order status every hour
- For all orders with `order_status = 'shipped'` and `bluedart_tracking_number`:
  - Fetch latest tracking status from BlueDart
  - Update `orders.order_status` based on BlueDart status mapping:
    - `Delivered` → `order_status = 'delivered'`
    - `RTO Delivered` → `order_status = 'returned'`
    - `Picked Up` / `In Transit` → keep as `'shipped'`
    - `Exception` → add note in `order_status_history`
- Insert tracking events into `order_status_history` table
- Trigger WhatsApp/Email notifications on status change

### 7. **Cancel AWB**
- **Auto-cancel** when order is cancelled by customer/admin:
  - If `order_status` changes to `'cancelled'` and AWB exists
  - Call BlueDart Cancel AWB API
  - Update `orders.bluedart_awb = NULL` and add cancellation note
- **Manual cancel** from admin order page:
  - Button: "Cancel BlueDart AWB"
  - Confirmation dialog
  - API call: `CancelAWB`
  - Clear AWB/tracking data from order

### 8. **Cancel Pickup**
- When AWB is cancelled, also cancel the pickup request
- API call: `CancelPickup` using pickup request ID
- Store pickup cancellation status

### 9. **Admin Features**
**In Order Details Page:**
- Show BlueDart shipment details:
  - AWB number
  - Tracking number
  - Pickup status
  - Current tracking status
- Action buttons:
  - Generate AWB (if not generated)
  - Register Pickup (if not registered)
  - Cancel AWB
  - Cancel Pickup
  - Download Shipping Label (PDF)
  - Print Shipping Label

**In Settings:**
- BlueDart configuration section:
  - Enable/Disable BlueDart
  - API credentials
  - Origin address details
  - Default product/subproduct codes
  - Default package weight & dimensions
  - Serviceable pincodes (optional whitelist)

### 10. **Shipping Label Generation**
- Generate BlueDart shipping label PDF
- API call: `GenerateLabel` or fetch label URL
- Download/print label from admin order page
- Include:
  - AWB barcode
  - Sender/receiver details
  - Package details
  - Tracking number

### 11. **Pincode Serviceability Check**
- Check during checkout (before showing BlueDart option)
- Check during address validation
- API call: `CheckServiceability` using destination pincode
- Show error if pincode not serviceable
- Cache serviceable pincodes for 24 hours (Redis/database)

### 12. **Rate Calculator**
- Real-time shipping cost calculation on cart/checkout page
- API call: `GetRateCard` with:
  - Origin pincode
  - Destination pincode
  - Weight
  - Dimensions
  - Product type
- Display calculated cost before order placement
- Cache rates for same origin-destination-weight combination

### 13. **Error Handling**
- Handle all BlueDart API failures gracefully:
  - AWB generation failure → allow manual retry, notify admin
  - Pickup registration failure → log error, allow manual registration
  - Tracking API timeout → show cached status, retry later
  - Invalid pincode → show clear error message
- Log all API requests/responses in `activity_logs` table
- Alert admin on critical failures (email/notification)

### 14. **Webhook Support (if available)**
- Set up webhook endpoint to receive BlueDart status updates
- Route: `/api/webhooks/bluedart`
- Verify webhook signature
- Update order status automatically
- Trigger notifications

### 15. **Database Schema Updates**
Add columns to `orders` table if missing:
```
bluedart_shipment_id
bluedart_pickup_id
bluedart_label_url
bluedart_status_code
bluedart_last_updated
```

### 16. **All Plugin Features Parity**
Review the WooCommerce plugin and ensure:
- ✅ Every API function used in plugin is implemented
- ✅ Every setting in plugin is available in admin settings
- ✅ Every customer-facing feature works identically
- ✅ Every admin feature is available
- ✅ Error handling matches or exceeds plugin quality
- ✅ All edge cases covered (network failure, timeout, invalid data, etc.)

---

## Implementation Checklist
- [ ] Create BlueDart service file: `lib/services/bluedart.ts`
- [ ] Implement all API functions (AWB, Pickup, Tracking, Cancel, Label, Serviceability, Rate)
- [ ] Add delivery method selection in checkout
- [ ] Auto-generate AWB on order confirmation
- [ ] Auto-register pickup
- [ ] Build customer tracking page
- [ ] Create cron job for status sync
- [ ] Implement auto-cancel on order cancellation
- [ ] Add admin controls in order details
- [ ] Add BlueDart settings in admin panel
- [ ] Generate shipping labels
- [ ] Handle all errors with retry logic
- [ ] Test all scenarios (success, failure, timeout, cancellation)
- [ ] Add logging for debugging
- [ ] Cache serviceable pincodes and rates
- [ ] Set up webhook endpoint (if BlueDart supports)

---

## Success Criteria
✅ Customer can select BlueDart at checkout  
✅ AWB auto-generated on order placement  
✅ Pickup auto-registered  
✅ Customer can track order without login  
✅ Order status auto-updates based on BlueDart tracking  
✅ AWB/Pickup cancel when order cancelled  
✅ Admin can manually manage all BlueDart operations  
✅ All errors handled gracefully with clear messages  
✅ 100% feature parity with WooCommerce plugin  

---

**Start implementation. Don't miss any feature from the original plugin. Make it production-ready.**
import { NextRequest, NextResponse } from "next/server";
import { createOrder, updateOrderStatus } from "@/lib/services/orders";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const orderData = await request.json();
    console.log("COD ORDER DATA RECEIVED:", orderData);

    // -----------------------------
    // 1) Validate items
    // -----------------------------
    const items = orderData.items || orderData.orderItems;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Order must have at least one item" },
        { status: 400 }
      );
    }

    // -----------------------------
    // 2) Validate address ID
    // -----------------------------
    const shippingAddressId = orderData.shippingAddressId;

    if (!shippingAddressId) {
      return NextResponse.json(
        { error: "Shipping address is required" },
        { status: 400 }
      );
    }

    // -----------------------------
    // 3) Normalize totals
    // -----------------------------
    const subtotal = Number(orderData.subtotal || 0);

    const shippingCost = Number(
      orderData.shipping_cost ?? orderData.shippingAmount ?? 0
    );

    const totalAmount = Number(
      orderData.total_amount ?? orderData.totalAmount ?? 0
    );

    if (!subtotal || subtotal <= 0) {
      return NextResponse.json(
        { error: "Invalid subtotal" },
        { status: 400 }
      );
    }

    if (!totalAmount || totalAmount <= 0) {
      return NextResponse.json(
        { error: "Invalid total amount" },
        { status: 400 }
      );
    }

    // -----------------------------
    // 4) Get user (must be logged in)
    // -----------------------------
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }

    // -----------------------------
    // 5) Fetch shipping address from DB
    // (This is the main fix)
    // -----------------------------
    const { data: address, error: addressError } = await supabase
      .from("addresses")
      .select("*")
      .eq("id", shippingAddressId)
      .eq("user_id", user.id) // IMPORTANT: prevents using someone else's address
      .single();

    if (addressError || !address) {
      console.error("Address fetch error:", addressError);
      return NextResponse.json(
        { error: "Shipping address not found" },
        { status: 400 }
      );
    }

    // -----------------------------
    // 6) Build shipping snapshot
    // -----------------------------
    const shippingAddressSnapshot = {
      full_name: address.full_name,
      phone: address.phone,
      email: address.email,
      address_line1: address.address_line1,
      address_line2: address.address_line2,
      landmark: address.landmark,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      country: address.country ?? "India",
    };

    // Optional: use same snapshot for billing if you don’t collect billing separately
    const billingAddressSnapshot =
      orderData.billingAddressSnapshot ||
      orderData.billing_address_snapshot ||
      shippingAddressSnapshot;

    // -----------------------------
    // 7) Handle Coupon (Security: Re-validate server-side)
    // -----------------------------
    let couponId = null;
    let finalDiscountAmount = 0;
    const walletAmountUsed = Number(orderData.walletAmountUsed || 0);

    if (orderData.couponCode) {
      const { data: coupon, error: couponError } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', orderData.couponCode.toUpperCase())
        .single();

      if (coupon && !couponError) {
        const isExpired = coupon.expiry_at && new Date(coupon.expiry_at) < new Date();
        const limitReached = coupon.usage_limit && coupon.used_count >= coupon.usage_limit;
        const validAmount = subtotal >= coupon.min_order_value;

        if (!isExpired && !limitReached && validAmount) {
          couponId = coupon.id;
          if (coupon.discount_type === 'percent') {
            finalDiscountAmount = (subtotal * coupon.value) / 100;
            if (coupon.max_discount && finalDiscountAmount > coupon.max_discount) {
              finalDiscountAmount = coupon.max_discount;
            }
          } else {
            finalDiscountAmount = coupon.value;
          }
          finalDiscountAmount = Math.min(finalDiscountAmount, subtotal);
        }
      }
    }

    // Safety: If discount mismatch significantly (e.g. hack attempt), we could reject, 
    // but here we just use the server-calculated one for the final total.
    const shippingCostWithCOD = shippingCost + 49; // Adding COD fee
    const verifiedTotalAmount = subtotal + shippingCostWithCOD - finalDiscountAmount - walletAmountUsed;

    // -----------------------------
    // 8) Create COD order
    // -----------------------------
    const order = await createOrder({
      ...orderData,
      items,
      userId: user.id,

      // normalized totals
      subtotal,
      shippingCost: shippingCostWithCOD,
      totalAmount: Math.max(0, verifiedTotalAmount), // Ensure non-negative
      couponCode: orderData.couponCode,
      couponDiscount: finalDiscountAmount,
      walletAmountUsed: walletAmountUsed,

      // address info
      shippingAddressId,
      shippingAddressSnapshot,
      billingAddressSnapshot,

      paymentMethod: "cod",
      orderSource: "online",
    });

    // -----------------------------
    // 9) Update Coupon Usage
    // -----------------------------
    if (couponId) {
      // Record usage
      await supabase.from('coupon_usage').insert({
        coupon_id: couponId,
        user_id: user.id,
        order_id: order.id,
        discount_applied: finalDiscountAmount
      });

      // Increment count
      await supabase.rpc('increment_coupon_usage', { coupon_id_param: couponId });
    }

    // -----------------------------
    // 10) Deduct Wallet Credits
    // -----------------------------
    if (walletAmountUsed > 0) {
      const { debitWallet } = await import('@/lib/services/wallet')
      await debitWallet(
        user.id,
        walletAmountUsed,
        `Used credits for order ${order.order_number}`,
        'order',
        order.id
      )
    }

    // -----------------------------
    // 11) Confirm status
    // -----------------------------
    await updateOrderStatus(
      order.id,
      "confirmed",
      "COD order placed - payment pending on delivery"
    );

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.order_number,
      paymentMethod: "cod",
    });
  } catch (error) {
    console.error("COD order creation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create order" },
      { status: 500 }
    );
  }
}

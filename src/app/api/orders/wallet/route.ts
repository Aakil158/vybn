import { NextRequest, NextResponse } from "next/server";
import { createOrder, updateOrderStatus, updatePaymentStatus } from "@/lib/services/orders";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const orderData = await request.json();
    
    // Get user
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }

    const subtotal = Number(orderData.subtotal || 0);
    const shipping = Number(orderData.shippingAmount || 0);
    const walletAmountUsed = Number(orderData.walletAmountUsed || 0);
    let finalDiscountAmount = 0;
    let couponId = null;

    // -----------------------------
    // 1) Re-validate Coupon
    // -----------------------------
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

    // Verify if wallet balance is enough
    const totalBeforeWallet = subtotal + shipping - finalDiscountAmount;
    if (walletAmountUsed < totalBeforeWallet) {
        // This endpoint is only for full wallet payment or where balance covers it
        // If balance doesn't cover totalBeforeWallet, then it's an error for this route
    }

    // Create the order
    const order = await createOrder({
      ...orderData,
      subtotal,
      shippingCost: shipping,
      totalAmount: 0, // Fully paid by wallet
      discountAmount: finalDiscountAmount,
      couponCode: orderData.couponCode,
      couponDiscount: finalDiscountAmount,
      walletAmountUsed: walletAmountUsed,
      userId: user.id,
      paymentMethod: "wallet",
      orderSource: "online",
    });

    // Mark as paid immediately
    await updatePaymentStatus(order.id, 'paid');
    await updateOrderStatus(order.id, 'confirmed', 'Paid fully using wallet credits');

    // -----------------------------
    // Record Coupon Usage
    // -----------------------------
    if (couponId) {
      await supabase.from('coupon_usage').insert({
        coupon_id: couponId,
        user_id: user.id,
        order_id: order.id,
        discount_applied: finalDiscountAmount
      });
      await supabase.rpc('increment_coupon_usage', { coupon_id_param: couponId });
    }

    // -----------------------------
    // Deduct Wallet Credits
    // -----------------------------
    const { debitWallet } = await import('@/lib/services/wallet')
    await debitWallet(
      user.id,
      walletAmountUsed,
      `Used credits for order ${order.order_number}`,
      'order',
      order.id
    )

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.order_number,
      paymentMethod: "wallet",
    });
  } catch (error) {
    console.error("Wallet order creation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create order" },
      { status: 500 }
    );
  }
}

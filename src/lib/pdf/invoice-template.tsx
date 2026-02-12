
import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font, Image } from '@react-pdf/renderer';
import { Order } from '@/lib/types/order';

interface InvoiceTemplateProps {
    order: Order;
    settings: any;
    logoUrl: string;
}

// Use standard Helvetica font to avoid custom font issues
const styles = StyleSheet.create({
    page: {
        fontFamily: 'Helvetica',
        fontSize: 10,
        backgroundColor: '#ffffff',
        padding: 40,
        color: '#000000',
        position: 'relative',
        flexDirection: 'column',
    },
    // Header Section
    headerContainer: {
        marginBottom: 40,
    },
    logo: {
        width: 200,
        height: 80,
        objectFit: 'contain',
        marginBottom: 20,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    metaText: {
        fontSize: 10,
        color: '#000000',
    },

    // Items Table
    table: {
        width: '100%',
        marginTop: 20,
        marginBottom: 20,
    },
    tableHeader: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
        paddingBottom: 10,
        marginBottom: 10,
    },
    colProduct: { width: '60%', textAlign: 'left', fontWeight: 'bold' },
    colQty: { width: '20%', textAlign: 'center', fontWeight: 'bold' },
    colPrice: { width: '20%', textAlign: 'right', fontWeight: 'bold' },

    tableRow: {
        flexDirection: 'row',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    // Product Cell
    productCell: {
        width: '60%',
        paddingRight: 10,
    },
    productName: {
        fontSize: 10,
        marginBottom: 2,
    },
    variantText: {
        fontSize: 10,
        color: '#000000',
    },
    qtyCell: {
        width: '20%',
        textAlign: 'center',
        paddingTop: 5, // Align with text
    },
    priceCell: {
        width: '20%',
        textAlign: 'right',
        paddingTop: 5,
    },

    // Totals Section
    totalsContainer: {
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
        paddingTop: 20,
        marginBottom: 40,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    totalLabel: {
        fontSize: 12,
    },
    totalValue: {
        fontSize: 12,
        fontWeight: 'bold', // Bold for values as per image style
    },
    grandTotalLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        marginTop: 10,
    },
    grandTotalValue: {
        fontSize: 14,
        fontWeight: 'bold',
        marginTop: 10,
    },
    paymentMethodRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    paymentLabel: {
        fontSize: 12,
        color: '#444',
    },
    paymentValue: {
        fontSize: 12,
    },

    // Addresses Section
    addressContainer: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
        paddingTop: 30,
        marginBottom: 60,
    },
    addressCol: {
        width: '50%',
        paddingRight: 20,
    },
    addressTitle: {
        fontSize: 11,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    addressLine: {
        fontSize: 10,
        marginBottom: 4,
        lineHeight: 1.4,
        color: '#000000',
    },
    addressLink: {
        fontSize: 10,
        marginBottom: 4,
        lineHeight: 1.4,
        color: '#0047FF',
        textDecoration: 'none',
    },

    // Footer
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#000000',
        height: 60, // approximate height for black bar
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    footerLogo: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
        letterSpacing: 2,
    },
    footerLogoImage: {
        width: 80,
        height: 30,
        objectFit: 'contain',
        // @ts-ignore - filter is not officially typed but sometimes works in certain renderers, though react-pdf usually ignores it for images.
        filter: 'invert(1)',
    },
    footerUrl: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    supportText: {
        position: 'absolute',
        bottom: 80, // Above the black bar
        left: 40,
        fontSize: 10,
    },
});

export const InvoiceTemplate: React.FC<InvoiceTemplateProps> = ({ order, logoUrl }) => {
    // Format Date: "December 23, 2025"
    const orderDate = order.created_at
        ? new Date(order.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
        : '';

    const shippingCost = order.shipping_cost;
    const isFreeShipping = shippingCost === 0;
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const finalLogoUrl = `${baseUrl}/website-logo-BG-LESS.png`;



    // Prioritize joined addresses, fallback to snapshots
    const billingAddress = order.billing_address || order.billing_address_snapshot || order.shipping_address || order.shipping_address_snapshot;
    // Explicitly check for shipping address, fall back to billing if shipping is missing
    const shippingAddress = order.shipping_address || order.shipping_address_snapshot || order.billing_address || order.billing_address_snapshot;
    return (
        <Document>
            <Page size="A4" style={styles.page}>

                {/* Header */}
                <View style={styles.headerContainer}>
                    {/* Logo Image */}
                    {finalLogoUrl && <Image src={finalLogoUrl} style={styles.logo} />}

                    <Text style={styles.title}>Order summary</Text>
                    <Text style={styles.metaText}>Order #{order.order_number} ({orderDate})</Text>
                </View>
                {/* Address Section */}
                <View style={styles.addressContainer}>
                    <View style={styles.addressCol}>
                        <Text style={styles.addressTitle}>Billing address</Text>
                        {billingAddress ? (
                            <>
                                <Text style={styles.addressLine}>{order.user?.full_name || billingAddress.full_name}</Text>
                                <Text style={styles.addressLine}>
                                    {billingAddress.address_line1}
                                    {billingAddress.address_line2 ? `, ${billingAddress.address_line2}` : ''}
                                </Text>
                                <Text style={styles.addressLine}>{billingAddress.city} {billingAddress.pincode}</Text>
                                <Text style={styles.addressLine}>{billingAddress.state}, India</Text>
                                <Text style={styles.addressLine}>{billingAddress.phone}</Text>
                                {billingAddress.email && <Text style={styles.addressLink}>{billingAddress.email}</Text>}
                            </>
                        ) : (
                            <Text style={styles.addressLine}>N/A</Text>
                        )}
                    </View>

                    <View style={styles.addressCol}>
                        <Text style={styles.addressTitle}>Shipping address</Text>
                        {shippingAddress ? (
                            <>
                                <Text style={styles.addressLine}>{order.user?.full_name || shippingAddress.full_name}</Text>
                                <Text style={styles.addressLine}>
                                    {shippingAddress.address_line1}
                                    {shippingAddress.address_line2 ? `, ${shippingAddress.address_line2}` : ''}
                                </Text>
                                <Text style={styles.addressLine}>{shippingAddress.city} {shippingAddress.pincode}</Text>
                                <Text style={styles.addressLine}>{shippingAddress.state}, India</Text>
                                <Text style={styles.addressLine}>{shippingAddress.phone}</Text>
                            </>
                        ) : (
                            <Text style={styles.addressLine}>N/A</Text>
                        )}
                    </View>
                </View>

                {/* Items Table */}
                <View style={styles.table}>
                    <View style={styles.tableHeader}>
                        <Text style={styles.colProduct}>Product</Text>
                        <Text style={styles.colQty}>Quantity</Text>
                        <Text style={styles.colPrice}>Price</Text>
                    </View>

                    {(order as any).items?.map((item: any, i: number) => {
                        // Format Variant Text: "Color Sage green - L, Sage Green" 
                        // Assuming variant_attributes is { Size: 'L', Color: 'Sage Green' }
                        let variantString = '';
                        if (item.variant_attributes) {
                            const parts = Object.values(item.variant_attributes);
                            if (parts.length > 0) variantString = parts.join(', ');
                        }

                        return (
                            <View key={i} style={styles.tableRow}>
                                <View style={styles.productCell}>
                                    <Text style={styles.productName}>{item.product_name}</Text>
                                    {variantString && <Text style={styles.variantText}>{variantString}</Text>}
                                </View>
                                <Text style={styles.qtyCell}>x{item.quantity}</Text>
                                <Text style={styles.priceCell}>{item.unit_price.toFixed(2)}</Text>
                            </View>
                        );
                    })}
                </View>

                {/* Totals Section */}
                <View style={styles.totalsContainer}>
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Subtotal:</Text>
                        <Text style={styles.totalValue}>{order.subtotal.toFixed(2)}</Text>
                    </View>
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Shipping: {isFreeShipping ? 'Free shipping' : ''}</Text>
                        <Text style={styles.totalValue}>{isFreeShipping ? 'Free shipping' : `${shippingCost.toFixed(2)}`}</Text>
                    </View>

                    <View style={styles.totalRow}>
                        <Text style={styles.grandTotalLabel}>Total:</Text>
                        <Text style={styles.grandTotalValue}>{order.total_amount.toFixed(2)}</Text>
                    </View>

                    <View style={styles.paymentMethodRow}>
                        <Text style={styles.paymentLabel}>Payment method:</Text>
                        <Text style={styles.paymentValue}>
                            {order.payment_method === 'cod' ? 'Cash on delivery' : 'Online Payment'}
                        </Text>
                    </View>
                </View>



                {/* Support Text */}
                <Text style={styles.supportText}>
                    Thanks again! If you need any help with your order, please contact us at info@vybn.com.
                </Text>

                {/* Bottom Footer Bar
                <View style={styles.footer}>
                    {logoUrl ? (
                        <Image src={logoUrl} style={styles.footerLogoImage} />
                    ) : (
                        <Text style={styles.footerLogo}>V Y B N</Text>
                    )}
                    <Text style={styles.footerUrl}>WWW.VYBN.IN</Text>
                </View> */}

            </Page>
        </Document>
    );
};

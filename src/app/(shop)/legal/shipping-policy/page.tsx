import React from 'react';
import SectionSidebar from '@/components/legal/SectionSidebar';
import { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'Shipping & Cancellation Policy | VYBN India - Fast Delivery',
  description: 'Official VYBN India shipping protocols. Learn about our professional logistics network, Tamil Nadu express delivery, and our 4-hour order cancellation window.',
  keywords: [
    'VYBN shipping policy',
    'fast delivery India clothing',
    'VYBN order cancellation',
    'Tamil Nadu express shipping',
    'online order tracking India'
  ],
  alternates: {
    canonical: 'https://vybn.in/legal/shipping-policy',
  },
};

const ShippingPolicyPage = () => {
  const sections = [
    {
      id: "logistics-excellence",
      title: "1. Logistics Excellence",
      content: (
        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
          <h4 className="font-bold text-lg mb-2 text-black">Professional Logistics Standards</h4>
          <p className="text-gray-700 text-sm leading-relaxed mb-4">
            At VYBN, our commitment lies in ensuring the integrity of your purchase. Our logistic service is operated via a professional network, much like <strong>Blue Dart</strong>, to guarantee the highest level of security, speed, and accuracy with your domestic orders in India.
          </p>
          <p className="text-gray-700 text-sm leading-relaxed">
            Every order is checked for quality at multiple touch points before dispatch, so that your premium apparel reaches our carriers in perfect condition.
          </p>
        </div>
      )
    },
    {
      id: "tn-website-orders",
      title: "2. Tamil Nadu Website Orders",
      content: (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse mb-6">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3 font-bold">Region Cluster</th>
                <th className="py-3 font-bold">Key Cities</th>
                <th className="py-3 font-bold">Timeframe</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              <tr className="border-b border-gray-100">
                <td className="py-3 font-medium">Chennai Hub</td>
                <td className="py-3 text-sm">Chennai, Kanchipuram, Thiruvallur, Chengalpattu</td>
                <td className="py-3">1-2 Business Days</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 font-medium">Kongu Region</td>
                <td className="py-3 text-sm">Coimbatore, Erode, Tiruppur, Salem, Namakkal</td>
                <td className="py-3">2-3 Business Days</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 font-medium">Central & South TN</td>
                <td className="py-3 text-sm">Madurai, Trichy, Dindigul, Thanjavur, Tirunelveli</td>
                <td className="py-3">2-4 Business Days</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3 font-medium">Coastal Districts</td>
                <td className="py-3 text-sm">Tuticorin, Kanyakumari, Ramanathapuram, Cuddalore</td>
                <td className="py-3">3-5 Business Days</td>
              </tr>
              <tr className="bg-gray-50">
                <td className="py-3 pl-4 font-bold text-black" colSpan={2}>Priority TN Express (Air Mode)</td>
                <td className="py-3 font-bold text-black">₹150</td>
              </tr>
            </tbody>
          </table>
          <p className="text-green-600 font-bold text-sm text-center underline italic mb-8">
            Standard delivery across all of Tamil Nadu is COMPLIMENTARY.
          </p>
          <div className="my-10 p-6 bg-white border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
            <span className="text-sm font-medium text-gray-600 italic">Looking to change or stop your order?</span>
            <a 
              href="#cancellation-policy" 
              className="text-xs font-bold uppercase tracking-widest bg-black text-white px-8 py-3 hover:bg-gray-800 transition-all shadow-md"
            >
              View Cancellation Policy
            </a>
          </div>
        </div>
      )
    },
    {
      id: "south-india-orders",
      title: "3. South India Website Orders",
      content: (
        <div className="space-y-6">
          <p className="text-gray-700">We provide direct express links to neighboring South Indian states with optimized transit times.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 border border-gray-100 rounded-lg">
              <h4 className="font-bold mb-2 text-black underline text-uppercase">Karnataka</h4>
              <p className="text-gray-600">Bengaluru, Mysuru, Hubballi, Mangaluru, Belagavi.</p>
              <p className="mt-2 font-bold text-black">4-5 Business Days.</p>
            </div>
            <div className="p-4 border border-gray-100 rounded-lg">
              <h4 className="font-bold mb-2 text-black underline text-uppercase">Kerala</h4>
              <p className="text-gray-600">Kochi, Thiruvananthapuram, Kozhikode, Thrissur, Kannur.</p>
              <p className="mt-2 font-bold text-black">4-5 Business Days.</p>
            </div>
            <div className="p-4 border border-gray-100 rounded-lg">
              <h4 className="font-bold mb-2 text-black underline text-uppercase">Andhra & Telangana</h4>
              <p className="text-gray-600">Hyderabad, Visakhapatnam, Vijayawada, Guntur, Warangal.</p>
              <p className="mt-2 font-bold text-black">4-6 Business Days.</p>
            </div>
            <div className="p-4 border border-gray-100 rounded-lg">
              <h4 className="font-bold mb-2 text-black underline text-uppercase">UT Region</h4>
              <p className="text-gray-600">Puducherry, Karaikal.</p>
              <p className="mt-2 font-bold text-black">2-3 Business Days.</p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "national-orders",
      title: "4. National Website Orders",
      content: (
        <div className="space-y-4 text-gray-700">
          <p>VYBN utilizes a Tier-1 logistics infrastructure for all its shipments across India excluding the southern region.</p>
          <ul className="space-y-2 pl-4 border-l-2 border-black">
            <li>• <strong>Metro Tier 1 Cities (Mumbai, Delhi, Kolkata):</strong> 5-7 Business Days</li>
            <li>• <strong>Standard National Fee:</strong> ₹99.</li>
            <li>• <strong>Free Shipping Threshold:</strong> Orders over ₹2,499.</li>
          </ul>
        </div>
      )
    },
    {
      id: "packaging-security",
      title: "5. Packaging & Security Protocols",
      content: (
        <div className="text-gray-700 space-y-4">
          <p>To avoid theft and tampering during the process of transporting the items VYBN uses ,<strong>Tamper-Evident Security Bags</strong>with a specific adhesive seal that shows a unique pattern if the bag has been opened during shipping.</p>
          <p><strong>Customer Action Required:</strong>Do not accept any parcel that has a torn outer poly-bag with a new tape used for sealing it. Immediately notify us for such an occurrence.</p>
        </div>
      )
    },
    {
      id: "verification",
      title: "6. Order Verification",
      content: (
        <div className="text-gray-700 space-y-4">
          <p>For high-value orders, as well as for those with address discrepancies, our team may conduct a brief call verification and confirmation before dispatching them.</p>
          <p>This process is in place to ensure that the order arrives safely, as quickly as possible, minimizing the opportunity for misdelivery.</p>
        </div>
      )
    },
    {
      id: "tracking-notifications",
      title: "7. Tracking & Notifications",
      content: (
        <div className="text-gray-700 space-y-4">
          <p>Once your order is dispatched, an email and SMS with the <strong>Waybill Tracking ID</strong>  will be sent to you immediately.</p>
          <p>This ID allows you to track the progress of your shipment through our logistics portal. Please allow up to 12 hours for tracking information to become available.</p>
        </div>
      )
    },
    {
      id: "address-modification",
      title: "8. Address Modification Policy",
      content: (
        <div className="text-gray-700 space-y-4">
          <p>Due to security protocols and GST compliance, <strong>address modifications</strong> can only be processed within 4 hours of order placement.</p>
          <p>Once a shipment is with our delivery partners, we are not able to reroute it to a different shipping address or pin code.</p>
        </div>
      )
    },
    {
      id: "failed-delivery",
      title: "9. Failed Delivery Attempts",
      content: (
        <div className="text-gray-700 space-y-4">
          <p>Our partners make three attempts to deliver your order. After three unsuccessful attempts to deliver the order (Customer Unavailable/Locked Premises), the order is marked as Return to Origin (RTO)..</p>
          <p>Re-dispatching an RTO Package would attract a <strong>Convenience Fee </strong> of ₹150 </p>
        </div>
      )
    },
    {
      id: "restricted-zones",
      title: "10. Restricted Delivery Zones",
      content: (
        <div className="text-gray-700 space-y-4">
          <p>If your pin code is within a restricted zone, our support team will contact you to discuss an alternative delivery point.</p>
        </div>
      )
    },
    {
      id: "operational-hours",
      title: "11. Operational Hours & Taxes",
      content: (
        <div className="text-gray-700 space-y-4">
          <p>• <strong>Processing:</strong> Orders are processed from Monday to Saturday, excluding Sundays and National Holidays.</p>
          <p>• <strong>Dispatch:</strong>: The standard processing time is 1-2 business days.</p>
          <p>• <strong>GST:</strong> All shipping charges and product prices are inclusive of Goods and Services Tax (GST).</p>
        </div>
      )
    },
    {
      id: "cancellation-policy",
      title: "Cancellation Policy",
      content: (
        <div className="space-y-16">
          <div>
            <h2 className="text-2xl font-bold mb-6 text-black">1. Logistics & Cancellation Commitment</h2>
            <div className="space-y-4 text-gray-700 leading-relaxed pl-5">
              <p><strong>High-Speed Fulfillment:</strong> At VYBN, we process orders rapidly to ensure the fastest delivery through our professional network. Because <strong>we work like Blue Dart</strong> to maintain high-speed fulfillment, the window for cancellations is limited once an order is placed.</p>
              <p>This policy is designed to protect both the customer and our logistics chain, ensuring that once an item is prepared for transit, it reaches its destination without interruption.</p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-6 text-black">2. The 4-Hour Cancellation Window</h2>
            <div className="pl-5 text-gray-700 leading-relaxed">
              <p>Orders can only be cancelled within <strong>4 hours</strong> of placement or before the <strong>Waybill Tracking ID</strong> has been generated by our logistics partners, whichever occurs first. Once an order has entered the "Dispatched" stage and a tracking number is assigned, the order is legally in the custody of our carriers and cannot be retracted.</p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-6 text-black">3. How to Request a Cancellation</h2>
            <div className="space-y-4 text-gray-700 leading-relaxed pl-5">
              <p>To initiate a cancellation, please follow these official channels within the permitted timeframe:</p>
              <p>• <strong>Email Support:</strong> Send your order number and request to <strong>support@vybn.com</strong> with the subject "URGENT: CANCELLATION".</p>
              <p>• <strong>User Account:</strong> Navigate to 'My Orders' on the VYBN website. If the "Cancel Order" button is still visible, you may trigger an automated cancellation.</p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-6 text-black">4. Size or Item Modifications</h2>
            <div className="pl-5 text-gray-700 leading-relaxed">
              <p>If you have selected the wrong size or item by mistake, we recommend cancelling the entire order within the 4-hour window and placing a new order. Due to our automated inventory and warehouse management systems, we cannot manually modify individual items or sizes once an order has been confirmed.</p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-6 text-black">5. Refunds for Cancelled Orders</h2>
            <div className="space-y-4 text-gray-700 leading-relaxed pl-5">
              <p>For all approved pre-paid cancellations, the refund will be processed back to the original source of payment.</p>
              <p>• <strong>Approval:</strong> Refunds are triggered within 24 hours of cancellation approval.</p>
              <p>• <strong>Bank Processing:</strong> It may take <strong>5-7 business days</strong> for the amount to reflect in your account, depending on your bank's internal policies.</p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-6 text-black">6. Cash on Delivery (COD) Cancellations</h2>
            <div className="pl-5 text-gray-700 leading-relaxed">
              <p>For Cash on Delivery orders, cancellation is only valid if confirmed via the automated verification call or SMS sent post-order. <br/><span className="italic">Note: Frequent cancellations of COD orders at the doorstep (RTO) may lead to the permanent suspension of the COD facility for your account/address.</span></p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-6 text-black">7. Cancellation via Return to Origin (RTO)</h2>
            <div className="pl-5 text-gray-700 leading-relaxed">
              <p>If a delivery attempt fails 3 times and the package is returned to us, it is treated as a post-dispatch cancellation. In such cases, a <strong>Convenience Fee of ₹150</strong> will be deducted from your refund to cover the logistics costs incurred during the failed delivery cycle.</p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-6 text-black">8. VYBN's Right to Cancel</h2>
            <div className="space-y-4 text-gray-700 leading-relaxed pl-5">
              <p>VYBN reserves the right to cancel orders without prior notice in cases of:</p>
              <ul className="list-disc pl-5">
                <li>Unexpected stock-outs or quality check failures.</li>
                <li>Incomplete or unverified shipping addresses.</li>
                <li>Potential fraudulent activity detected by our payment gateways.</li>
              </ul>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-6 text-black">9. Limited Edition & Sale Items</h2>
            <div className="pl-5 text-gray-700 leading-relaxed">
              <p>Orders placed during <strong>Limited Edition Drops</strong> or specific Flash Sales may be marked as "Final Sale." These orders enter a priority shipping lane and cannot be cancelled once the order confirmation is sent.</p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-6 text-black">10. GST & Documentation</h2>
            <div className="pl-5 text-gray-700 leading-relaxed">
              <p>In compliance with Indian GST laws, a digital <strong>Credit Note</strong> will be issued for all cancelled pre-paid orders. This document serves as the official legal record of the tax reversal and refund transaction.</p>
            </div>
          </div>
        </div>
      )
    }
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Shipping and Cancellation Policy - VYBN India",
    "description": "Logistics and cancellation rules for VYBN India, including 4-hour cancellation windows and national delivery clusters.",
    "publisher": { "@type": "Organization", "name": "VYBN" },
    "datePublished": "2026-02-10",
    "url": "https://vybn.in/legal/shipping-policy"
  };

  return (
    <div className="bg-white min-h-screen text-[#333] font-sans antialiased">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row gap-10 md:gap-20 pb-20 pt-10">
        <SectionSidebar toc={sections} />
        <main className="md:w-3/4">
          <article>
            <header className="border-b border-gray-100 pb-8 mb-10">
              <h1 className="text-3xl md:text-5xl font-extrabold text-black tracking-tight">Shipping & Cancellation</h1>
            </header>
            
            <div className="space-y-16 font-poppins">
              {sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-24">
                  <h2 className="text-2xl font-bold mb-6 text-black">
                    {section.title}
                  </h2>
                  <div className="pl-5">
                    {section.content}
                  </div>
                </section>
              ))}
            </div>
          </article>
          <div className="mt-16 pt-8 border-t border-gray-200 italic text-gray-500 text-xs text-center">
            This Policy was last updated on February 10, 2026.
          </div>
        </main>
      </div>
    </div>
  );
};

export default ShippingPolicyPage;
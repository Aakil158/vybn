import React from 'react';
import SectionSidebar from '@/components/legal/SectionSidebar';
import { Metadata } from 'next';

// 1. Enhanced Metadata for better Google Indexing
export const metadata: Metadata = {
  title: 'Return & Refund Policy | VYBN India - 14 Day Returns',
  description:
    'Official VYBN India Return and Refund Policy. Learn about our 14-day return window, exchange process, and professional reverse logistics operated like Blue Dart.',
  keywords: [
    'VYBN return policy',
    'refund process India',
    'product exchange VYBN',
    'reverse logistics India',
    'clothing returns policy',
  ],
  alternates: {
    canonical: 'https://vybn.in/legal/returns-policy',
  },
};

const ReturnsPolicyPage = () => {
  const sections = [
    {
      id: "policy-overview",
      title: "1. Returns Overview",
      content: (
        <div className="space-y-4 text-gray-700 leading-relaxed">
          <p>You will get <strong>14 days</strong> from the date of receipt to return your items for a full refund. Items are required to be in an unused condition with all original VYBN tags and packaging intact.</p>
          <ul className="list-disc pl-5 space-y-2 text-sm">
            <li>Hygiene articles such as underwear, socks, and swimwear are not returnable if the seal has been opened.</li>
            <li>Footwear has to come in the original box without any signs of wear on the sole.</li>
          </ul>
          <div className="my-10 p-6 bg-white border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
            <span className="text-sm font-medium text-gray-600 italic">Looking for information on your money back?</span>
            <a 
              href="#refund-policy" 
              className="text-xs font-bold uppercase tracking-widest bg-black text-white px-8 py-3 hover:bg-gray-800 transition-all shadow-md"
            >
              View Refund Policy
            </a>
          </div>
        </div>
      )
    },
    {
      id: "return-logistics",
      title: "2. Return Logistics",
      content: (
        <div className="space-y-4 text-gray-700">
          <p>
            In reverse logistics for VYBN, the services are handled by professionals <strong>as we operate like Blue Dart</strong>, in the management of your return orders.
          </p>
          <div className="bg-gray-50 p-5 rounded border border-gray-100 space-y-3 text-sm">
            <p>• <strong>Doorstep Pickup:</strong> We offer safe doorstep pickup services across India.</p>
            <p>• <strong>Verification:</strong> The assigned agent will verify the surface of the return item before accepting it.</p>
            <p>• <strong>Secure Transit:</strong> This involves tracking items throughout their return to our fulfillment center.</p>
          </div>
        </div>
      )
    },
    {
      id: "how-to-return",
      title: "3. How to Return",
      content: (
        <ol className="list-decimal pl-5 space-y-4 text-gray-700">
          <li>To get an RMA number, visit the <strong>VYBN Returns Portal</strong> and enter your order number.</li>
          <li>Select the items you want to return, and confirm your pickup location.</li>
          <li>Secure the items in their original packaging.</li>
          <li>A pickup agent will come to your home within 24-48 hours.</li>
        </ol>
      )
    },
    {
      id: "tracking-returns",
      title: "4. Tracking Your Return",
      content: (
        <div className="text-gray-700 space-y-4">
          <p>Transparency is key to our service. You will receive automated tracking emails informing you of the progress of your return journey.</p>
          <p>If you would like to check the status more frequently, you can track your return in real-time through the <strong>VYBN Returns Portal</strong> using your Waybill Number or Order ID.</p>
        </div>
      )
    },
    {
      id: "multiple-orders",
      title: "5. Multiple Returned Orders",
      content: (
        <div className="text-gray-700 space-y-4">
          <p>To ensure accuracy in processing, if you wish to return items from multiple separate orders, please log each order as a <strong>separate return</strong> via the portal.</p>
          <p className="bg-gray-50 p-4 border-l-2 border-black text-sm">
            <strong>Important:</strong> Combined returns from multiple different order numbers cannot be accepted or processed into our facility. Each return must have its own unique RMA and tracking ID.
          </p>
        </div>
      )
    },
    {
      id: "costs",
      title: "6. Return & Exchange Costs",
      content: (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse mb-4">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3 font-bold">Request Type</th>
                <th className="py-3 font-bold">Location</th>
                <th className="py-3 font-bold">Cost</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              <tr className="border-b border-gray-100">
                <td className="py-3">Standard Return</td>
                <td className="py-3">Tamil Nadu</td>
                <td className="py-3 font-medium text-black">₹150</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-3">Standard Return</td>
                <td className="py-3">Rest of India</td>
                <td className="py-3 font-medium text-black">₹250</td>
              </tr>
              <tr className="bg-gray-50">
                <td className="py-3 font-bold text-black">Product Exchange</td>
                <td className="py-3 text-black">All India</td>
                <td className="py-3 text-green-600 font-bold">FREE</td>
              </tr>
            </tbody>
          </table>
          <p className="text-[12px] text-gray-500 italic">Return costs are deducted from your final refund amount.</p>
        </div>
      )
    },
    {
      id: "refund-policy",
      title: "7. Refund Policy",
      content: (
        <div className="space-y-6 text-gray-700">
          <div className="bg-gray-50 p-5 border border-gray-100 rounded">
            <h4 className="font-bold text-black mb-3 underline">Refund Eligibility & Reasons</h4>
            <p className="mb-3 text-sm">A refund is possible under the following specific circumstances:</p>
            <ul className="list-disc pl-5 space-y-2 text-sm">
              <li><strong>Incorrect Item:</strong> If a different product arrived than what was originally ordered.</li>
              <li><strong>Damaged Goods:</strong> If the product was received in a damaged state or has manufacturing defects.</li>
              <li><strong>Size Defects:</strong> If there is a significant defect or discrepancy in the size of the item delivered.</li>
            </ul>
          </div>

          <p>Once you have sent your items back to us, you should receive your refund within <strong>14 days</strong> of the items reaching our warehouse.</p>
          <div className="p-4 bg-gray-50 border border-gray-100 rounded text-sm">
            <p className="mb-2"><strong>Note on Hub Status:</strong> If your tracking is marked as 'Returned to HUB', this signifies the item has reached our regional sorting facility but has not yet reached our main fulfillment center for final inspection.</p>
            <p>If you haven’t received your refund within the 14-day window after reaching us, please contact <strong>support@vybn.com</strong>.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mt-4">
            <div className="p-4 border border-gray-100 rounded">
              <h4 className="font-bold text-black mb-1">Pre-paid Orders</h4>
              <p>Refunds are initiated to the original source (Card/UPI/Wallet) within 5-7 business days post-inspection approval.</p>
            </div>
            <div className="p-4 border border-gray-100 rounded">
              <h4 className="font-bold text-black mb-1">COD Orders</h4>
              <p>Refunds for Cash on Delivery orders are processed via NEFT/UPI to your bank account within 14 days of the product return.</p>
            </div>
          </div>
        </div>
      )
    }
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Return and Refund Policy - VYBN India",
    "description": "Details on returns, exchanges, and refund timelines for VYBN India customers.",
    "publisher": { "@type": "Organization", "name": "VYBN" },
    "datePublished": "2026-02-10"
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
              <h1 className="text-3xl md:text-5xl font-extrabold text-black tracking-tight">Return & Refund Policy</h1>
            </header>
            
            <div className="space-y-16 font-poppins">
              {sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-24">
                  <h2 className="text-2xl font-bold mb-6 text-black pl-4">
                    {section.title}
                  </h2>
                  <div className="pl-5">
                    {section.content}
                  </div>
                </section>
              ))}
            </div>
          </article>
        </main>
      </div>
    </div>
  );
};

export default ReturnsPolicyPage;
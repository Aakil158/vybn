import React from 'react';
import SectionSidebar from '@/components/legal/SectionSidebar';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | VYBN India - Data Protection & User Rights',
  description:
    'Learn how VYBN India collects, uses, and protects your personal data. Read our comprehensive Privacy Policy to understand your rights and our commitment to data security.',
  keywords: [
    'privacy policy',
    'data protection',
    'VYBN privacy',
    'data security',
    'user rights',
  ],
  alternates: {
    canonical: 'https://vybn.in/legal/privacy-policy',
  },
};

const PrivacyPolicyPage = () => {
  // Navigation array for the Sidebar Table of Contents
  const sections = [
    { id: "1", title: "1. Introduction" },
    { id: "2", title: "2. How to contact us" },
    { id: "3", title: "3. What data do we collect?" },
    { id: "4", title: "4. When do we collect your data?" },
    { id: "5", title: "5. How and why we use your personal data" },
    { id: "6", title: "6. Change of purpose" },
    { id: "7", title: "7. If you fail to provide personal data" },
    { id: "8", title: "8. Data security" },
    { id: "9", title: "9. How long will we keep your data?" },
    { id: "10", title: "10. Who do we share your data with?" },
    { id: "11", title: "11. International transfers" },
    { id: "12", title: "12. What are your rights over your data?" },
    { id: "13", title: "13. Marketing preferences" },
    { id: "14", title: "14. Cookies" },
    { id: "15", title: "15. Third-party links" },
    { id: "16", title: "16. How to complain" },
    { id: "17", title: "17. Changes to your data" },
  ];

  // Technical SEO: Search engines read this to understand the page content instantly
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Privacy Policy - VYBN India",
    "description": "Information about how VYBN collects and uses personal data.",
    "publisher": { "@type": "Organization", "name": "VYBN" },
    "datePublished": "2026-01-28",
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
              <h1 className="text-3xl md:text-5xl font-extrabold text-black tracking-tight">Privacy Policy</h1>
            </header>

            <div className="space-y-12 font-poppins">
              
              {/* SECTION 1 */}
              <section id="1" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>1. Introduction</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>This Privacy Policy describes the kinds of personal information that VYBN (which operates at https://vybn.zingbizz.com/) may gather about you during your interactions with us and how we handle that information. Any references to 'VYBN,' 'we,' 'us,' or 'our' in this Privacy Policy refer to the website's operator.</p>
                  <p>This Privacy Policy applies if you use our apps, buy any products from VYBN, or visit our websites or social media pages, this privacy statement is applicable. When you visit our websites or social media pages, create an online account with us, join our loyalty program, get in touch with us, sign up for our newsletter, buy any of our products, or download and create an account for our apps, we may gather, use, store, and transfer various types of personal data about you.</p>
                  <p>For the purposes of data protection laws, VYBN is the 'data controller' with regard to your personal information. We are dedicated to safeguarding your personal information because we value your privacy. We'll make sure that this Privacy Policy is followed when storing and using your personal information.</p>
                  <p>Our website and app are not intended for children (anyone under the age of 18), and we do not knowingly collect data relating to children. If we learn we have collected or received personal information from a child under 18, we may delete that information.</p>
                </div>
              </section>

              {/* SECTION 2 */}
              <section id="2" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>2. How to contact us</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>If you have any questions or concerns about this Privacy Policy or our privacy practices, or if you wish to exercise any of your rights over your data, please do not hesitate to contact us by one of the following methods:</p>
                  <p>• By email: support@vybn.com</p>
                  <p>• Website: https://vybn.zingbizz.com/</p>
                </div>
              </section>

              {/* SECTION 3 */}
              <section id="3" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>3. What data do we collect?</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>Any information that can be used to identify a specific person is considered personal data. We handle various types of personal information about you, which we have categorized as follows:</p>
                  <p>• Identity data: information that can be used to identify you, such as your name, title, username, gender, and date of birth.</p>
                  <p>• Contact information: your phone number, email address, billing address, and delivery address.</p>
                  <p>• Purchase data: details about the products you have bought from us, such as how often you have bought them, what discount codes you have used, how much you have spent, and any activity related to your loyalty program.</p>
                  <p>• Security information: We store your login password in an encrypted file for your protection.</p>
                  <p>• Customer service data: details about how you communicated with our customer support representatives via social media, online chat, phone, or email.</p>
                  <p>• Financial data: information about your bank account and credit card information that we gather when you buy a product from us.</p>
                  <p>• Review data: information you give us when you give us feedback or a review of our goods or services.</p>
                  <p>• Marketing data – When you sign up to receive our newsletter or other marketing communications, we collect marketing data.</p>
                  <p>• Technical data – electronic info automatically recorded, such as IP addresses, access data, type of browser used, and location.</p>
                  <p>• Usage data - this is information relating to our sites or our app, and the way that you use it, including the items viewed or contained in the shopping basket.</p>
                  <p>• Social Media data – data that you provide to us directly or that we have access to when you are connected with us.</p>
                </div>
              </section>

              {/* SECTION 4 */}
              <section id="4" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>4. When do we collect your data?</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>We collect your data in the following situations:</p>
                  <p>• Direct Interactions: Here, we directly collect personal data from you when you interact with us through our website, emails, online chats, social media, and more</p>
                  <p>•Automated technologies or interactions: In interacting with our website or application, our systems will automatically collect Technical and Usage data through the use of cookies, tracking pixels, and server logs.</p>
                  <p>• Other third parties: We might obtain your personal data from other third parties, which might include Personal Data provided by various ecommerce platforms (Shopify) and advertising networks.</p>
                </div>
              </section>

              {/* SECTION 5 */}
              <section id="5" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>5. How and why we use your personal data</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>We are only allowed to collect and store your information for those situations when the law permits. We set out below what our justification is:</p>
                  <p>• Performance of a contract: This is necessary for us to process and complete the order you have made, including payment.</p>
                  <p>• Consent: If you have opted in to receive marketing communications by email and/or SMS.</p>
                  <p>• Legal or regulatory obligation: To comply with anti-money laundering legislation or consumer contracts legislation</p>
                  <p>• Legitimate interests: These interests are necessary to our business in maintaining our relationship with you, promoting our products, and providing our services.</p>
                </div>
              </section>

              {/* SECTION 6 */}
              <section id="6" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>6. Change of purpose</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>We will only use your personal information for the purposes that we collected it for, unless we reasonably believe that we need to use your personal information for another reason that is compatible with the original purpose. If we wish to use your personal information for a new purpose that is unrelated, we will notify you about this.</p>
                </div>
              </section>

              {/* SECTION 7 */}
              <section id="7" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>7. If you fail to provide personal data</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>In cases where there is a statutory necessity for collecting certain data about you and, in turn, you fail to provide us with that data, we may not be able to perform a contract (e.g., to deliver certain services or goods).</p>
                </div>
              </section>

              {/* SECTION 8 */}
              <section id="8" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>8. Data security</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>We have appropriate security measures in place to ensure that your personal data is not lost, used, or accessed without authorization. Moreover, all personnel at VYBN who have access to your personal data will do so at our instruction only and they are under a duty of confidentiality.</p>
                </div>
              </section>

              {/* SECTION 9 */}
              <section id="9" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>9. How long will we keep your data?</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>We will not retain your personal data longer than reasonably necessary to fulfill the purposes for which it was collected, including any legal, accounting, or reporting requirements.</p>
                </div>
              </section>

              {/* SECTION 10 */}
              <section id="10" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>10. Who do we share your data with?</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>We might share your personal data with the following third parties:</p>
                  <p>• Third-party e-commerce providers (Shopify).</p>
                  <p>• Operational companies such as delivery couriers and warehouse providers.</p>
                  <p>• Third-party payment vendors (Stripe, Pay Pal, Apple Pay, etc.)</p>
                  <p>• Marketing and Advertising Providers like Klaviyo, Google Ads, and Meta.</p>
                  <p>• Professional advisers including lawyers, bankers, and insurers.</p>
                  <p>• Law enforcement or regulatory agencies when required by law.</p>
                </div>
              </section>

              {/* SECTION 11 */}
              <section id="11" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>11. International transfers</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>If we need to transfer your data outside of your home jurisdiction, we ensure it receives essentially equivalent protection by ensuring at least one legal safeguard is implemented, such as adequacy regulations or standard contractual clauses.</p>
                </div>
              </section>

              {/* SECTION 12 */}
              <section id="12" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>12. What are your rights over your data?</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>You have the following rights in respect of your personal data:</p>
                  <p>• The right to request access to your personal data.</p>
                  <p>• The right to ask us to rectify inaccurate data.</p>
                  <p>• The right to request the erasure of personal data.</p>
                  <p>• The right to object to or restrict processing.</p>
                  <p>• The right to withdraw consent at any time.</p>
                </div>
              </section>

              {/* SECTION 13 */}
              <section id="13" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>13. Marketing preferences</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>You can stop direct marketing communications from us at any time by:</p>
                  <p>• Clicking the ‘unsubscribe’ link in any email.</p>
                  <p>• Texting ‘STOP’ in response to any SMS message.</p>
                  <p>• Contacting us directly via email.</p>
                </div>
              </section>

              {/* SECTION 14 */}
              <section id="14" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>14. Cookies</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>Our website uses cookies to distinguish you from other users and improve your experience. You can set your browser to refuse all or some browser cookies, but note that some parts of our website may then become inaccessible.</p>
                </div>
              </section>

              {/* SECTION 15 */}
              <section id="15" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>15. Third-party links</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>Our website may contain links to third-party websites. Clicking on those links may allow third parties to collect or share data about you. We do not control these third-party websites and are not responsible for their privacy statements.</p>
                </div>
              </section>

              {/* SECTION 16 */}
              <section id="16" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>16. How to complain</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>If you are unhappy with how we have used your personal data, please contact us first so we can resolve your concerns. You also have the right to lodge a complaint with your local data protection authority.</p>
                </div>
              </section>

              {/* SECTION 17 */}
              <section id="17" className="scroll-mt-32">
                <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>17. Changes to your data</h2>
                <div className="space-y-4 text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>It is important that the personal data we hold about you is accurate and current. Please keep us informed if your personal data changes during your relationship with us.</p>
                </div>
              </section>

            </div>
          </article>

          <footer className="mt-16 pt-8 border-t border-gray-200 italic text-gray-500 text-xs">
            This Privacy Policy was last updated on February 10, 2026.
          </footer>
        </main>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
import React from 'react';
import SectionSidebar from '@/components/legal/SectionSidebar';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cookie Policy | VYBN India - Privacy & Data Protection',
  description:
    'Learn how VYBN India uses cookies and similar technologies to improve your experience, analyze traffic, and personalize content.',
  keywords: [
    'VYBN cookie policy',
    'cookies',
    'privacy',
    'data protection',
    'website cookies',
  ],
  alternates: {
    canonical: 'https://vybn.in/legal/cookie-policy',
  },
};

const CookiePolicyPage = () => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Cookie Policy - VYBN India",
    "description": "Details on how VYBN uses cookies and manages your privacy.",
    "publisher": { "@type": "Organization", "name": "VYBN" },
    "datePublished": "2026-01-28",
  };
  const sections = [
    {
      id: "intro",
      title: "Introduction",
      content: (
        <p style={{ fontSize: '16px', lineHeight: '24px' }}>
          This Cookies Policy forms part of our Privacy Policy. Capitalised terms not otherwise defined in this Cookies Policy have the meaning ascribed to them in the Privacy Policy. In this Cookies Policy, references to "VYBN", "we", "us" or "our" are to the operator of this website: https://vybn.in/ and references to "you" or "your" are to you as a user of our websites or apps.
        </p>
      )
    },
    {
      id: "use-of-cookies",
      title: "Our use of cookies",
      content: (
        <p style={{ fontSize: '16px', lineHeight: '24px' }}>
          A cookie is a small text file that we save on your browser or on the hard drive of your computer (or other device). You can find more details about cookies at allaboutcookies.org or cookiecentral.com. We would advise that we are not responsible for the content of these sites.
        </p>
      )
    },
    {
      id: "what-are-cookies",
      title: "What are cookies?",
      content: (
        <>
          <p className="mb-4" style={{ fontSize: '16px', lineHeight: '24px' }}>
            We use cookies for the reasons specified below. The functionality that cookies deliver to us is also delivered by the following technological tools: beacons, pixels, and logs. In the Policy, the term "cookies" is also a reference to these technological tools.
          </p>
          <p style={{ fontSize: '16px', lineHeight: '24px' }}>
            We use cookies for the reasons set out below. Some of the functions that cookies perform can also be achieved using other similar technologies (such as beacons, tracking pixels, and logs). References to "cookies" in this Policy include references to these other technologies.
          </p>
        </>
      )
    },
    {
      id: "types-of-cookies",
      title: "The types of cookies we use",
      content: (
        <ul className="space-y-6">
          <li style={{ fontSize: '16px', lineHeight: '24px' }}>
            <span className="font-bold border-b border-black">Strictly Necessary Cookies.</span> These cookies are essential for us to operate our websites or apps. This type of cookie includes, for instance, a cookie that enables you to log in to restricted areas of our website, add items to a shopping cart, or use e-billing services.
          </li>
          <li style={{ fontSize: '16px', lineHeight: '24px' }}>
            <span className="font-bold border-b border-black">Analytical or performance cookies.</span> These allow us to recognize and count the number of visitors and to see how they navigate our websites or our apps when they use them. This helps us to improve the way our websites and our apps work, for example, by ensuring that users can easily find what they are looking for.
          </li>
          <li style={{ fontSize: '16px', lineHeight: '24px' }}>
            <span className="font-bold border-b border-black">Functionality cookies.</span> These cookies allow us to recognize you when you return to our website or apps over time. This allows us to personalize the content to suit you as well as recollect your preferences, such as the language or region of operation.
          </li>
        </ul>
      )
    },
    {
      id: "changing-preferences",
      title: "Changing your cookie preferences",
      content: (
        <p style={{ fontSize: '16px', lineHeight: '24px' }}>
          You have the ability to accept or decline cookies. Most web browsers automatically accept cookies, but you can usually set your browser or another software to decline cookies if you wish. Further information can be found at www.allaboutcookies.org. If you disable all cookies, you may not be able to access all or parts of our site, or experience difficulties in accessing our site/app.
        </p>
      )
    },
    {
      id: "privacy-link",
      title: "More about your privacy",
      content: (
        <p style={{ fontSize: '16px', lineHeight: '24px' }}>
          If the type of any of the cookies we use is personal data, we will only use those cookies collecting your personal data if we have a legal basis to do so. Information on the personal data being collected about you, the reasons why we use the personal data we do, and the extent that it is personal data, can be found in our Privacy Policy.
        </p>
      )
    },
    {
      id: "third-party",
      title: "Third-party websites",
      content: (
        <p style={{ fontSize: '16px', lineHeight: '24px' }}>
          Our website, our application, and our social media pages include links to other websites. It is worth noting that the use of any data that you submit via those linked websites will be subject to their own privacy policy and cookies policy. We encourage you to read their policies because we are not liable for their activities.
        </p>
      )
    },
    {
      id: "contact",
      title: "Contact",
      content: (
        <>
          <p className="mb-4" style={{ fontSize: '16px', lineHeight: '24px' }}>If you have any concerns or require any further information, please do not hesitate to contact us at:</p>
          <ul className="space-y-2">
            <li style={{ fontSize: '16px', lineHeight: '24px' }}>By email: <span className="text-blue-600 underline">support@vybn.com</span></li>
            <li style={{ fontSize: '16px', lineHeight: '24px' }}>Website: <a href="https://vybn.in/support/contact-us/" className="text-blue-600 underline">https://vybn.in/support/contact-us/</a></li>
          </ul>
        </>
      )
    }
  ];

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
              <h1 className="text-3xl md:text-5xl font-extrabold text-black tracking-tight">Cookie Policy</h1>
            </header>

            <div className="space-y-12 font-poppins">
              {sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-24">
                  {section.id !== "intro" && (
                    <h2 className="text-2xl font-bold mb-4 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>
                      {section.title}
                    </h2>
                  )}
                  {section.content}
                </section>
              ))}

              <div className="pt-8 italic text-gray-500 border-t">
                This Cookies Policy was last updated on February 10, 2026.
              </div>
            </div>
          </article>
        </main>
      </div>
    </div>
  );
};

export default CookiePolicyPage;
'use client';

import React, { useState } from 'react';
import { sendContactEmail } from '@/actions/contact';

const ContactUsPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  /* eslint-disable @typescript-eslint/no-unused-vars */
  const [isPending, startTransition] = React.useTransition();
  /* eslint-enable @typescript-eslint/no-unused-vars */

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    startTransition(async () => {
      try {
        const result = await sendContactEmail(formData);
        if (result.success) {
          alert('Thank you! Your message has been sent successfully.');
          setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
        } else {
          alert(result.error || 'Something went wrong.');
        }
      } catch (error) {
        alert('An unexpected error occurred. Please try again.');
      }
    });
  };

  return (
    <div className="bg-white min-h-screen text-[#333] font-poppins antialiased container">
      <div className="w-full px-6 pb-20 pt-10 ">
        <header className="border-b border-gray-100 pb-8 mb-10">
          <h1 className="text-3xl md:text-5xl font-extrabold text-black tracking-tight">Contact Us</h1>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div>
            <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>
              Send us a Message
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block font-medium text-gray-700 mb-2" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                  required
                />
              </div>
              <div>
                <label htmlFor="email" className="block font-medium text-gray-700 mb-2" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                  required
                />
              </div>
              <div>
                <label htmlFor="phone" className="block font-medium text-gray-700 mb-2" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  Number
                </label>
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                  required
                />
              </div>
              <div>
                <label htmlFor="subject" className="block font-medium text-gray-700 mb-2" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                  required
                />
              </div>
              <div>
                <label htmlFor="message" className="block font-medium text-gray-700 mb-2" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={5}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black resize-none"
                  required
                ></textarea>
              </div>
              <button
                type="submit"
                disabled={isPending}
                className="w-full bg-black text-white font-medium py-3 rounded-lg hover:bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Contact Information */}
          <div>
            <h2 className="text-2xl font-bold mb-5 text-black" style={{ fontSize: '24px', lineHeight: '48px' }}>
              Get in Touch
            </h2>
            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-bold text-black mb-2">Email</h3>
                <p className="text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <a href="mailto:support@vybn.com" className="text-blue-600 hover:text-blue-800">
                    support@vybn.com
                  </a>
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-black mb-2">Website</h3>
                <p className="text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <a href="https://vybn.in/" className="text-blue-600 hover:text-blue-800">
                    https://vybn.in/
                  </a>
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-black mb-2">Phone</h3>
                <p className="text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  +1 (555) 123-4567
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold text-black mb-2">Business Hours</h3>
                <div className="text-gray-700" style={{ fontSize: '16px', lineHeight: '24px' }}>
                  <p>Monday - Friday: 9:00 AM - 6:00 PM</p>
                  <p>Saturday: 10:00 AM - 4:00 PM</p>
                  <p>Sunday: Closed</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUsPage;

'use server';

import nodemailer from 'nodemailer';
import { createAdminClient } from '@/utils/supabase/admin';

interface ContactFormData {
    name: string;
    email: string;
    phone?: string | null;
    subject?: string | null;
    message: string;
}

export async function sendContactEmail(formData: ContactFormData) {
    const { name, email, phone, subject = null, message } = formData;

    // Validate env
    if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) {
        console.error('Missing server configuration');
        return {
            success: false,
            error: 'Server configuration error. Please try again later.',
        };
    }

    // Gmail SMTP transporter
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.SMTP_EMAIL,
            pass: process.env.SMTP_PASSWORD,
        },
    });

    try {
        /* -----------------------------
           1️⃣ Save message to Supabase
        ------------------------------ */
        const supabase = await createAdminClient();

        const { error: dbError } = await supabase
            .from('contact_submissions')
            .insert({
                name,
                email,
                phone,
                subject,
                message,
                status: 'new', // explicit for clarity
            });

        if (dbError) {
            console.error('Supabase insert error:', dbError);
            // Do NOT block email if DB fails
        }

        /* -----------------------------
           2️⃣ Send email
        ------------------------------ */
        await transporter.sendMail({
            from: `"${name}" <${process.env.SMTP_EMAIL}>`,
            to: process.env.SMTP_EMAIL,
            replyTo: email,
            subject: subject
                ? `New Contact Form Submission: ${subject}`
                : 'New Contact Form Submission',
            text: `
Name: ${name}
Email: ${email}
Phone: ${phone ?? 'N/A'}
Subject: ${subject ?? 'N/A'}

Message:
${message}
      `,
            html: `
        <h3>New Message from Contact Form</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone ?? 'N/A'}</p>
        <p><strong>Subject:</strong> ${subject ?? 'N/A'}</p>
        <p><strong>Message:</strong></p>
        <blockquote style="border-left: 2px solid #ccc; padding-left: 10px; color: #555;">
          ${message.replace(/\n/g, '<br />')}
        </blockquote>
      `,
        });

        return { success: true };
    } catch (error) {
        console.error('Contact form error:', error);
        return {
            success: false,
            error: 'Failed to send message. Please try again.',
        };
    }
}

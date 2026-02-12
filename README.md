# VYBN - Premium Streetwear E-Commerce

VYBN is a modern, high-performance e-commerce application built for a premium streetwear brand. It features a sleek, dark/light-mode UI, real-time inventory, secure authentication, and a comprehensive admin dashboard.

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, Shadcn/UI, Framer Motion
- **Backend/Database**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **State Management**: Zustand
- **Payments**: Razorpay Integration
- **Testing**: Jest, React Testing Library, Playwright

## 🛠️ Setup & Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/vybn.git
    cd vybn
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Environment Variables**
    Create a `.env.local` file in the root directory:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
    NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
    NEXT_PUBLIC_GA_ID=your_google_analytics_id
    ```

4.  **Run Development Server**
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000)

## 📦 Features

- **Storefront**: Dynamic Product Listing, filtering, search, and detailed product pages.
- **Cart & Checkout**: Persistent cart, guest/user checkout, address management, coupon system.
- **Authentication**: Email/Password options via Supabase Auth.
- **Admin Dashboard**:
    - **Analytics**: Sales reports, revenue charts, top products.
    - **CMS**: Manage Banners and Blog posts.
    - **Coupons**: Create and manage discount codes.
- **User Account**: Order history, profile management, saved addresses.

## 🧪 Testing

- **Linting**: `npm run lint`
- **Unit Tests**: `npm test` (Jest)
- **E2E Tests**: `npx playwright test`

## 📄 License

MIT

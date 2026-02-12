
## Project Overview
Build a production-ready, mobile-first e-commerce application for a clothing store with omnichannel capabilities (online + POS), using Next.js 14+ with App Router, Supabase backend, and Indian payment/shipping integrations.

---

## Tech Stack Requirements

### Frontend
- **Framework**: Next.js 14+ (App Router, Server Components, Server Actions)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS with mobile-first approach
- **UI Components**: shadcn/ui + Radix UI primitives
- **State Management**: Zustand for client state, React Context where needed
- **Form Handling**: React Hook Form with Zod validation
- **Image Optimization**: Next.js Image component with lazy loading
- **Charts/Analytics**: Recharts or Chart.js
- **PDF Generation**: React-PDF or jsPDF for invoices

### Backend & Database
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth with email/phone OTP
- **Storage**: Supabase Storage for images/videos/invoices
- **API**: Next.js API Routes + Supabase Edge Functions
- **Real-time**: Supabase Realtime for order tracking & POS sync
- **Caching**: Redis (Upstash) for session management & rate limiting

### Integrations
- **Payment Gateway**: Razorpay (UPI, Cards, Wallets, EMI, POS terminals)
- **Shipping**: BlueDart API integration
- **Messaging**: WhatsApp Business API (Twilio/Meta/Gupshup) for notifications
- **Email**: Resend or SendGrid for transactional emails
- **SMS**: Backup SMS service (MSG91) for critical notifications

### POS Hardware Compatibility
- **Receipt Printer**: ESC/POS compatible thermal printers
- **Barcode Scanner**: USB/Bluetooth scanners
- **Cash Drawer**: RJ11/USB cash drawer integration
- **Card Reader**: Razorpay POS terminal integration

---

## Core Features & Pages

### 1. Customer-Facing Pages (Online Store)

#### A. Product Pages
- **Home Page**: 
  - Hero section with promotional banners
  - Featured products carousel
  - Categories grid
  - Offers/deals section
  - New arrivals
  - Best sellers
  
- **Product Listing Page (PLP)**: 
  - Filters: price range, size, color, category, brand, discount
  - Sort: price (low-high, high-low), newest, popularity, rating
  - Grid/List view toggle
  - Pagination/infinite scroll
  - Quick view modal
  - Active filter chips
  - Results count
  
- **Product Detail Page (PDP)**:
  - Image/video gallery with zoom & 360° view (swipeable on mobile)
  - Product variants selector (size, color) with real-time stock check
  - Variant-specific media gallery
  - Size guide modal with measurement chart
  - Stock availability indicator
  - Add to cart / Buy now CTAs
  - Product details accordion (description, materials, care instructions)
  - Related products & frequently bought together
  - Customer reviews & ratings with filters
  - Breadcrumb navigation
  - Social share buttons
  - Wishlist toggle
  
#### B. Shopping Flow
- **Cart Page**: 
  - Product list with thumbnails
  - Quantity adjustment (+/- buttons)
  - Size/variant change without removing
  - Remove item
  - Move to wishlist option
  - Apply coupon code with validation
  - Saved for later section
  - Price breakdown (subtotal, discount, shipping, GST, total)
  - Checkout CTA
  - Continue shopping link
  - Empty cart state
  
- **Checkout Page**:
  - Multi-step or single-page checkout
  - Guest checkout option with phone/email
  - Login/Signup option for registered users
  - Delivery address section:
    - Saved addresses selection (radio buttons)
    - Add new address form
    - Pincode-based city/state autofill
    - Address type (Home/Office)
    - Set as default option
  - Shipping method selection (Standard/Express with delivery dates)
  - Payment method selection:
    - Razorpay (Cards, UPI, Wallets, Net Banking, EMI)
    - Cash on Delivery (if enabled)
    - Wallet/Credits
  - Apply coupon/referral code
  - Gift message option
  - Order summary sidebar (sticky on desktop)
  - Terms & conditions checkbox
  - Place order button
  
- **Order Confirmation Page**: 
  - Order success message
  - Order ID & details
  - Estimated delivery date
  - Tracking information
  - Invoice download link
  - Continue shopping CTA
  - Share order via WhatsApp

#### C. User Account Pages
- **Login/Signup**: 
  - Email/Phone with OTP verification
  - Social login (Google, Facebook)
  - Remember me option
  - Forgot password flow
  
- **My Account Dashboard**: 
  - Welcome message
  - Quick stats (orders, wishlist count, wallet balance)
  - Recent orders preview
  - Quick actions (track order, manage addresses)
  
- **Orders Page**: 
  - Order history with filters (status, date range)
  - Order cards with:
    - Order ID, date, total
    - Product thumbnails
    - Status badge
    - Action buttons (track, cancel, return, buy again)
  - Search orders
  - Export orders (CSV/PDF)
  
- **Order Details Page**:
  - Product details with images
  - Pricing breakdown
  - Shipping address
  - Payment method & status
  - Order timeline/stepper
  - Real-time tracking with BlueDart integration
  - Download invoice (PDF)
  - WhatsApp tracking link
  - Cancel order (if not shipped)
  - Return/Exchange request (within return window)
  - Write review (after delivery)
  
- **Order Tracking Page**: 
  - Live tracking map with BlueDart integration
  - Status updates timeline
  - Estimated delivery time
  - Delivery partner details
  - Contact support option
  
- **Addresses Page**: 
  - List of saved addresses
  - Add/edit/delete addresses
  - Set default address
  - Address validation
  
- **Profile Page**: 
  - Edit personal information (name, email, phone)
  - Change password
  - Profile picture upload
  - Delete account option
  
- **Wishlist Page**: 
  - Saved products grid
  - Move to cart button
  - Remove from wishlist
  - Share wishlist
  - Stock availability indicator
  
- **Wallet/Credits**: 
  - Current balance display
  - Transaction history
  - Referral earnings tracker
  - Refund credits
  - Add money option

#### D. Engagement Pages
- **Coupons Page**: 
  - Available coupons grid/list
  - Coupon card with:
    - Code & discount details
    - Validity period
    - Minimum order value
    - Copy code button
    - Apply directly option
  - Filter by category/discount type
  - Expired coupons (greyed out)
  
- **Referral Page**: 
  - Unique referral code/link display
  - How it works section
  - Referral earnings tracker
  - Referral history (successful referrals)
  - Share buttons (WhatsApp, Facebook, Twitter, Copy link)
  - Terms & conditions
  
- **Reviews Page**: 
  - My reviews list
  - Write new review
  - Edit/delete existing reviews
  - Upload images with review
  - Rating breakdown
  
- **Blog/Content Pages**: 
  - Blog listing with categories
  - Blog detail page
  - Fashion tips, styling guides
  - Search functionality

#### E. Policy & Info Pages
- **About Us**: Company story, mission, values
- **Contact Us**: 
  - Contact form (name, email, phone, message)
  - Email & phone display
  - WhatsApp business link
  - Store locations (if physical stores)
  - Working hours
  
- **Shipping & Delivery Policy**: Delivery timelines, charges, areas covered
- **Return & Exchange Policy**: Return window, conditions, process
- **Refund Policy**: Refund timelines, methods
- **Privacy Policy**: Data collection, usage, protection
- **Terms & Conditions**: User agreement, limitations
- **FAQ**: Accordion-style Q&A organized by category
- **Size Guide**: Size charts for different categories
- **Track Order**: Public tracking (without login) via Order ID + Phone

---

### 2. Admin Dashboard

#### A. Dashboard Home
- **Key Metrics (Today/Week/Month/Custom)**:
  - Total revenue
  - Orders count (online + POS)
  - New customers
  - Average order value
  - Top-selling products
  - Low stock alerts
  - Pending orders count
  
- **Charts**:
  - Revenue trend (line chart)
  - Sales by channel (online vs POS)
  - Sales by category (pie chart)
  - Orders by status (bar chart)
  
- **Recent Activity**:
  - Latest orders
  - Low stock products
  - Pending returns/refunds
  - Customer reviews

#### B. Product Management
- **Products List**: 
  - Data table with search, filters, bulk actions
  - Columns: Image, Name, SKU, Category, Price, Stock, Status, Actions
  - Bulk operations: Delete, Enable/Disable, Export
  - Import products (CSV/Excel)
  
- **Add/Edit Product**:
  - Basic info:
    - Product name
    - Short description
    - Long description (rich text editor)
    - SKU (auto-generated option)
    - Brand
    - Category & subcategory
    - Tags
  - Pricing:
    - MRP (Maximum Retail Price)
    - Selling price
    - Discount percentage (auto-calculated)
    - Cost price (for profit tracking)
    - Tax/GST rate
  - Inventory:
    - Track inventory toggle
    - Stock quantity (if simple product)
    - Stock status (In Stock/Out of Stock/Pre-order)
    - Low stock threshold
    - Allow backorders
  - Images/Videos:
    - Upload multiple images
    - Set featured image
    - Upload product videos
    - Image alt text for SEO
  - Variants:
    - Enable variants toggle
    - Add variant attributes (size, color, material)
    - Generate all combinations
    - Variant-specific fields:
      - SKU
      - Price adjustment
      - Stock quantity
      - Images/videos
      - Enable/disable
  - SEO:
    - Meta title
    - Meta description
    - URL slug
    - Focus keyword
  - Shipping:
    - Weight
    - Dimensions (L x W x H)
    - Shipping class
  - Advanced:
    - Related products
    - Cross-sell products
    - Up-sell products
    - Product tags
  
- **Variants Management**:
  - Create variant attributes (global)
  - Bulk variant creation
  - Variant-specific pricing/stock/media
  - Import variants (CSV)
  - Stock adjustment log
  
- **Categories**:
  - Hierarchical category tree
  - Add/edit/delete categories
  - Category image
  - Category description
  - SEO fields
  - Display order
  
- **Brands**:
  - Add/edit/delete brands
  - Brand logo
  - Brand description
  
- **Media Library**: 
  - Upload images/videos
  - Organize in folders
  - Search & filter
  - Bulk delete
  - Image editing (crop, resize)
  - Storage usage stats

#### C. Order Management
- **Orders Dashboard**: 
  - Stats cards (pending, processing, shipped, delivered, cancelled, returned)
  - Orders by channel (online vs POS)
  - Orders by payment method
  
- **Orders List**: 
  - Data table with filters:
    - Order status
    - Payment status
    - Date range
    - Channel (online/POS)
    - Branch (for POS)
    - Payment method
  - Search by Order ID, Customer name, Phone
  - Columns: Order ID, Date, Customer, Channel, Items, Total, Payment Status, Order Status, Actions
  - Bulk actions: Export, Print invoices, Update status
  
- **Order Details**:
  - Order information:
    - Order ID, Date, Channel
    - Customer details (name, email, phone)
    - Billing & shipping address
  - Order items:
    - Product details with image
    - SKU, variant
    - Quantity, price
  - Payment information:
    - Payment method
    - Payment status
    - Transaction ID
    - Razorpay details
  - Shipping information:
    - Shipping method
    - Tracking number
    - BlueDart AWB number
    - Estimated delivery
  - Order timeline/activity log
  - Actions:
    - Update order status
    - Update payment status
    - Generate BlueDart shipping label
    - Print invoice
    - Send invoice via email/WhatsApp
    - Process refund
    - Add internal notes
    - Cancel order
    - Mark as delivered
  - Customer order history
  
- **POS Orders**:
  - Same as online orders
  - Additional info:
    - Branch name
    - Counter number
    - Seller/Cashier name
    - Cash received/change given (for cash payments)

#### D. Customer Management
- **Customers List**: 
  - Data table with search & filters
  - Columns: Name, Email, Phone, Orders Count, Total Spent, Registration Date, Status
  - Filter by: Customer type (retail/wholesale), Order count, Total spent range, Registration date
  - Search by name, email, phone
  
- **Customer Details**:
  - Profile information
  - Order history with stats
  - Saved addresses
  - Wishlist
  - Reviews
  - Wallet balance & transactions
  - Referrals made
  - Account status (active/banned)
  - Internal notes
  - Send message (email/WhatsApp)
  
- **Customer Groups**:
  - Create customer segments
  - Assign special pricing
  - Targeted marketing
  
- **Banned/Blocked Users**: 
  - Fraud prevention
  - Block by email/phone/IP
  - Unblock option

#### E. Marketing & Promotions
- **Coupons Management**:
  - Coupons list with search & filters
  - Add/Edit Coupon:
    - Coupon code (auto-generate option)
    - Description
    - Discount type:
      - Percentage discount
      - Flat discount
      - Free shipping
      - Buy X Get Y
    - Discount value
    - Maximum discount (for percentage)
    - Minimum order value
    - Usage restrictions:
      - Usage limit per coupon
      - Usage limit per customer
      - First order only
      - Specific customers/groups
    - Product/Category restrictions:
      - Applicable to all products
      - Specific products
      - Specific categories
      - Exclude sale items
    - Validity:
      - Start date & time
      - End date & time
    - Status (active/inactive)
  - Coupon analytics:
    - Usage count
    - Revenue generated
    - Discount given
  
- **Referral Program Settings**:
  - Enable/disable program
  - Referrer reward:
    - Reward type (flat/percentage)
    - Reward amount
    - Reward as (wallet credit/coupon)
  - Referee reward:
    - Discount type
    - Discount amount
    - Minimum order value for reward
  - Terms & conditions
  - Reward expiry period
  
- **Offers/Promotions**:
  - Flash sales:
    - Set start/end time
    - Select products
    - Discount percentage
    - Countdown timer
  - Bundle deals:
    - Create product bundles
    - Bundle pricing
  - Buy X Get Y offers
  
- **Banners Management**:
  - Homepage banners
  - Category page banners
  - Promotional banners
  - Upload images (desktop & mobile)
  - Link to URL/Product/Category
  - Display order
  - Schedule (start/end date)
  - Active status

#### F. Content Management
- **Blog Posts**: 
  - Posts list
  - Add/Edit Post:
    - Title
    - Content (rich text editor)
    - Featured image
    - Excerpt
    - Category
    - Tags
    - Author
    - SEO fields
    - Publish status (draft/published)
    - Publish date
  - Categories & tags management
  
- **Pages**: 
  - Edit policy pages:
    - About Us
    - Shipping Policy
    - Return Policy
    - Refund Policy
    - Privacy Policy
    - Terms & Conditions
  - Page builder (sections/blocks)
  - SEO fields
  
- **Navigation Menu**: 
  - Manage header menu
  - Manage footer menu
  - Drag & drop menu builder
  - Mega menu support
  
- **Homepage Sections**: 
  - Customize featured products
  - Hero slider
  - Category grid
  - Promotional sections
  - Testimonials
  - Drag & drop section reordering

#### G. POS (Point of Sale) Management

- **POS Branches**:
  - Branches list
  - Add/Edit Branch:
    - Branch name
    - Branch code
    - Address (full address with pincode)
    - Contact person name
    - Phone number
    - Email
    - Working hours
    - Number of counters
    - Status (active/inactive)
    - GST number (if different)
  - Branch-wise reports
  
- **Counters Management**:
  - Counters list by branch
  - Add/Edit Counter:
    - Counter number
    - Branch assignment
    - Counter name/label
    - Assigned devices (POS terminal ID)
    - Printer assigned
    - Cash drawer assigned
    - Status (active/inactive)
  - Counter activity log
  
- **Sellers/Cashiers Management**:
  - Sellers list
  - Add/Edit Seller:
    - Full name
    - Employee ID
    - Email
    - Phone
    - Assigned branch
    - Assigned counter (can be multiple)
    - Role (Cashier/Store Manager)
    - Login credentials
    - Commission settings (if applicable)
    - Status (active/inactive)
  - Seller performance reports:
    - Sales by seller
    - Orders processed
    - Average order value
    - Customer ratings
  
- **POS Inventory**:
  - Branch-wise stock levels
  - Stock transfer between branches
  - Stock adjustment
  - Low stock alerts by branch
  - Branch-wise inventory reports

#### H. Reports & Analytics
- **Sales Reports**:
  - Daily/Weekly/Monthly/Custom range
  - Sales by channel (online vs POS vs total)
  - Sales by branch (for POS)
  - Sales by category
  - Sales by payment method
  - Sales by seller/cashier
  - Hourly sales trend
  - Export to CSV/PDF/Excel
  
- **Product Performance**:
  - Best sellers (by quantity & revenue)
  - Slow movers
  - Out of stock products
  - Low stock alerts
  - Product views & conversion rate
  - Variant-wise sales
  
- **Customer Analytics**:
  - New vs returning customers
  - Customer lifetime value
  - Average order value
  - Customer acquisition by channel
  - Customer retention rate
  - Customer segmentation
  
- **Coupon Usage Report**:
  - Most used coupons
  - Revenue impact
  - Discount given
  - Redemption rate
  
- **Inventory Report**:
  - Current stock levels
  - Stock value
  - Low stock alerts
  - Stock movement (in/out)
  - Dead stock
  - Branch-wise inventory
  
- **Financial Reports**:
  - Revenue vs expenses
  - Profit margins
  - Tax collected (GST)
  - Payment gateway charges
  - Refunds & returns
  
- **Referral Reports**:
  - Total referrals
  - Successful conversions
  - Revenue from referrals
  - Top referrers

#### I. Settings & Configuration
- **General Settings**: 
  - Store name
  - Store logo
  - Favicon
  - Contact email
  - Contact phone
  - Store address
  - Currency
  - Timezone
  - Date/time format
  - Default language
  
- **Payment Settings**: 
  - Razorpay configuration:
    - API Key ID
    - API Secret Key
    - Test/Live mode toggle
    - Webhook URL
    - Enable payment methods (UPI, Cards, Wallets, etc.)
  - Cash on Delivery:
    - Enable/disable
    - Maximum order value
    - Applicable regions (pincodes)
  - Wallet/Credits settings
  
- **Shipping Settings**: 
  - BlueDart API configuration:
    - API URL
    - License Key
    - Customer Code
    - Test/Live mode
    - Webhook URL
  - Shipping zones & rates:
    - Zone name
    - Regions (states/pincodes)
    - Shipping methods:
      - Standard (days, cost)
      - Express (days, cost)
    - Free shipping threshold
    - Weight-based pricing
  - COD availability by pincode
  
- **Tax Settings**: 
  - Enable/disable GST
  - GST number
  - Tax rates by product category
  - Interstate vs intrastate tax
  - Tax display settings
  - HSN code management
  
- **WhatsApp Settings**:
  - WhatsApp Business API provider (Twilio/Meta/Gupshup)
  - API credentials:
    - Account SID / Access Token
    - Auth Token / App Secret
    - WhatsApp Business Phone Number
    - Webhook URL
  - Message templates:
    - Order confirmation template
    - Order shipped template
    - Order delivered template
    - OTP template
    - Return/refund template
  - Template variables mapping
  - Test message functionality
  - Enable/disable per event:
    - Order confirmation (online & POS)
    - Payment confirmation
    - Shipping updates
    - Delivery confirmation
    - Return/refund updates
    - Promotional messages (opt-in required)
  
- **Email Settings**:
  - Email provider (Resend/SendGrid)
  - API key
  - From email & name
  - Email templates:
    - Order confirmation
    - Shipping notification
    - Delivery confirmation
    - Password reset
    - Account creation
    - Invoice
  - Template customization (header, footer, branding)
  - Enable/disable per event
  
- **SMS Settings** (Backup):
  - SMS provider (MSG91)
  - API key
  - Sender ID
  - Message templates
  - Enable for critical notifications only
  
- **POS Settings**:
  - Enable/disable POS module
  - Default tax settings for POS
  - Receipt printer settings:
    - Printer type (ESC/POS)
    - Connection type (USB/Network/Bluetooth)
    - Paper size
    - Receipt header/footer text
    - Print logo on receipt
  - Barcode scanner settings
  - Cash drawer settings
  - Razorpay POS terminal integration
  - Offline mode settings
  
- **Notification Settings**:
  - Configure triggers for:
    - Order placed (customer & admin)
    - Payment received
    - Order shipped
    - Order delivered
    - Order cancelled
    - Return requested
    - Refund processed
    - Low stock alert (admin)
    - New customer signup (admin)
  - Channel selection (Email/WhatsApp/SMS) per trigger
  
- **Return/Refund Settings**:
  - Return window (7/14/30 days)
  - Returnable categories
  - Return reasons list
  - Auto-approval rules
  - Refund method preference (original source/wallet)
  - Restocking fee (if any)
  
- **Security Settings**:
  - Two-factor authentication
  - Password policy
  - Session timeout
  - IP whitelist for admin
  - Rate limiting
  
- **SEO Settings**:
  - Default meta title/description
  - Social media image
  - Google Analytics ID
  - Google Tag Manager ID
  - Facebook Pixel ID
  - Sitemap generation
  - Robots.txt editor
  
- **Backup & Maintenance**:
  - Database backup schedule
  - Backup history
  - Restore options
  - Maintenance mode toggle

#### J. User & Role Management# E-Commerce Application - Complete Development Specification (Master Prompt)

## Project Overview
Build a production-ready, mobile-first e-commerce application for a clothing store with omnichannel capabilities (online + POS), using Next.js 14+ with App Router, Supabase backend, and Indian payment/shipping integrations.

---

## Tech Stack Requirements

### Frontend
- **Framework**: Next.js 14+ (App Router, Server Components, Server Actions)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS with mobile-first approach
- **UI Components**: shadcn/ui + Radix UI primitives
- **State Management**: Zustand for client state, React Context where needed
- **Form Handling**: React Hook Form with Zod validation
- **Image Optimization**: Next.js Image component with lazy loading
- **Charts/Analytics**: Recharts or Chart.js
- **PDF Generation**: React-PDF or jsPDF for invoices

### Backend & Database
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth with email/phone OTP
- **Storage**: Supabase Storage for images/videos/invoices
- **API**: Next.js API Routes + Supabase Edge Functions
- **Real-time**: Supabase Realtime for order tracking & POS sync
- **Caching**: Redis (Upstash) for session management & rate limiting

### Integrations
- **Payment Gateway**: Razorpay (UPI, Cards, Wallets, EMI, POS terminals)
- **Shipping**: BlueDart API integration
- **Messaging**: WhatsApp Business API (Twilio/Meta/Gupshup) for notifications
- **Email**: Resend or SendGrid for transactional emails
- **SMS**: Backup SMS service (MSG91) for critical notifications

### POS Hardware Compatibility
- **Receipt Printer**: ESC/POS compatible thermal printers
- **Barcode Scanner**: USB/Bluetooth scanners
- **Cash Drawer**: RJ11/USB cash drawer integration
- **Card Reader**: Razorpay POS terminal integration

---

## Core Features & Pages

### 1. Customer-Facing Pages (Online Store)

#### A. Product Pages
- **Home Page**: 
  - Hero section with promotional banners
  - Featured products carousel
  - Categories grid
  - Offers/deals section
  - New arrivals
  - Best sellers
  
- **Product Listing Page (PLP)**: 
  - Filters: price range, size, color, category, brand, discount
  - Sort: price (low-high, high-low), newest, popularity, rating
  - Grid/List view toggle
  - Pagination/infinite scroll
  - Quick view modal
  - Active filter chips
  - Results count
  
- **Product Detail Page (PDP)**:
  - Image/video gallery with zoom & 360° view (swipeable on mobile)
  - Product variants selector (size, color) with real-time stock check
  - Variant-specific media gallery
  - Size guide modal with measurement chart
  - Stock availability indicator
  - Add to cart / Buy now CTAs
  - Product details accordion (description, materials, care instructions)
  - Related products & frequently bought together
  - Customer reviews & ratings with filters
  - Breadcrumb navigation
  - Social share buttons
  - Wishlist toggle
  
#### B. Shopping Flow
- **Cart Page**: 
  - Product list with thumbnails
  - Quantity adjustment (+/- buttons)
  - Size/variant change without removing
  - Remove item
  - Move to wishlist option
  - Apply coupon code with validation
  - Saved for later section
  - Price breakdown (subtotal, discount, shipping, GST, total)
  - Checkout CTA
  - Continue shopping link
  - Empty cart state
  
- **Checkout Page**:
  - Multi-step or single-page checkout
  - Guest checkout option with phone/email
  - Login/Signup option for registered users
  - Delivery address section:
    - Saved addresses selection (radio buttons)
    - Add new address form
    - Pincode-based city/state autofill
    - Address type (Home/Office)
    - Set as default option
  - Shipping method selection (Standard/Express with delivery dates)
  - Payment method selection:
    - Razorpay (Cards, UPI, Wallets, Net Banking, EMI)
    - Cash on Delivery (if enabled)
    - Wallet/Credits
  - Apply coupon/referral code
  - Gift message option
  - Order summary sidebar (sticky on desktop)
  - Terms & conditions checkbox
  - Place order button
  
- **Order Confirmation Page**: 
  - Order success message
  - Order ID & details
  - Estimated delivery date
  - Tracking information
  - Invoice download link
  - Continue shopping CTA
  - Share order via WhatsApp

#### C. User Account Pages
- **Login/Signup**: 
  - Email/Phone with OTP verification
  - Social login (Google, Facebook)
  - Remember me option
  - Forgot password flow
  
- **My Account Dashboard**: 
  - Welcome message
  - Quick stats (orders, wishlist count, wallet balance)
  - Recent orders preview
  - Quick actions (track order, manage addresses)
  
- **Orders Page**: 
  - Order history with filters (status, date range)
  - Order cards with:
    - Order ID, date, total
    - Product thumbnails
    - Status badge
    - Action buttons (track, cancel, return, buy again)
  - Search orders
  - Export orders (CSV/PDF)
  
- **Order Details Page**:
  - Product details with images
  - Pricing breakdown
  - Shipping address
  - Payment method & status
  - Order timeline/stepper
  - Real-time tracking with BlueDart integration
  - Download invoice (PDF)
  - WhatsApp tracking link
  - Cancel order (if not shipped)
  - Return/Exchange request (within return window)
  - Write review (after delivery)
  
- **Order Tracking Page**: 
  - Live tracking map with BlueDart integration
  - Status updates timeline
  - Estimated delivery time
  - Delivery partner details
  - Contact support option
  
- **Addresses Page**: 
  - List of saved addresses
  - Add/edit/delete addresses
  - Set default address
  - Address validation
  
- **Profile Page**: 
  - Edit personal information (name, email, phone)
  - Change password
  - Profile picture upload
  - Delete account option
  
- **Wishlist Page**: 
  - Saved products grid
  - Move to cart button
  - Remove from wishlist
  - Share wishlist
  - Stock availability indicator
  
- **Wallet/Credits**: 
  - Current balance display
  - Transaction history
  - Referral earnings tracker
  - Refund credits
  - Add money option

#### D. Engagement Pages
- **Coupons Page**: 
  - Available coupons grid/list
  - Coupon card with:
    - Code & discount details
    - Validity period
    - Minimum order value
    - Copy code button
    - Apply directly option
  - Filter by category/discount type
  - Expired coupons (greyed out)
  
- **Referral Page**: 
  - Unique referral code/link display
  - How it works section
  - Referral earnings tracker
  - Referral history (successful referrals)
  - Share buttons (WhatsApp, Facebook, Twitter, Copy link)
  - Terms & conditions
  
- **Reviews Page**: 
  - My reviews list
  - Write new review
  - Edit/delete existing reviews
  - Upload images with review
  - Rating breakdown
  
- **Blog/Content Pages**: 
  - Blog listing with categories
  - Blog detail page
  - Fashion tips, styling guides
  - Search functionality

#### E. Policy & Info Pages
- **About Us**: Company story, mission, values
- **Contact Us**: 
  - Contact form (name, email, phone, message)
  - Email & phone display
  - WhatsApp business link
  - Store locations (if physical stores)
  - Working hours
  
- **Shipping & Delivery Policy**: Delivery timelines, charges, areas covered
- **Return & Exchange Policy**: Return window, conditions, process
- **Refund Policy**: Refund timelines, methods
- **Privacy Policy**: Data collection, usage, protection
- **Terms & Conditions**: User agreement, limitations
- **FAQ**: Accordion-style Q&A organized by category
- **Size Guide**: Size charts for different categories
- **Track Order**: Public tracking (without login) via Order ID + Phone

---

### 2. Admin Dashboard

#### A. Dashboard Home
- **Key Metrics (Today/Week/Month/Custom)**:
  - Total revenue
  - Orders count (online + POS)
  - New customers
  - Average order value
  - Top-selling products
  - Low stock alerts
  - Pending orders count
  
- **Charts**:
  - Revenue trend (line chart)
  - Sales by channel (online vs POS)
  - Sales by category (pie chart)
  - Orders by status (bar chart)
  
- **Recent Activity**:
  - Latest orders
  - Low stock products
  - Pending returns/refunds
  - Customer reviews

#### B. Product Management
- **Products List**: 
  - Data table with search, filters, bulk actions
  - Columns: Image, Name, SKU, Category, Price, Stock, Status, Actions
  - Bulk operations: Delete, Enable/Disable, Export
  - Import products (CSV/Excel)
  
- **Add/Edit Product**:
  - Basic info:
    - Product name
    - Short description
    - Long description (rich text editor)
    - SKU (auto-generated option)
    - Brand
    - Category & subcategory
    - Tags
  - Pricing:
    - MRP (Maximum Retail Price)
    - Selling price
    - Discount percentage (auto-calculated)
    - Cost price (for profit tracking)
    - Tax/GST rate
  - Inventory:
    - Track inventory toggle
    - Stock quantity (if simple product)
    - Stock status (In Stock/Out of Stock/Pre-order)
    - Low stock threshold
    - Allow backorders
  - Images/Videos:
    - Upload multiple images
    - Set featured image
    - Upload product videos
    - Image alt text for SEO
  - Variants:
    - Enable variants toggle
    - Add variant attributes (size, color, material)
    - Generate all combinations
    - Variant-specific fields:
      - SKU
      - Price adjustment
      - Stock quantity
      - Images/videos
      - Enable/disable
  - SEO:
    - Meta title
    - Meta description
    - URL slug
    - Focus keyword
  - Shipping:
    - Weight
    - Dimensions (L x W x H)
    - Shipping class
  - Advanced:
    - Related products
    - Cross-sell products
    - Up-sell products
    - Product tags
  
- **Variants Management**:
  - Create variant attributes (global)
  - Bulk variant creation
  - Variant-specific pricing/stock/media
  - Import variants (CSV)
  - Stock adjustment log
  
- **Categories**:
  - Hierarchical category tree
  - Add/edit/delete categories
  - Category image
  - Category description
  - SEO fields
  - Display order
  
- **Brands**:
  - Add/edit/delete brands
  - Brand logo
  - Brand description
  
- **Media Library**: 
  - Upload images/videos
  - Organize in folders
  - Search & filter
  - Bulk delete
  - Image editing (crop, resize)
  - Storage usage stats

#### C. Order Management
- **Orders Dashboard**: 
  - Stats cards (pending, processing, shipped, delivered, cancelled, returned)
  - Orders by channel (online vs POS)
  - Orders by payment method
  
- **Orders List**: 
  - Data table with filters:
    - Order status
    - Payment status
    - Date range
    - Channel (online/POS)
    - Branch (for POS)
    - Payment method
  - Search by Order ID, Customer name, Phone
  - Columns: Order ID, Date, Customer, Channel, Items, Total, Payment Status, Order Status, Actions
  - Bulk actions: Export, Print invoices, Update status
  
- **Order Details**:
  - Order information:
    - Order ID, Date, Channel
    - Customer details (name, email, phone)
    - Billing & shipping address
  - Order items:
    - Product details with image
    - SKU, variant
    - Quantity, price
  - Payment information:
    - Payment method
    - Payment status
    - Transaction ID
    - Razorpay details
  - Shipping information:
    - Shipping method
    - Tracking number
    - BlueDart AWB number
    - Estimated delivery
  - Order timeline/activity log
  - Actions:
    - Update order status
    - Update payment status
    - Generate BlueDart shipping label
    - Print invoice
    - Send invoice via email/WhatsApp
    - Process refund
    - Add internal notes
    - Cancel order
    - Mark as delivered
  - Customer order history
  
- **POS Orders**:
  - Same as online orders
  - Additional info:
    - Branch name
    - Counter number
    - Seller/Cashier name
    - Cash received/change given (for cash payments)

#### D. Customer Management
- **Customers List**: 
  - Data table with search & filters
  - Columns: Name, Email, Phone, Orders Count, Total Spent, Registration Date, Status
  - Filter by: Customer type (retail/wholesale), Order count, Total spent range, Registration date
  - Search by name, email, phone
  
- **Customer Details**:
  - Profile information
  - Order history with stats
  - Saved addresses
  - Wishlist
  - Reviews
  - Wallet balance & transactions
  - Referrals made
  - Account status (active/banned)
  - Internal notes
  - Send message (email/WhatsApp)
  
- **Customer Groups**:
  - Create customer segments
  - Assign special pricing
  - Targeted marketing
  
- **Banned/Blocked Users**: 
  - Fraud prevention
  - Block by email/phone/IP
  - Unblock option

#### E. Marketing & Promotions
- **Coupons Management**:
  - Coupons list with search & filters
  - Add/Edit Coupon:
    - Coupon code (auto-generate option)
    - Description
    - Discount type:
      - Percentage discount
      - Flat discount
      - Free shipping
      - Buy X Get Y
    - Discount value
    - Maximum discount (for percentage)
    - Minimum order value
    - Usage restrictions:
      - Usage limit per coupon
      - Usage limit per customer
      - First order only
      - Specific customers/groups
    - Product/Category restrictions:
      - Applicable to all products
      - Specific products
      - Specific categories
      - Exclude sale items
    - Validity:
      - Start date & time
      - End date & time
    - Status (active/inactive)
  - Coupon analytics:
    - Usage count
    - Revenue generated
    - Discount given
  
- **Referral Program Settings**:
  - Enable/disable program
  - Referrer reward:
    - Reward type (flat/percentage)
    - Reward amount
    - Reward as (wallet credit/coupon)
  - Referee reward:
    - Discount type
    - Discount amount
    - Minimum order value for reward
  - Terms & conditions
  - Reward expiry period
  
- **Offers/Promotions**:
  - Flash sales:
    - Set start/end time
    - Select products
    - Discount percentage
    - Countdown timer
  - Bundle deals:
    - Create product bundles
    - Bundle pricing
  - Buy X Get Y offers
  
- **Banners Management**:
  - Homepage banners
  - Category page banners
  - Promotional banners
  - Upload images (desktop & mobile)
  - Link to URL/Product/Category
  - Display order
  - Schedule (start/end date)
  - Active status

#### F. Content Management
- **Blog Posts**: 
  - Posts list
  - Add/Edit Post:
    - Title
    - Content (rich text editor)
    - Featured image
    - Excerpt
    - Category
    - Tags
    - Author
    - SEO fields
    - Publish status (draft/published)
    - Publish date
  - Categories & tags management
  
- **Pages**: 
  - Edit policy pages:
    - About Us
    - Shipping Policy
    - Return Policy
    - Refund Policy
    - Privacy Policy
    - Terms & Conditions
  - Page builder (sections/blocks)
  - SEO fields
  
- **Navigation Menu**: 
  - Manage header menu
  - Manage footer menu
  - Drag & drop menu builder
  - Mega menu support
  
- **Homepage Sections**: 
  - Customize featured products
  - Hero slider
  - Category grid
  - Promotional sections
  - Testimonials
  - Drag & drop section reordering

#### G. POS (Point of Sale) Management

- **POS Branches**:
  - Branches list
  - Add/Edit Branch:
    - Branch name
    - Branch code
    - Address (full address with pincode)
    - Contact person name
    - Phone number
    - Email
    - Working hours
    - Number of counters
    - Status (active/inactive)
    - GST number (if different)
  - Branch-wise reports
  
- **Counters Management**:
  - Counters list by branch
  - Add/Edit Counter:
    - Counter number
    - Branch assignment
    - Counter name/label
    - Assigned devices (POS terminal ID)
    - Printer assigned
    - Cash drawer assigned
    - Status (active/inactive)
  - Counter activity log
  
- **Sellers/Cashiers Management**:
  - Sellers list
  - Add/Edit Seller:
    - Full name
    - Employee ID
    - Email
    - Phone
    - Assigned branch
    - Assigned counter (can be multiple)
    - Role (Cashier/Store Manager)
    - Login credentials
    - Commission settings (if applicable)
    - Status (active/inactive)
  - Seller performance reports:
    - Sales by seller
    - Orders processed
    - Average order value
    - Customer ratings
  
- **POS Inventory**:
  - Branch-wise stock levels
  - Stock transfer between branches
  - Stock adjustment
  - Low stock alerts by branch
  - Branch-wise inventory reports

#### H. Reports & Analytics
- **Sales Reports**:
  - Daily/Weekly/Monthly/Custom range
  - Sales by channel (online vs POS vs total)
  - Sales by branch (for POS)
  - Sales by category
  - Sales by payment method
  - Sales by seller/cashier
  - Hourly sales trend
  - Export to CSV/PDF/Excel
  
- **Product Performance**:
  - Best sellers (by quantity & revenue)
  - Slow movers
  - Out of stock products
  - Low stock alerts
  - Product views & conversion rate
  - Variant-wise sales
  
- **Customer Analytics**:
  - New vs returning customers
  - Customer lifetime value
  - Average order value
  - Customer acquisition by channel
  - Customer retention rate
  - Customer segmentation
  
- **Coupon Usage Report**:
  - Most used coupons
  - Revenue impact
  - Discount given
  - Redemption rate
  
- **Inventory Report**:
  - Current stock levels
  - Stock value
  - Low stock alerts
  - Stock movement (in/out)
  - Dead stock
  - Branch-wise inventory
  
- **Financial Reports**:
  - Revenue vs expenses
  - Profit margins
  - Tax collected (GST)
  - Payment gateway charges
  - Refunds & returns
  
- **Referral Reports**:
  - Total referrals
  - Successful conversions
  - Revenue from referrals
  - Top referrers

#### I. Settings & Configuration
- **General Settings**: 
  - Store name
  - Store logo
  - Favicon
  - Contact email
  - Contact phone
  - Store address
  - Currency
  - Timezone
  - Date/time format
  - Default language
  
- **Payment Settings**: 
  - Razorpay configuration:
    - API Key ID
    - API Secret Key
    - Test/Live mode toggle
    - Webhook URL
    - Enable payment methods (UPI, Cards, Wallets, etc.)
  - Cash on Delivery:
    - Enable/disable
    - Maximum order value
    - Applicable regions (pincodes)
  - Wallet/Credits settings
  
- **Shipping Settings**: 
  - BlueDart API configuration:
    - API URL
    - License Key
    - Customer Code
    - Test/Live mode
    - Webhook URL
  - Shipping zones & rates:
    - Zone name
    - Regions (states/pincodes)
    - Shipping methods:
      - Standard (days, cost)
      - Express (days, cost)
    - Free shipping threshold
    - Weight-based pricing
  - COD availability by pincode
  
- **Tax Settings**: 
  - Enable/disable GST
  - GST number
  - Tax rates by product category
  - Interstate vs intrastate tax
  - Tax display settings
  - HSN code management
  
- **WhatsApp Settings**:
  - WhatsApp Business API provider (Twilio/Meta/Gupshup)
  - API credentials:
    - Account SID / Access Token
    - Auth Token / App Secret
    - WhatsApp Business Phone Number
    - Webhook URL
  - Message templates:
    - Order confirmation template
    - Order shipped template
    - Order delivered template
    - OTP template
    - Return/refund template
  - Template variables mapping
  - Test message functionality
  - Enable/disable per event:
    - Order confirmation (online & POS)
    - Payment confirmation
    - Shipping updates
    - Delivery confirmation
    - Return/refund updates
    - Promotional messages (opt-in required)
  
- **Email Settings**:
  - Email provider (Resend/SendGrid)
  - API key
  - From email & name
  - Email templates:
    - Order confirmation
    - Shipping notification
    - Delivery confirmation
    - Password reset
    - Account creation
    - Invoice
  - Template customization (header, footer, branding)
  - Enable/disable per event
  
- **SMS Settings** (Backup):
  - SMS provider (MSG91)
  - API key
  - Sender ID
  - Message templates
  - Enable for critical notifications only
  
- **POS Settings**:
  - Enable/disable POS module
  - Default tax settings for POS
  - Receipt printer settings:
    - Printer type (ESC/POS)
    - Connection type (USB/Network/Bluetooth)
    - Paper size
    - Receipt header/footer text
    - Print logo on receipt
  - Barcode scanner settings
  - Cash drawer settings
  - Razorpay POS terminal integration
  - Offline mode settings
  
- **Notification Settings**:
  - Configure triggers for:
    - Order placed (customer & admin)
    - Payment received
    - Order shipped
    - Order delivered
    - Order cancelled
    - Return requested
    - Refund processed
    - Low stock alert (admin)
    - New customer signup (admin)
  - Channel selection (Email/WhatsApp/SMS) per trigger
  
- **Return/Refund Settings**:
  - Return window (7/14/30 days)
  - Returnable categories
  - Return reasons list
  - Auto-approval rules
  - Refund method preference (original source/wallet)
  - Restocking fee (if any)
  
- **Security Settings**:
  - Two-factor authentication
  - Password policy
  - Session timeout
  - IP whitelist for admin
  - Rate limiting
  
- **SEO Settings**:
  - Default meta title/description
  - Social media image
  - Google Analytics ID
  - Google Tag Manager ID
  - Facebook Pixel ID
  - Sitemap generation
  - Robots.txt editor
  
- **Backup & Maintenance**:
  - Database backup schedule
  - Backup history
  - Restore options
  - Maintenance mode toggle

#### J. User & Role Management
- **Admin Users**:
  - Users list
  - Add/Edit Admin User:
    - Name
    - Email
    - Phone
    - Role assignment
    - Status (active/inactive)
  
- **Roles & Permissions**:
  - Create/Edit Roles:
    - Super Admin (all permissions)
    - Admin
    - Store Manager
    - Inventory Manager
    - Customer Support
    - POS Cashier
    - POS Manager
  - Granular permissions:
    - Dashboard (view)
    - Products (view, add, edit, delete)
    - Orders (view, edit, refund)
    - Customers (view, edit, delete)
    - Marketing (view, edit)
    - Reports (view, export)
    - Settings (view, edit)
    - POS (access, view, transact)
    - Users (view, add, edit, delete)

---

### 3. POS (Point of Sale) Application

#### A. POS Interface (Web-based)
- **Login Screen**:
  - Branch selection
  - Counter number input
  - Seller/Cashier login (email/ID + password)
  - Remember me option
  
- **Main POS Screen** (Single Page):
  - **Top Bar**:
    - Branch & counter info
    - Logged-in seller name
    - Current date & time
    - Shift duration
    - Logout button
  
  - **Left Panel - Product Search & Add**:
    - Search bar (product name, SKU, barcode)
    - Barcode scanner input
    - Category quick filters
    - Product grid/list:
      - Product image
      - Name
      - SKU
      - Price
      - Stock availability
      - Add to cart button
    - Pagination
  
  - **Center Panel - Cart**:
    - Cart items list:
      - Product image & name
      - SKU & variant
      - Quantity control (+/-)
      - Unit price
      - Line total
      - Remove button
    - Empty cart button
    - Cart totals:
      - Subtotal
      - Discount (if applied)
      - GST breakdown
      - Grand total
    - Discount section:
      - Apply coupon code
      - Manual discount (percentage/flat)
      - Reason for discount (required)
  
  - **Right Panel - Customer & Checkout**:
    - Customer search:
      - Search by phone/email/name
      - Guest customer option
      - Create new customer (quick form)
    - Selected customer info:
      - Name
      - Phone
      - Email
      - Loyalty points (if any)
    - Payment section:
      - Payment method selection:
        - Cash
        - Card (Razorpay POS)
        - UPI
        - Wallet/Credits
        - Split payment
      - Amount tendered (for cash)
      - Change to return (auto-calculated)
    - Action buttons:
      - Hold sale (save for later)
      - Complete sale
      - Park sale (pause)
  
- **Sale Completion Flow**:
  1. Add products to cart
  2. Select/Add customer
  3. Apply discount/coupon (optional)
  4. Select payment method
  5. Process payment
  6. Print/Send receipt
  7. Clear cart for next customer
  
- **Receipt Generation**:
  - Auto-print on thermal printer
  - Receipt contains:
    - Store logo & name
    - Branch address & GSTIN
    - Invoice number
    - Date & time
    - Cashier name
    - Counter number
    - Customer details (if available)
    - Itemized product list (name, qty, price, total)
    - Subtotal
    - Discount details
    - GST breakdown (CGST, SGST, IGST)
    - Grand total
    - Payment method
    - Amount tendered & change (for cash)
    - Return policy summary
    - Footer message (Thank you, etc.)
    - Barcode/QR for digital receipt
  - Options:
    - Print receipt
    - Email receipt
    - WhatsApp receipt (send PDF)
    - SMS receipt link
    - No receipt (skip)

#### B. POS Features
- **Barcode Scanning**:
  - Scan product barcode to add to cart
  - Auto-increment quantity if same product
  - Support for custom SKU barcodes
  
- **Inventory Check**:
  - Real-time stock availability
  - Low stock warning
  - Out of stock prevention
  
- **Customer Management**:
  - Quick customer creation
  - Customer search & select
  - View customer order history
  - Loyalty points display
  
- **Discounts & Coupons**:
  - Apply coupon codes
  - Manager-authorized manual discounts
  - Reason tracking for discounts
  
- **Payment Processing**:
  - Cash handling:
    - Enter amount tendered
    - Auto-calculate change
    - Cash drawer integration (auto-open)
  - Card payments:
    - Razorpay POS terminal integration
    - Tap/Swipe/Chip
    - Digital wallets (Paytm, PhonePe, etc.)
  - Split payments (cash + card, etc.)
  - Partial payment & layaway (hold order)
  
- **Order Management**:
  - Hold sales (save incomplete orders)
  - Retrieve held sales
  - Cancel sale (with reason)
  - View today's sales
  - Search past transactions
  
- **Returns & Exchanges** (via POS):
  - Search order by invoice number
  - Select items to return
  - Process refund (cash/original method)
  - Exchange for different product
  - Adjust inventory
  
- **End of Day (Shift Close)**:
  - Shift summary:
    - Total sales count
    - Total revenue
    - Payment method breakdown
    - Cash in drawer
    - Expected vs actual cash
    - Discounts given
  - Declare cash (cash reconciliation)
  - Print shift report
  - Close shift (logout)

#### C. POS Offline Mode
- **Offline Functionality**:
  - Service worker for offline access
  - Local storage for cart & products
  - Queue transactions when offline
  - Sync when back online
  - Conflict resolution
  
- **Offline Features Available**:
  - Add products to cart
  - Complete cash sales
  - Generate invoices
  - Search local product cache
  
- **Sync on Reconnect**:
  - Upload pending transactions
  - Update inventory
  - Fetch latest product data
  - Notify admin of offline sales

#### D. POS Hardware Integration
- **Receipt Printer**:
  - ESC/POS command support
  - Auto-print on sale completion
  - Manual reprint option
  - Print kitchen orders (if F&B)
  
- **Barcode Scanner**:
  - USB/Bluetooth connectivity
  - Auto-focus on scan input
  - Beep confirmation
  
- **Cash Drawer**:
  - RJ11 connection to printer
  - Auto-open on cash payment
  - Manual open (with authorization)
  
- **Razorpay POS Terminal**:
  - Bluetooth/USB connectivity
  - Payment initiation from POS app
  - Status callbacks
  - Receipt printing

---

### 4. Database Schema (Supabase PostgreSQL)

```sql
-- Users & Authentication
users
- id (uuid, primary key) - Supabase Auth user ID
- email (text, unique)
- phone (text, unique)
- full_name (text)
- profile_image_url (text)
- user_type (enum: 'customer', 'admin', 'seller')
- referral_code (text, unique, indexed)
- referred_by (uuid, foreign key → users.id)
- wallet_balance (decimal, default 0)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- User Roles & Permissions
roles
- id (uuid, primary key)
- name (text, unique) - 'super_admin', 'admin', 'store_manager', etc.
- permissions (jsonb) - Array of permission strings
- created_at (timestamp)

user_roles
- user_id (uuid, foreign key → users.id)
- role_id (uuid, foreign key → roles.id)
- PRIMARY KEY (user_id, role_id)

-- POS: Branches
branches
- id (uuid, primary key)
- branch_name (text, not null)
- branch_code (text, unique, not null)
- address_line1 (text)
- address_line2 (text)
- city (text)
- state (text)
- pincode (text)
- contact_person (text)
- phone (text)
- email (text)
- working_hours (jsonb) - {mon: "9-6", tue: "9-6", ...}
- number_of_counters (integer)
- gst_number (text)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- POS: Counters
counters
- id (uuid, primary key)
- branch_id (uuid, foreign key → branches.id, on delete cascade)
- counter_number (integer, not null)
- counter_name (text)
- device_id (text) - POS terminal/device identifier
- assigned_printer (text)
- assigned_cash_drawer (text)
- is_active (boolean, default true)
- created_at (timestamp)
- UNIQUE (branch_id, counter_number)

-- POS: Sellers/Cashiers
sellers
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, unique)
- employee_id (text, unique)
- branch_id (uuid, foreign key → branches.id)
- assigned_counters (uuid[], array of counter IDs)
- commission_percentage (decimal)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- Addresses
addresses
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- address_type (enum: 'home', 'office', 'other')
- full_name (text)
- phone (text)
- email (text)
- address_line1 (text)
- address_line2 (text)
- landmark (text)
- city (text)
- state (text)
- pincode (text, indexed)
- is_default (boolean, default false)
- created_at (timestamp)
- updated_at (timestamp)

-- Categories
categories
- id (uuid, primary key)
- name (text, not null)
- slug (text, unique, not null, indexed)
- description (text)
- parent_id (uuid, foreign key → categories.id, nullable)
- image_url (text)
- icon (text)
- display_order (integer, default 0)
- is_active (boolean, default true)
- seo_title (text)
- seo_description (text)
- created_at (timestamp)
- updated_at (timestamp)

-- Brands
brands
- id (uuid, primary key)
- name (text, unique, not null)
- slug (text, unique, not null)
- logo_url (text)
- description (text)
- is_active (boolean, default true)
- created_at (timestamp)

-- Products
products
- id (uuid, primary key)
- name (text, not null)
- slug (text, unique, not null, indexed)
- short_description (text)
- long_description (text)
- category_id (uuid, foreign key → categories.id)
- brand_id (uuid, foreign key → brands.id, nullable)
- sku (text, unique, indexed)
- barcode (text, unique, indexed, nullable)
- has_variants (boolean, default false)
- base_price (decimal, not null) - MRP
- selling_price (decimal, not null)
- cost_price (decimal) - For profit calculation
- discount_percentage (decimal, generated column)
- tax_rate (decimal, default 0) - GST percentage
- hsn_code (text)
- is_active (boolean, default true)
- is_featured (boolean, default false)
- track_inventory (boolean, default true)
- stock_quantity (integer, default 0) - Only if no variants
- low_stock_threshold (integer, default 10)
- weight (decimal) - in kg
- dimensions (jsonb) - {length, width, height} in cm
- seo_title (text)
- seo_description (text)
- seo_keywords (text)
- views_count (integer, default 0)
- created_at (timestamp)
- updated_at (timestamp)

-- Product Variants/Attributes
variant_attributes
- id (uuid, primary key)
- name (text, unique, not null) - e.g., "Size", "Color"
- values (text[], array) - e.g., ["S", "M", "L", "XL"]
- display_order (integer)

-- Product Variants
product_variants
- id (uuid, primary key)
- product_id (uuid, foreign key → products.id, on delete cascade)
- sku (text, unique, not null, indexed)
- barcode (text, unique, indexed, nullable)
- variant_attributes (jsonb) - {size: "M", color: "Red"}
- price_adjustment (decimal, default 0) - +/- from base price
- stock_quantity (integer, default 0)
- low_stock_threshold (integer, default 10)
- is_available (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)
- UNIQUE (product_id, variant_attributes)

-- Product Media
product_media
- id (uuid, primary key)
- product_id (uuid, foreign key → products.id, on delete cascade)
- variant_id (uuid, foreign key → product_variants.id, on delete cascade, nullable)
- media_type (enum: 'image', 'video')
- url (text, not null)
- alt_text (text)
- position (integer, default 0) - For ordering
- is_featured (boolean, default false)
- created_at (timestamp)

-- Related Products
related_products
- product_id (uuid, foreign key → products.id, on delete cascade)
- related_product_id (uuid, foreign key → products.id, on delete cascade)
- relation_type (enum: 'related', 'cross_sell', 'up_sell')
- PRIMARY KEY (product_id, related_product_id, relation_type)

-- Cart
cart
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, nullable, on delete cascade)
- session_id (text, indexed) - For guest users
- product_id (uuid, foreign key → products.id)
- variant_id (uuid, foreign key → product_variants.id, nullable)
- quantity (integer, not null, check > 0)
- created_at (timestamp)
- updated_at (timestamp)
- UNIQUE (user_id, product_id, variant_id) where user_id is not null
- UNIQUE (session_id, product_id, variant_id) where session_id is not null

-- Wishlist
wishlist
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- product_id (uuid, foreign key → products.id, on delete cascade)
- created_at (timestamp)
- UNIQUE (user_id, product_id)

-- Orders
orders
- id (uuid, primary key)
- order_number (text, unique, not null, indexed) - e.g., "ORD-2024-00001"
- user_id (uuid, foreign key → users.id, nullable) - Nullable for guest/POS
- customer_name (text) - For POS/guest orders
- customer_email (text)
- customer_phone (text, indexed)
- order_source (enum: 'online', 'pos') - Channel
- branch_id (uuid, foreign key → branches.id, nullable) - For POS orders
- counter_id (uuid, foreign key → counters.id, nullable) - For POS orders
- seller_id (uuid, foreign key → sellers.id, nullable) - For POS orders
- order_status (enum: 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded')
- payment_status (enum: 'pending', 'paid', 'failed', 'refunded', 'partially_refunded')
- payment_method (enum: 'razorpay', 'cod', 'cash', 'card', 'upi', 'wallet')
- razorpay_order_id (text, indexed)
- razorpay_payment_id (text, indexed)
- razorpay_signature (text)
- subtotal (decimal, not null)
- discount_amount (decimal, default 0)
- coupon_code (text)
- coupon_discount (decimal, default 0)
- shipping_cost (decimal, default 0)
- tax_amount (decimal, default 0) - GST
- tax_breakdown (jsonb) - {cgst: 50, sgst: 50, igst: 0}
- total_amount (decimal, not null)
- amount_tendered (decimal) - For cash payments in POS
- change_returned (decimal) - For cash payments in POS
- shipping_address_id (uuid, foreign key → addresses.id, nullable) - Null for POS
- billing_address_id (uuid, foreign key → addresses.id, nullable)
- shipping_method (text) - 'standard', 'express'
- bluedart_tracking_number (text, indexed)
- bluedart_awb (text)
- estimated_delivery_date (date)
- delivery_notes (text)
- invoice_url (text) - PDF invoice stored in Supabase Storage
- notes (text) - Internal admin notes
- ip_address (inet)
- user_agent (text)
- created_at (timestamp)
- updated_at (timestamp)

-- Order Items
order_items
- id (uuid, primary key)
- order_id (uuid, foreign key → orders.id, on delete cascade)
- product_id (uuid, foreign key → products.id)
- variant_id (uuid, foreign key → product_variants.id, nullable)
- product_name (text) - Snapshot at time of order
- variant_attributes (jsonb) - Snapshot
- sku (text) - Snapshot
- quantity (integer, not null)
- unit_price (decimal, not null) - Price at time of order
- discount_per_unit (decimal, default 0)
- tax_rate (decimal) - GST rate at time of order
- tax_amount (decimal)
- line_total (decimal, not null) - (unit_price - discount) * quantity + tax
- created_at (timestamp)

-- Order Status History
order_status_history
- id (uuid, primary key)
- order_id (uuid, foreign key → orders.id, on delete cascade)
- status (text)
- notes (text)
- changed_by (uuid, foreign key → users.id, nullable)
- created_at (timestamp)

-- Returns & Exchanges
returns
- id (uuid, primary key)
- return_number (text, unique, not null)
- order_id (uuid, foreign key → orders.id)
- user_id (uuid, foreign key → users.id)
- return_type (enum: 'return', 'exchange')
- reason (text, not null)
- status (enum: 'requested', 'approved', 'rejected', 'picked_up', 'inspected', 'refunded', 'completed')
- refund_amount (decimal)
- refund_method (enum: 'original_source', 'wallet')
- refund_transaction_id (text)
- admin_notes (text)
- requested_at (timestamp)
- processed_at (timestamp)
- created_at (timestamp)

-- Return Items
return_items
- id (uuid, primary key)
- return_id (uuid, foreign key → returns.id, on delete cascade)
- order_item_id (uuid, foreign key → order_items.id)
- quantity (integer, not null)
- condition (text) - Condition of returned item
- images (text[]) - Photos of returned item

-- Coupons
coupons
- id (uuid, primary key)
- code (text, unique, not null, indexed)
- description (text)
- discount_type (enum: 'percentage', 'flat', 'free_shipping', 'buy_x_get_y')
- discount_value (decimal, not null)
- max_discount_amount (decimal) - For percentage discounts
- min_order_value (decimal, default 0)
- usage_limit_total (integer) - Total times coupon can be used
- usage_limit_per_customer (integer, default 1)
- used_count (integer, default 0)
- valid_from (timestamp)
- valid_until (timestamp)
- applicable_to (enum: 'all', 'products', 'categories')
- applicable_product_ids (uuid[]) - If applicable_to = 'products'
- applicable_category_ids (uuid[]) - If applicable_to = 'categories'
- exclude_sale_items (boolean, default false)
- first_order_only (boolean, default false)
- specific_customers (uuid[]) - Restrict to specific users
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- Coupon Usage
coupon_usage
- id (uuid, primary key)
- coupon_id (uuid, foreign key → coupons.id)
- user_id (uuid, foreign key → users.id, nullable)
- order_id (uuid, foreign key → orders.id)
- discount_applied (decimal)
- used_at (timestamp)

-- Referrals
referrals
- id (uuid, primary key)
- referrer_id (uuid, foreign key → users.id) - Person who referred
- referee_id (uuid, foreign key → users.id) - Person who was referred
- referral_code (text)
- referrer_reward_amount (decimal)
- referrer_reward_status (enum: 'pending', 'credited', 'expired')
- referee_reward_amount (decimal)
- referee_reward_status (enum: 'pending', 'credited', 'expired')
- first_order_id (uuid, foreign key → orders.id, nullable)
- created_at (timestamp)
- rewarded_at (timestamp)

-- Wallet Transactions
wallet_transactions
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- transaction_type (enum: 'credit', 'debit')
- amount (decimal, not null)
- balance_after (decimal)
- source (enum: 'referral', 'refund', 'purchase', 'admin_adjustment')
- reference_id (text) - Order ID, referral ID, etc.
- description (text)
- created_at (timestamp)

-- Reviews
reviews
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- product_id (uuid, foreign key → products.id, on delete cascade)
- order_id (uuid, foreign key → orders.id, nullable)
- rating (integer, check between 1 and 5)
- title (text)
- review_text (text)
- images (text[]) - Array of image URLs
- is_verified_purchase (boolean, default false)
- is_approved (boolean, default false) - Admin moderation
- helpful_count (integer, default 0)
- created_at (timestamp)
- updated_at (timestamp)

-- Review Votes (helpful/not helpful)
review_votes
- user_id (uuid, foreign key → users.id, on delete cascade)
- review_id (uuid, foreign key → reviews.id, on delete cascade)
- is_helpful (boolean)
- PRIMARY KEY (user_id, review_id)

-- Blog Posts
blog_posts
- id (uuid, primary key)
- title (text, not null)
- slug (text, unique, not null, indexed)
- excerpt (text)
- content (text, not null)
- featured_image_url (text)
- author_id (uuid, foreign key → users.id)
- category (text)
- tags (text[])
- is_published (boolean, default false)
- published_at (timestamp)
- seo_title (text)
- seo_description (text)
- views_count (integer, default 0)
- created_at (timestamp)
- updated_at (timestamp)

-- Pages (Static content pages)
pages
- id (uuid, primary key)
- title (text, not null)
- slug (text, unique, not null)
- content (text, not null)
- page_type (enum: 'about', 'contact', 'policy', 'custom')
- seo_title (text)
- seo_description (text)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- Banners
banners
- id (uuid, primary key)
- title (text)
- image_url_desktop (text, not null)
- image_url_mobile (text)
- link_type (enum: 'url', 'product', 'category')
- link_value (text) - URL, product ID, or category ID
- position (enum: 'homepage_hero', 'homepage_banner', 'category_banner')
- display_order (integer, default 0)
- start_date (timestamp)
- end_date (timestamp)
- is_active (boolean, default true)
- created_at (timestamp)

-- Navigation Menus
navigation_menus
- id (uuid, primary key)
- menu_type (enum: 'header', 'footer')
- name (text, not null)
- items (jsonb) - Nested JSON structure of menu items
- is_active (boolean, default true)
- updated_at (timestamp)

-- Settings (Key-value store for app settings)
settings
- key (text, primary key)
- value (jsonb)
- description (text)
- updated_at (timestamp)
- updated_by (uuid, foreign key → users.id)

-- Inventory Movements (Stock history)
inventory_movements
- id (uuid, primary key)
- product_id (uuid, foreign key → products.id)
- variant_id (uuid, foreign key → product_variants.id, nullable)
- branch_id (uuid, foreign key → branches.id, nullable)
- movement_type (enum: 'purchase', 'sale', 'return', 'adjustment', 'transfer')
- quantity_change (integer) - Positive for in, negative for out
- reference_type (text) - 'order', 'return', 'adjustment'
- reference_id (uuid)
- notes (text)
- performed_by (uuid, foreign key → users.id)
- created_at (timestamp)

-- Stock Transfers (Between branches)
stock_transfers
- id (uuid, primary key)
- transfer_number (text, unique, not null)
- from_branch_id (uuid, foreign key → branches.id)
- to_branch_id (uuid, foreign key → branches.id)
- status (enum: 'pending', 'in_transit', 'completed', 'cancelled')
- notes (text)
- initiated_by (uuid, foreign key → users.id)
- created_at (timestamp)
- completed_at (timestamp)

-- Stock Transfer Items
stock_transfer_items
- id (uuid, primary key)
- transfer_id (uuid, foreign key → stock_transfers.id, on delete cascade)
- product_id (uuid, foreign key → products.id)
- variant_id (uuid, foreign key → product_variants.id, nullable)
- quantity (integer, not null)

-- Branch Inventory (Stock levels per branch)
branch_inventory
- branch_id (uuid, foreign key → branches.id, on delete cascade)
- product_id (uuid, foreign key → products.id, on delete cascade)
- variant_id (uuid, foreign key → product_variants.id, on delete cascade, nullable)
- stock_quantity (integer, default 0)
- low_stock_threshold (integer, default 10)
- updated_at (timestamp)
- PRIMARY KEY (branch_id, product_id, variant_id)

-- WhatsApp Messages Log
whatsapp_messages
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, nullable)
- phone_number (text, not null)
- message_type (enum: 'otp', 'order_confirmation', 'order_shipped', 'order_delivered', 'return_update', 'promotional')
- template_name (text)
- message_sid (text) - Provider message ID
- status (enum: 'queued', 'sent', 'delivered', 'failed', 'read')
- reference_type (text) - 'order', 'return', etc.
- reference_id (uuid)
- sent_at (timestamp)
- delivered_at (timestamp)
- read_at (timestamp)
- error_message (text)

-- Email Log
email_logs
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, nullable)
- email_address (text, not null)
- email_type (enum: 'order_confirmation', 'invoice', 'shipping', 'delivery', 'password_reset', 'account_creation')
- subject (text)
- message_id (text) - Provider message ID
- status (enum: 'queued', 'sent', 'delivered', 'bounced', 'failed', 'opened')
- reference_type (text)
- reference_id (uuid)
- sent_at (timestamp)
- opened_at (timestamp)
- error_message (text)

-- Activity Logs (Audit trail)
activity_logs
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, nullable)
- action_type (text) - 'create', 'update', 'delete', 'login', etc.
- entity_type (text) - 'product', 'order', 'user', etc.
- entity_id (uuid)
- changes (jsonb) - Before/after values
- ip_address (inet)
- user_agent (text)
- created_at (timestamp)

-- Contact Form Submissions
contact_submissions
- id (uuid, primary key)
- name (text, not null)
- email (text, not null)
- phone (text)
- subject (text)
- message (text, not null)
- status (enum: 'new', 'in_progress', 'resolved')
- assigned_to (uuid, foreign key → users.id, nullable)
- admin_notes (text)
- created_at (timestamp)
- resolved_at (timestamp)

-- Notifications
notifications
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- notification_type (enum: 'order', 'return', 'promotion', 'system')
- title (text, not null)
- message (text, not null)
- link (text)
- is_read (boolean, default false)
- created_at (timestamp)

-- POS Shifts (Cash register management)
pos_shifts
- id (uuid, primary key)
- branch_id (uuid, foreign key → branches.id)
- counter_id (uuid, foreign key → counters.id)
- seller_id (uuid, foreign key → sellers.id)
- shift_start (timestamp, not null)
- shift_end (timestamp)
- opening_cash (decimal, default 0)
- expected_cash (decimal) - Calculated based on sales
- actual_cash (decimal) - Declared by cashier
- cash_difference (decimal) - actual - expected
- total_sales (decimal)
- total_orders (integer)
- payment_breakdown (jsonb) - {cash: 5000, card: 3000, upi: 2000}
- notes (text)
- status (enum: 'open', 'closed')
- created_at (timestamp)

-- SEO Redirects
seo_redirects
- id (uuid, primary key)
- from_path (text, unique, not null)
- to_path (text, not null)
- redirect_type (integer, default 301) - 301 or 302
- is_active (boolean, default true)
- created_at (timestamp)
```

---

### 5. API Integrations

#### A. Razorpay Integration
- **Order Creation**: 
  - Generate Razorpay order before checkout
  - Store order ID in database
  
- **Payment Collection**:
  - Online: Razorpay Checkout SDK
  - POS: Razorpay POS terminal API
  
- **Payment Verification**: 
  - Webhook to verify payment signature
  - Update order payment status
  
- **Refund Processing**: 
  - Automated refunds for cancellations/returns
  - Partial refunds support
  
- **Payment Methods**: 
  - Cards (Credit/Debit)
  - UPI (Google Pay, PhonePe, Paytm, etc.)
  - Wallets (Paytm, PhonePe, Amazon Pay, etc.)
  - Net Banking
  - EMI options
  
- **Webhooks**:
  - Payment captured
  - Payment failed
  - Refund processed
  
- **Test/Live Mode**: Environment-based configuration

#### B. BlueDart Integration
- **Pincode Serviceability Check**: 
  - Verify if delivery is available to pincode
  - Get estimated delivery time
  
- **Rate Calculator**: 
  - Get shipping cost based on:
    - Product weight
    - Dimensions
    - Origin pincode
    - Destination pincode
  
- **Shipment Booking API**: 
  - Create shipment
  - Get AWB (Airway Bill) number
  - Get tracking number
  
- **Track Shipment**: 
  - Real-time tracking status via API
  - Tracking events:
    - Booked
    - In Transit
    - Out for Delivery
    - Delivered
    - Exceptions/Delays
  
- **Generate Shipping Label**: 
  - Download label PDF
  - Print label from admin
  
- **Webhook Integration**: 
  - Receive status update notifications
  - Auto-update order status
  
- **COD Remittance**:
  - Track COD collections
  - Remittance reports

#### C. WhatsApp Business API Integration
- **Provider Setup** (Choose one):
  - Twilio WhatsApp API
  - Meta WhatsApp Business Platform
  - Gupshup
  - Interakt
  
- **Configuration**:
  - Business phone number verification
  - Create message templates
  - Get template approval from Meta
  
- **Message Templates** (Pre-approved):
  ```
  1. OTP Template:
     "Your OTP for login is {{1}}. Valid for 5 minutes. - {{2}}"
  
  2. Order Confirmation (Online):
     "Hi {{1}}, 
     Your order {{2}} has been confirmed! 
     Order Total: ₹{{3}}
     Estimated Delivery: {{4}}
     Track: {{5}}
     Thanks for shopping!"
  
  3. Order Confirmation (POS):
     "Hi {{1}},
     Thanks for visiting our {{2}} store!
     Invoice No: {{3}}
     Amount: ₹{{4}}
     View Invoice: {{5}}
     Visit again!"
  
  4. Payment Confirmation:
     "Payment of ₹{{1}} received for order {{2}}. 
     Payment ID: {{3}}"
  
  5. Order Shipped:
     "Great news! Your order {{1}} has been shipped.
     Tracking Number: {{2}}
     Courier: BlueDart
     Track: {{3}}
     Expected Delivery: {{4}}"
  
  6. Out for Delivery:
     "Your order {{1}} is out for delivery today!
     Delivery Partner: {{2}}
     Contact: {{3}}"
  
  7. Order Delivered:
     "Your order {{1}} has been delivered successfully!
     Enjoy your purchase and don't forget to review.
     Review here: {{2}}"
  
  8. Order Cancelled:
     "Your order {{1}} has been cancelled.
     Refund of ₹{{2}} will be processed in 5-7 days.
     Refund Mode: {{3}}"
  
  9. Return Request:
     "Your return request {{1}} for order {{2}} has been received.
     We'll pick up the items within {{3}} days.
     Track: {{4}}"
  
  10. Refund Processed:
      "Refund of ₹{{1}} for order {{2}} has been processed.
      Refund ID: {{3}}
      It will reflect in {{4}} days."
  ```
  
- **API Endpoints**:
  - Send message
  - Send media (PDF invoice, images)
  - Get message status
  - Webhook for delivery status
  
- **Features**:
  - Send order confirmations (online & POS)
  - Send invoices as PDF attachment
  - Track order links
  - Return/refund updates
  - OTP for login
  - Promotional messages (opt-in only)
  
- **Delivery Status Tracking**:
  - Sent
  - Delivered
  - Read
  - Failed (with error reason)
  
- **Rate Limits**:
  - Respect provider rate limits
  - Queue messages
  - Retry logic for failures
  
- **Opt-in Management**:
  - User consent for promotional messages
  - Opt-out mechanism
  - Transactional messages (no opt-in needed)

#### D. Email Integration (Resend/SendGrid)
- **Transactional Emails**:
  - Order confirmation (with invoice PDF)
  - Payment confirmation
  - Shipping notification
  - Delivery confirmation
  - Return/refund updates
  - Password reset
  - Account creation
  
- **Email Templates**:
  - Responsive HTML templates
  - Brand colors & logo
  - Dynamic content variables
  - Attachment support (invoices)
  
- **Webhooks**:
  - Email opened
  - Link clicked
  - Email bounced
  - Spam complaint

#### E. SMS Integration (Backup - MSG91)
- **Use Cases** (Critical notifications only):
  - OTP for login
  - Order confirmation (if WhatsApp fails)
  - Payment failure alerts
  
- **Templates**:
  - DLT-registered templates
  - Transactional route

---

### 6. Key Functionalities

#### A. Product Variants System
- **Variant Creation**:
  - Define variant attributes (Size, Color, Material, etc.)
  - Create all combinations automatically
  - Or manually create specific combinations
  
- **Variant-Specific Data**:
  - Unique SKU per variant
  - Unique barcode (optional)
  - Price adjustment (+ or - from base price)
  - Individual stock quantity
  - Variant-specific images/videos
  - Availability toggle
  
- **Frontend Display**:
  - Variant selector (dropdowns or swatches)
  - Real-time updates on selection:
    - Displayed images/videos
    - Price
    - Stock availability
    - Add to cart with correct variant
  
- **Inventory Management**:
  - Track stock per variant
  - Low stock alerts per variant
  - Out of stock variants disabled in selector

#### B. Coupon System
- **Discount Types**:
  - Percentage discount (with max cap)
  - Flat amount discount
  - Free shipping
  - Buy X Get Y (future enhancement)
  
- **Validation Rules**:
  - Minimum order value
  - User eligibility:
    - First order only
    - Specific user IDs
    - User segments
  - Product/Category restrictions:
    - Applicable to all products
    - Specific products only
    - Specific categories only
    - Exclude sale items
  - Date/time range (valid from - valid until)
  - Usage limits:
    - Total usage limit
    - Per customer limit
  
- **Application**:
  - Manual entry by customer
  - Auto-apply best coupon at checkout
  - Show available coupons on cart/checkout
  
- **Stacking**:
  - Define if coupons can stack with other offers
  - Priority rules if multiple coupons eligible

#### C. Referral System
- **Referral Code Generation**:
  - Each user gets unique code (e.g., "JOHN2024")
  - Stored in users.referral_code
  
- **Referral Flow**:
  1. User A shares referral code/link
  2. User B signs up using code
  3. User B's referred_by field = User A's ID
  4. User B places first order
  5. Reward triggered for both:
     - Referrer (User A) gets credit in wallet
     - Referee (User B) gets discount on first order
  
- **Reward Configuration**:
  - Referrer reward amount (e.g., ₹100 wallet credit)
  - Referee reward (e.g., 10% off or ₹50 off first order)
  - Minimum first order value to qualify
  - Reward expiry period
  
- **Tracking**:
  - Referrals made
  - Successful conversions
  - Pending rewards
  - Credited rewards
  - Earnings history
  
- **Dashboard**:
  - Total referrals
  - Pending earnings
  - Lifetime earnings
  - Share buttons (WhatsApp, social media)

#### D. Order Flow (Online)
1. **Order Placement**:
   - Customer adds products to cart
   - Applies coupon/referral (optional)
   - Proceeds to checkout
   - Fills/selects shipping address
   - Selects shipping method
   - Reviews order summary
   - Places order (creates order record with "pending" status)
   
2. **Payment Processing**:
   - Razorpay order created
   - Customer redirected to payment gateway
   - Customer completes payment
   - Razorpay webhook verifies payment
   - Order status → "confirmed"
   - Payment status → "paid"
   - Inventory deducted
   
3. **Confirmation & Notification**:
   - Generate invoice PDF
   - Send order confirmation email with invoice
   - Send WhatsApp message with order details & invoice
   - Display order confirmation page
   
4. **Fulfillment**:
   - Admin views order in dashboard
   - Admin prepares package
   - Admin generates BlueDart shipping label
   - Admin marks order as "shipped"
   - Tracking number added to order
   - Send shipping notification (email + WhatsApp)
   
5. **Tracking**:
   - Customer tracks via tracking page
   - Real-time BlueDart API updates
   - Status updates sent via WhatsApp
   - "Out for Delivery" notification
   
6. **Delivery**:
   - Courier delivers package
   - BlueDart webhook updates status
   - Order status → "delivered"
   - Send delivery confirmation (email + WhatsApp)
   - Prompt for product review
   
7. **Post-Delivery**:
   - Customer can review products
   - Return/exchange window open (e.g., 7 days)

#### E. Order Flow (POS)
1. **Seller Login**:
   - Select branch
   - Enter counter number
   - Login with credentials
   
2. **Product Selection**:
   - Search/scan products
   - Add to cart
   - Adjust quantities
   
3. **Customer Selection** (Optional):
   - Search existing customer by phone
   - Or create new customer (quick form)
   - Or proceed as guest
   
4. **Discount Application** (Optional):
   - Apply coupon code
   - Or manager-authorized manual discount
   
5. **Payment**:
   - Select payment method (cash/card/UPI)
   - For cash: Enter amount tendered, calculate change
   - For card/UPI: Process via Razorpay POS terminal
   - Complete payment
   
6. **Receipt Generation**:
   - Auto-print thermal receipt
   - Ask customer for digital receipt:
     - Email invoice PDF
     - WhatsApp invoice PDF
     - SMS invoice link
     - Or skip
   
7. **Inventory Update**:
   - Deduct stock from branch inventory
   - Sync with central inventory
   
8. **Shift Management**:
   - All sales tracked under seller's shift
   - Shift summary available for end-of-day reconciliation

#### F. Return/Refund System
- **Return Window**: 
  - Configurable (7/14/30 days from delivery)
  - Different windows for different categories (optional)
  
- **Eligible Reasons**:
  - Size/fit issue
  - Product defect/damage
  - Wrong item received
  - Quality not as expected
  - Changed mind (if policy allows)
  
- **Return Process (Online)**:
  1. Customer initiates return from order details page
  2. Selects items & quantity to return
  3. Selects return reason & uploads images (optional)
  4. Submits return request (status: "requested")
  5. Admin reviews request
  6. Admin approves/rejects
  7. If approved:
     - Pickup scheduled (BlueDart reverse pickup)
     - Customer notified via email + WhatsApp
     - Status: "approved" → "picked_up"
  8. Admin receives returned items
  9. Admin inspects items (status: "inspected")
  10. If items acceptable:
      - Refund initiated
      - Status: "refunded"
  11. Refund processed to original source or wallet
  12. Customer notified
  
- **Return Process (POS)**:
  1. Customer brings items to store with invoice
  2. Seller searches order by invoice number
  3. Verifies items & condition
  4. Processes return in POS system
  5. Immediate refund (cash or original method)
  6. Receipt printed
  
- **Refund Methods**:
  - Original payment source (for online orders)
  - Wallet credit (faster, customer choice)
  - Cash (for POS returns)
  
- **Refund Timeline**:
  - Wallet: Instant
  - Original source: 5-7 business days
  - Cash: Immediate (POS)
  
- **Inventory Handling**:
  - Returned items added back to inventory
  - Option to mark as "damaged" (not for resale)
  
- **Exchanges**:
  - Same product, different size/color
  - Process as return + new order
  - No additional shipping charges if eligible

#### G. Invoice Generation
- **Invoice Data**:
  - Invoice number (unique, sequential)
  - Invoice date
  - Order number
  - Store details (name, address, GSTIN)
  - Customer details (name, address, phone)
  - Itemized product list:
    - Product name & variant
    - HSN code
    - Quantity
    - Unit price
    - Discount
    - Taxable value
    - Tax rate
    - Tax amount (CGST, SGST, IGST)
    - Line total
  - Subtotal
  - Total discount
  - Total tax (split by CGST, SGST, IGST)
  - Grand total
  - Payment method
  - Amount in words
  
- **Invoice Generation Triggers**:
  - Online order: On payment confirmation
  - POS order: On sale completion
  
- **Invoice Format**:
  - PDF using React-PDF or jsPDF
  - GST-compliant format
  - Company logo & branding
  
- **Invoice Delivery**:
  - **Online Orders**:
    - Email as PDF attachment
    - WhatsApp as PDF attachment
    - Download link in order details
    - Stored in Supabase Storage
  
  - **POS Orders**:
    - Thermal receipt (printed)
    - Email PDF (if customer provides email)
    - WhatsApp PDF (if customer provides phone)
  
- **Invoice Storage**:
  - All invoices stored in Supabase Storage
  - Organized by year/month folders
  - Accessible to admin & customer
  - Downloadable/reprintable anytime

---

### 7. Mobile-First Design Requirements

#### Responsive Breakpoints
- **Mobile**: < 640px (PRIMARY FOCUS)
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

#### Mobile UX Priorities
- **Touch-friendly**:
  - Minimum 44px touch targets
  - Adequate spacing between interactive elements
  - Large, easily tappable buttons
  
- **Navigation**:
  - Sticky bottom navigation bar:
    - Home
    - Categories
    - Cart (with badge)
    - Account
  - Hamburger menu for additional links
  - Back-to-top button
  
- **Product Listing**:
  - 2-column grid on mobile
  - Drawer-based filters (slide from left/bottom)
  - Sort options in dropdown
  - Active filter chips with close button
  - Infinite scroll or paginated
  
- **Product Detail**:
  - Swipeable image gallery (carousel)
  - Sticky "Add to Cart" button at bottom
  - Collapsible sections (accordion):
    - Description
    - Size guide
    - Delivery info
    - Reviews
  - Floating cart icon with quantity badge
  
- **Checkout**:
  - Single-column layout
  - Sticky order summary (collapsible)
  - Large, clear CTA buttons
  - Progress indicator (steps)
  
- **Cart**:
  - Easy quantity adjustment (+ / - buttons)
  - Swipe to delete items
  - Sticky checkout button
  
- **Forms**:
  - Autofocus on first field
  - Input type optimization (tel, email, number)
  - Address autofill support
  - Inline validation with error messages
  - Loading states on submit
  
- **Performance**:
  - Lazy load images below fold
  - Skeleton loaders for async content
  - Optimistic UI updates
  - Offline support (service worker)
  - Fast initial load (< 3s on 3G)
  
- **Native-like Features**:
  - Pull-to-refresh
  - Smooth page transitions
  - Loading spinners
  - Toast notifications
  - Bottom sheet modals
  
- **Accessibility**:
  - High contrast text
  - ARIA labels
  - Keyboard navigation support
  - Screen reader compatibility

#### Design System
- **Colors**:
  - Primary brand color
  - Secondary/accent color
  - Success, warning, error colors
  - Neutral grays
  
- **Typography**:
  - Readable font sizes (min 16px for body)
  - Clear hierarchy (H1, H2, H3, etc.)
  - Line height 1.5+ for body text
  
- **Components**:
  - Buttons (primary, secondary, ghost, icon)
  - Cards (product, order, etc.)
  - Badges (status, count)
  - Chips (filters, tags)
  - Modals & drawers
  - Form inputs (text, select, radio, checkbox)
  - Alerts & toasts
  - Loaders (spinner, skeleton)
  - Empty states
  - Error states

---

### 8. Performance & Security

#### Performance Optimization
- **Server Components (RSC)**:
  - Use Server Components for static content
  - Minimize client-side JavaScript
  - Fetch data on server when possible
  
- **Image Optimization**:
  - Next.js Image component
  - WebP format with fallback
  - Lazy loading below fold
  - Responsive images (srcset)
  - Image CDN (Cloudinary/Imgix optional)
  
- **Code Splitting**:
  - Route-based code splitting (automatic in Next.js)
  - Dynamic imports for heavy components
  - Lazy load modals, drawers
  
- **Caching Strategy**:
  - ISR (Incremental Static Regeneration) for product pages
  - SWR for client-side data fetching
  - Cache API responses (React Query/SWR)
  - CDN caching for static assets
  - Redis for session & rate limiting
  
- **Database Optimization**:
  - Index frequently queried columns (slug, email, phone, SKU, etc.)
  - Connection pooling (Supabase handles this)
  - Optimize complex queries
  - Use database views for complex reports
  - Pagination for large datasets
  
- **Bundle Optimization**:
  - Tree shaking
  - Minification
  - Compression (Gzip/Brotli)
  - Remove unused dependencies
  
- **Performance Targets**:
  - Lighthouse Score: 90+ (mobile & desktop)
  - First Contentful Paint (FCP): < 1.8s
  - Largest Contentful Paint (LCP): < 2.5s
  - Time to Interactive (TTI): < 3.8s
  - Cumulative Layout Shift (CLS): < 0.1

#### Security Best Practices
- **Authentication**:
  - Supabase Auth (secure by default)
  - JWT tokens with expiration
  - HTTP-only cookies for tokens
  - Refresh token rotation
  - OTP for phone verification
  
- **Authorization**:
  - Row Level Security (RLS) in Supabase
  - Role-based access control (RBAC)
  - API route protection
  - Admin routes protected
  
- **Payment Security**:
  - PCI-DSS compliant (via Razorpay)
  - Never store card details
  - Payment signature verification
  - Webhook signature validation
  
- **Data Protection**:
  - HTTPS/TLS encryption (enforce)
  - Environment variables for secrets
  - Never expose API keys in client
  - Encrypt sensitive data at rest (optional)
  
- **Input Validation**:
  - Validate on client (UX) and server (security)
  - Sanitize user inputs (prevent XSS)
  - Use Zod schemas for validation
  - SQL injection prevention (Supabase ORM)
  
- **CSRF Protection**:
  - CSRF tokens on forms
  - SameSite cookie attribute
  
- **Rate Limiting**:
  - Protect login endpoints
  - Protect API routes
  - Use Redis for rate limit tracking
  - Implement exponential backoff
  
- **Security Headers**:
  - Content Security Policy (CSP)
  - X-Frame-Options
  - X-Content-Type-Options
  - Strict-Transport-Security
  
- **Logging & Monitoring**:
  - Log authentication attempts
  - Log failed payments
  - Log admin actions
  - Monitor suspicious activity
  - Set up alerts for anomalies
  
- **Compliance**:
  - GDPR compliance (if applicable)
  - Data retention policies
  - User data export/deletion
  - Cookie consent
  - Privacy policy

---

### 9. Additional Features

#### Nice to Have (Future Enhancements)
- **PWA (Progressive Web App)**:
  - Installable on mobile
  - Offline capability
  - Add to home screen prompt
  
- **Push Notifications**:
  - Order status updates
  - Flash sale alerts
  - Back-in-stock notifications
  - Abandoned cart reminders
  
- **Advanced Features**:
  - Size recommendation engine (AI-based)
  - Visual search (upload image to find similar)
  - Virtual try-on (AR)
  - Recently viewed products
  - Product comparison (side-by-side)
  - Gift cards & vouchers
  - Subscription/recurring orders
  - Pre-orders for upcoming products
  - Wishlist sharing
  
- **Multi-language Support**:
  - Hindi + English
  - Language switcher
  - RTL support (future)
  
- **Multi-currency** (if expanding internationally)

- **Advanced Analytics**:
  - Heatmaps (Hotjar/Clarity)
  - Session recordings
  - A/B testing
  - Conversion funnel analysis
  
- **Marketing Automation**:
  - Email/WhatsApp campaigns
  - Customer segmentation
  - Automated drip campaigns
  - Win-back campaigns
  
- **Social Features**:
  - Social login (Facebook, Apple)
  - Social sharing incentives
  - User-generated content (customer photos)
  
- **Loyalty Program**:
  - Points for purchases
  - Tier-based benefits
  - Birthday rewards
  
- **Live Chat**:
  - Customer support widget
  - Chatbot for FAQs
  - Live agent handoff
  
- **Advanced Inventory**:
  - Automated reorder points
  - Supplier management
  - Purchase orders
  - Demand forecasting

---

### 10. Development Phases & Timeline

#### Phase 1: Foundation & Setup (Week 1-2)
**Tasks:**
- [ ] Next.js 14 project setup with TypeScript
- [ ] Supabase project creation & configuration
- [ ] Database schema implementation
- [ ] Row Level Security (RLS) policies
- [ ] Authentication setup (email, phone OTP, social login)
- [ ] Basic UI components library (shadcn/ui)
- [ ] Design system setup (colors, typography, spacing)
- [ ] Environment configuration (dev, staging, prod)
- [ ] Git repository & branching strategy
- [ ] CI/CD pipeline setup (GitHub Actions/Vercel)

**Deliverables:**
- Working dev environment
- Database with schema
- Auth system functional
- Basic UI components

---

#### Phase 2: Core E-commerce - Products (Week 3-4)
**Tasks:**
- [ ] Product listing page (PLP) with filters & sort
- [ ] Product detail page (PDP) with variants
- [ ] Variant selector with real-time updates
- [ ] Image/video gallery (zoom, swipe)
- [ ] Related products section
- [ ] Size guide modal
- [ ] Product search functionality
- [ ] Category pages
- [ ] Breadcrumb navigation
- [ ] Product admin CRUD
- [ ] Variant management
- [ ] Media library
- [ ] Category & brand management
- [ ] CSV import/export for products

**Deliverables:**
- Fully functional product catalog
- Admin product management
- Responsive product pages

---

#### Phase 3: Shopping Flow (Week 5-6)
**Tasks:**
- [ ] Cart functionality (add, update, remove)
- [ ] Cart page with price breakdown
- [ ] Wishlist functionality
- [ ] Guest checkout
- [ ] Address management (add, edit, delete, select)
- [ ] Shipping method selection
- [ ] Checkout page (multi-step or single page)
- [ ] Order summary component
- [ ] Razorpay integration (order creation)
- [ ] Payment processing
- [ ] Payment verification (webhook)
- [ ] Order confirmation page
- [ ] Coupon application logic
- [ ] Referral code application

**Deliverables:**
- Complete shopping flow
- Payment gateway integrated
- Order creation functional

---

#### Phase 4: Order Management & Fulfillment (Week 7-8)
**Tasks:**
- [ ] Order processing system
- [ ] Order status management
- [ ] BlueDart API integration:
  - [ ] Pincode serviceability
  - [ ] Rate calculation
  - [ ] Shipment booking
  - [ ] Tracking API
  - [ ] Label generation
- [ ] Invoice PDF generation
- [ ] Email notifications (Resend/SendGrid):
  - [ ] Order confirmation
  - [ ] Shipping notification
  - [ ] Delivery confirmation
- [ ] WhatsApp integration:
  - [ ] Setup WhatsApp Business API
  - [ ] Create & get approval for templates
  - [ ] Send order updates
  - [ ] Send invoices
- [ ] Order tracking page (customer-facing)
- [ ] My Orders page
- [ ] Order details page
- [ ] Cancel order functionality
- [ ] Return/exchange request system
- [ ] Refund processing
- [ ] Admin order dashboard
- [ ] Admin order management
- [ ] Order search & filters
- [ ] Bulk order operations

**Deliverables:**
- Complete order lifecycle
- Shipping integration
- Notifications (email + WhatsApp)
- Customer order tracking
- Admin order management

---

#### Phase 5: POS System (Week 9-10)
**Tasks:**
- [ ] POS database schema (branches, counters, sellers)
- [ ] Branch management (CRUD)
- [ ] Counter management (CRUD)
- [ ] Seller/cashier management (CRUD)
- [ ] POS login system
- [ ] POS main interface:
  - [ ] Product search & selection
  - [ ] Barcode scanning support
  - [ ] Cart management
  - [ ] Customer search/creation
  - [ ] Discount application
  - [ ] Payment processing (cash, card, UPI)
  - [ ] Split payment support
- [ ] Receipt generation & printing (ESC/POS)
- [ ] Invoice sent via email & WhatsApp (POS)
- [ ] POS order syncing with main system
- [ ] Branch-wise inventory management
- [ ] Stock transfer between branches
- [ ] POS shift management
- [ ] End-of-day reconciliation
- [ ] POS offline mode (service worker)
- [ ] POS reports (sales by seller, branch, etc.)
- [ ] Razorpay POS terminal integration
- [ ] Hardware integration guide (printer, scanner, cash drawer)

**Deliverables:**
- Fully functional POS system
- Branch & counter management
- POS sales processing
- Offline capability
- Receipt printing
- POS-specific reports

---

#### Phase 6: Admin Dashboard & Marketing (Week 11-12)
**Tasks:**
- [ ] Admin dashboard home (metrics, charts)
- [ ] Customer management (list, details, segments)
- [ ] Coupon system:
  - [ ] Coupon CRUD
  - [ ] Coupon validation logic
  - [ ] Coupon analytics
- [ ] Referral system:
  - [ ] Referral code generation
  - [ ] Referral tracking
  - [ ] Reward crediting
  - [ ] Referral dashboard (customer-facing)
- [ ] Banner management
- [ ] Promotions/offers management
- [ ] Blog system:
  - [ ] Blog post CRUD
  - [ ] Categories & tags
  - [ ] Blog listing & detail pages
- [ ] Static pages editor (About, Policies, etc.)
- [ ] Navigation menu builder
- [ ] Homepage section customization
- [ ] User & role management
- [ ] Settings pages:
  - [ ] General settings
  - [ ] Payment settings
  - [ ] Shipping settings
  - [ ] Tax settings
  - [ ] Email settings
  - [ ] WhatsApp settings
  - [ ] POS settings
  - [ ] Notification settings
  - [ ] Return/refund settings

**Deliverables:**
- Complete admin panel
- Marketing tools (coupons, referrals, banners)
- Content management (blog, pages)
- Comprehensive settings

---

#### Phase 7: Reports & Analytics (Week 13)
**Tasks:**
- [ ] Sales reports:
  - [ ] By date range
  - [ ] By channel (online vs POS)
  - [ ] By branch
  - [ ] By category
  - [ ] By payment method
  - [ ] By seller
- [ ] Product performance reports
- [ ] Customer analytics
- [ ] Inventory reports
- [ ] Financial reports
- [ ] Coupon usage reports
- [ ] Referral reports
- [ ] Export functionality (CSV, PDF, Excel)
- [ ] Dashboard charts & visualizations

**Deliverables:**
- Comprehensive reporting system
- Data visualization
- Export capabilities

---

#### Phase 8: Testing & Quality Assurance (Week 14-15)
**Tasks:**
- [ ] Unit testing (Jest):
  - [ ] Utility functions
  - [ ] API routes
  - [ ] Business logic
- [ ] Integration testing:
  - [ ] Database operations
  - [ ] External API integrations
- [ ] E2E testing (Playwright):
  - [ ] Shopping flow
  - [ ] Checkout & payment
  - [ ] Order management
  - [ ] POS flow
  - [ ] Admin operations
- [ ] Security testing:
  - [ ] Penetration testing
  - [ ] SQL injection prevention
  - [ ] XSS prevention
  - [ ] CSRF protection
- [ ] Performance testing:
  - [ ] Load testing
  - [ ] Lighthouse audits
  - [ ] Core Web Vitals
- [ ] Cross-browser testing (Chrome, Safari, Firefox, Edge)
- [ ] Mobile device testing (iOS, Android)
- [ ] Accessibility testing (WCAG compliance)
- [ ] Bug fixing & refinements

**Deliverables:**
- Comprehensive test suite
- Bug-free application
- Performance optimized
- Security hardened

---

#### Phase 9: Polish & Optimization (Week 16-17)
**Tasks:**
- [ ] UI/UX refinements based on testing
- [ ] Mobile responsiveness fine-tuning
- [ ] Animation & micro-interactions
- [ ] Error handling improvements
- [ ] Loading state optimizations
- [ ] Empty state designs
- [ ] 404 & error pages
- [ ] SEO optimization:
  - [ ] Meta tags
  - [ ] Structured data (Schema.org)
  - [ ] Sitemap generation
  - [ ] Robots.txt
  - [ ] Image alt texts
- [ ] Performance optimization:
  - [ ] Image optimization
  - [ ] Code splitting
  - [ ] Lazy loading
  - [ ] Caching strategies
- [ ] Analytics integration (Google Analytics, Tag Manager)
- [ ] Backup & disaster recovery setup
- [ ] Documentation:
  - [ ] API documentation
  - [ ] Admin user guide
  - [ ] POS user guide
  - [ ] Developer documentation

**Deliverables:**
- Polished, production-ready app
- SEO optimized
- Comprehensive documentation

---

#### Phase 10: Deployment & Launch (Week 18)
**Tasks:**
- [ ] Production environment setup
- [ ] Domain & SSL configuration
- [ ] Vercel/AWS deployment
- [ ] Supabase production setup
- [ ] Environment variables configuration
- [ ] Database migration to production
- [ ] Seed initial data (categories, settings)
- [ ] Payment gateway (Razorpay) live mode
- [ ] Shipping (BlueDart) live mode
- [ ] WhatsApp Business API live setup
- [ ] Email service (Resend/SendGrid) live setup
- [ ] Monitoring & logging setup (Sentry, LogRocket)
- [ ] Backup automation
- [ ] CDN configuration
- [ ] Security headers configuration
- [ ] Rate limiting setup
- [ ] Final pre-launch checklist
- [ ] Soft launch (beta testing with select users)
- [ ] Launch 🚀
- [ ] Post-launch monitoring
- [ ] Bug hotfixes (if any)

**Deliverables:**
- Live production application
- Monitoring & logging active
- Backups configured
- Launch successful

---

#### Post-Launch (Ongoing)
- [ ] Customer feedback collection
- [ ] Feature requests tracking
- [ ] Bug fixes & maintenance
- [ ] Performance monitoring
- [ ] Security updates
- [ ] Dependency updates
- [ ] New feature development (backlog)
- [ ] Marketing campaigns
- [ ] A/B testing
- [ ] Continuous improvement

---

### 11. Final Deliverables Checklist

#### Code & Repository
- [ ] Complete Next.js application source code
- [ ] TypeScript with strict mode
- [ ] ESLint & Prettier configured
- [ ] Git repository with clean history
- [ ] Meaningful commit messages
- [ ] Feature branches merged
- [ ] Production-ready main branch

#### Database & Backend
- [ ] Supabase project with schema
- [ ] Row Level Security (RLS) policies
- [ ] Database indexes optimized
- [ ] Seed data scripts
- [ ] Database backup strategy

#### Admin Dashboard
- [ ] Fully functional admin panel
- [ ] All CRUD operations
- [ ] Reports & analytics
- [ ] Settings & configuration
- [ ] User & role management

#### Customer Frontend
- [ ] Responsive, mobile-first design
- [ ] All e-commerce pages
- [ ] Shopping cart & checkout
- [ ] User account & orders
- [ ] Wishlist & saved items
- [ ] Policy & info pages

#### POS System
- [ ] Web-based POS interface
- [ ] Branch & counter management
- [ ] Seller management
- [ ] Sales processing
- [ ] Receipt printing
- [ ] Offline mode
- [ ] Shift management

#### Integrations
- [ ] Razorpay (online & POS)
- [ ] BlueDart shipping
- [ ] WhatsApp Business API
- [ ] Email service
- [ ] Analytics (Google Analytics)

#### Documentation
- [ ] README with setup instructions
- [ ] Environment variables guide
- [ ] API documentation
- [ ] Database schema documentation
- [ ] Deployment guide
- [ ] Admin user manual
- [ ] POS user manual
- [ ] Troubleshooting guide

#### Testing
- [ ] Unit tests (Jest)
- [ ] Integration tests
- [ ] E2E tests (Playwright)
- [ ] Test coverage reports

#### Performance & Security
- [ ] Lighthouse score 90+
- [ ] Core Web Vitals optimized
- [ ] Security headers configured
- [ ] SSL/TLS enforced
- [ ] Rate limiting implemented
- [ ] Input validation & sanitization

#### Deployment
- [ ] Production environment live
- [ ] Domain configured with SSL
- [ ] CDN setup
- [ ] Monitoring & logging active
- [ ] Backup automation
- [ ] Disaster recovery plan

---

### 12. Code Quality Standards

#### TypeScript
- [ ] Strict mode enabled
- [ ] Proper type definitions (no `any` unless absolutely necessary)
- [ ] Interfaces for complex objects
- [ ] Enums for constant values
- [ ] Type inference where possible

#### Code Style
- [ ] ESLint configured with recommended rules
- [ ] Prettier for consistent formatting
- [ ] Consistent naming conventions:
  - PascalCase for components
  - camelCase for variables/functions
  - UPPER_SNAKE_CASE for constants
- [ ] Meaningful variable/function names
- [ ] DRY principle (Don't Repeat Yourself)
- [ ] SOLID principles where applicable

#### Comments & Documentation
- [ ] JSDoc comments for functions
- [ ] Inline comments for complex logic
- [ ] TODO comments for future improvements
- [ ] README files in major directories

#### Git Workflow
- [ ] Feature branch workflow
- [ ] Meaningful commit messages:
  - Format: `type(scope): description`
  - Types: feat, fix, docs, style, refactor, test, chore
  - Example: `feat(cart): add coupon application logic`
- [ ] Pull requests for code review
- [ ] No direct commits to main

#### Error Handling
- [ ] Try-catch blocks for async operations
- [ ] User-friendly error messages
- [ ] Error boundaries in React
- [ ] Server-side error logging
- [ ] Client-side error tracking (Sentry)

#### Testing
- [ ] Unit tests for business logic
- [ ] Integration tests for API routes
- [ ] E2E tests for critical flows
- [ ] Test coverage > 70%
- [ ] Tests run in CI/CD pipeline

---

### 13. Success Metrics & KPIs

#### Technical Metrics# E-Commerce Application - Complete Development Specification (Master Prompt)

## Project Overview
Build a production-ready, mobile-first e-commerce application for a clothing store with omnichannel capabilities (online + POS), using Next.js 14+ with App Router, Supabase backend, and Indian payment/shipping integrations.

---

## Tech Stack Requirements

### Frontend
- **Framework**: Next.js 14+ (App Router, Server Components, Server Actions)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS with mobile-first approach
- **UI Components**: shadcn/ui + Radix UI primitives
- **State Management**: Zustand for client state, React Context where needed
- **Form Handling**: React Hook Form with Zod validation
- **Image Optimization**: Next.js Image component with lazy loading
- **Charts/Analytics**: Recharts or Chart.js
- **PDF Generation**: React-PDF or jsPDF for invoices

### Backend & Database
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth with email/phone OTP
- **Storage**: Supabase Storage for images/videos/invoices
- **API**: Next.js API Routes + Supabase Edge Functions
- **Real-time**: Supabase Realtime for order tracking & POS sync
- **Caching**: Redis (Upstash) for session management & rate limiting

### Integrations
- **Payment Gateway**: Razorpay (UPI, Cards, Wallets, EMI, POS terminals)
- **Shipping**: BlueDart API integration
- **Messaging**: WhatsApp Business API (Twilio/Meta/Gupshup) for notifications
- **Email**: Resend or SendGrid for transactional emails
- **SMS**: Backup SMS service (MSG91) for critical notifications

### POS Hardware Compatibility
- **Receipt Printer**: ESC/POS compatible thermal printers
- **Barcode Scanner**: USB/Bluetooth scanners
- **Cash Drawer**: RJ11/USB cash drawer integration
- **Card Reader**: Razorpay POS terminal integration

---

## Core Features & Pages

### 1. Customer-Facing Pages (Online Store)

#### A. Product Pages
- **Home Page**: 
  - Hero section with promotional banners
  - Featured products carousel
  - Categories grid
  - Offers/deals section
  - New arrivals
  - Best sellers
  
- **Product Listing Page (PLP)**: 
  - Filters: price range, size, color, category, brand, discount
  - Sort: price (low-high, high-low), newest, popularity, rating
  - Grid/List view toggle
  - Pagination/infinite scroll
  - Quick view modal
  - Active filter chips
  - Results count
  
- **Product Detail Page (PDP)**:
  - Image/video gallery with zoom & 360° view (swipeable on mobile)
  - Product variants selector (size, color) with real-time stock check
  - Variant-specific media gallery
  - Size guide modal with measurement chart
  - Stock availability indicator
  - Add to cart / Buy now CTAs
  - Product details accordion (description, materials, care instructions)
  - Related products & frequently bought together
  - Customer reviews & ratings with filters
  - Breadcrumb navigation
  - Social share buttons
  - Wishlist toggle
  
#### B. Shopping Flow
- **Cart Page**: 
  - Product list with thumbnails
  - Quantity adjustment (+/- buttons)
  - Size/variant change without removing
  - Remove item
  - Move to wishlist option
  - Apply coupon code with validation
  - Saved for later section
  - Price breakdown (subtotal, discount, shipping, GST, total)
  - Checkout CTA
  - Continue shopping link
  - Empty cart state
  
- **Checkout Page**:
  - Multi-step or single-page checkout
  - Guest checkout option with phone/email
  - Login/Signup option for registered users
  - Delivery address section:
    - Saved addresses selection (radio buttons)
    - Add new address form
    - Pincode-based city/state autofill
    - Address type (Home/Office)
    - Set as default option
  - Shipping method selection (Standard/Express with delivery dates)
  - Payment method selection:
    - Razorpay (Cards, UPI, Wallets, Net Banking, EMI)
    - Cash on Delivery (if enabled)
    - Wallet/Credits
  - Apply coupon/referral code
  - Gift message option
  - Order summary sidebar (sticky on desktop)
  - Terms & conditions checkbox
  - Place order button
  
- **Order Confirmation Page**: 
  - Order success message
  - Order ID & details
  - Estimated delivery date
  - Tracking information
  - Invoice download link
  - Continue shopping CTA
  - Share order via WhatsApp

#### C. User Account Pages
- **Login/Signup**: 
  - Email/Phone with OTP verification
  - Social login (Google, Facebook)
  - Remember me option
  - Forgot password flow
  
- **My Account Dashboard**: 
  - Welcome message
  - Quick stats (orders, wishlist count, wallet balance)
  - Recent orders preview
  - Quick actions (track order, manage addresses)
  
- **Orders Page**: 
  - Order history with filters (status, date range)
  - Order cards with:
    - Order ID, date, total
    - Product thumbnails
    - Status badge
    - Action buttons (track, cancel, return, buy again)
  - Search orders
  - Export orders (CSV/PDF)
  
- **Order Details Page**:
  - Product details with images
  - Pricing breakdown
  - Shipping address
  - Payment method & status
  - Order timeline/stepper
  - Real-time tracking with BlueDart integration
  - Download invoice (PDF)
  - WhatsApp tracking link
  - Cancel order (if not shipped)
  - Return/Exchange request (within return window)
  - Write review (after delivery)
  
- **Order Tracking Page**: 
  - Live tracking map with BlueDart integration
  - Status updates timeline
  - Estimated delivery time
  - Delivery partner details
  - Contact support option
  
- **Addresses Page**: 
  - List of saved addresses
  - Add/edit/delete addresses
  - Set default address
  - Address validation
  
- **Profile Page**: 
  - Edit personal information (name, email, phone)
  - Change password
  - Profile picture upload
  - Delete account option
  
- **Wishlist Page**: 
  - Saved products grid
  - Move to cart button
  - Remove from wishlist
  - Share wishlist
  - Stock availability indicator
  
- **Wallet/Credits**: 
  - Current balance display
  - Transaction history
  - Referral earnings tracker
  - Refund credits
  - Add money option

#### D. Engagement Pages
- **Coupons Page**: 
  - Available coupons grid/list
  - Coupon card with:
    - Code & discount details
    - Validity period
    - Minimum order value
    - Copy code button
    - Apply directly option
  - Filter by category/discount type
  - Expired coupons (greyed out)
  
- **Referral Page**: 
  - Unique referral code/link display
  - How it works section
  - Referral earnings tracker
  - Referral history (successful referrals)
  - Share buttons (WhatsApp, Facebook, Twitter, Copy link)
  - Terms & conditions
  
- **Reviews Page**: 
  - My reviews list
  - Write new review
  - Edit/delete existing reviews
  - Upload images with review
  - Rating breakdown
  
- **Blog/Content Pages**: 
  - Blog listing with categories
  - Blog detail page
  - Fashion tips, styling guides
  - Search functionality

#### E. Policy & Info Pages
- **About Us**: Company story, mission, values
- **Contact Us**: 
  - Contact form (name, email, phone, message)
  - Email & phone display
  - WhatsApp business link
  - Store locations (if physical stores)
  - Working hours
  
- **Shipping & Delivery Policy**: Delivery timelines, charges, areas covered
- **Return & Exchange Policy**: Return window, conditions, process
- **Refund Policy**: Refund timelines, methods
- **Privacy Policy**: Data collection, usage, protection
- **Terms & Conditions**: User agreement, limitations
- **FAQ**: Accordion-style Q&A organized by category
- **Size Guide**: Size charts for different categories
- **Track Order**: Public tracking (without login) via Order ID + Phone

---

### 2. Admin Dashboard

#### A. Dashboard Home
- **Key Metrics (Today/Week/Month/Custom)**:
  - Total revenue
  - Orders count (online + POS)
  - New customers
  - Average order value
  - Top-selling products
  - Low stock alerts
  - Pending orders count
  
- **Charts**:
  - Revenue trend (line chart)
  - Sales by channel (online vs POS)
  - Sales by category (pie chart)
  - Orders by status (bar chart)
  
- **Recent Activity**:
  - Latest orders
  - Low stock products
  - Pending returns/refunds
  - Customer reviews

#### B. Product Management
- **Products List**: 
  - Data table with search, filters, bulk actions
  - Columns: Image, Name, SKU, Category, Price, Stock, Status, Actions
  - Bulk operations: Delete, Enable/Disable, Export
  - Import products (CSV/Excel)
  
- **Add/Edit Product**:
  - Basic info:
    - Product name
    - Short description
    - Long description (rich text editor)
    - SKU (auto-generated option)
    - Brand
    - Category & subcategory
    - Tags
  - Pricing:
    - MRP (Maximum Retail Price)
    - Selling price
    - Discount percentage (auto-calculated)
    - Cost price (for profit tracking)
    - Tax/GST rate
  - Inventory:
    - Track inventory toggle
    - Stock quantity (if simple product)
    - Stock status (In Stock/Out of Stock/Pre-order)
    - Low stock threshold
    - Allow backorders
  - Images/Videos:
    - Upload multiple images
    - Set featured image
    - Upload product videos
    - Image alt text for SEO
  - Variants:
    - Enable variants toggle
    - Add variant attributes (size, color, material)
    - Generate all combinations
    - Variant-specific fields:
      - SKU
      - Price adjustment
      - Stock quantity
      - Images/videos
      - Enable/disable
  - SEO:
    - Meta title
    - Meta description
    - URL slug
    - Focus keyword
  - Shipping:
    - Weight
    - Dimensions (L x W x H)
    - Shipping class
  - Advanced:
    - Related products
    - Cross-sell products
    - Up-sell products
    - Product tags
  
- **Variants Management**:
  - Create variant attributes (global)
  - Bulk variant creation
  - Variant-specific pricing/stock/media
  - Import variants (CSV)
  - Stock adjustment log
  
- **Categories**:
  - Hierarchical category tree
  - Add/edit/delete categories
  - Category image
  - Category description
  - SEO fields
  - Display order
  
- **Brands**:
  - Add/edit/delete brands
  - Brand logo
  - Brand description
  
- **Media Library**: 
  - Upload images/videos
  - Organize in folders
  - Search & filter
  - Bulk delete
  - Image editing (crop, resize)
  - Storage usage stats

#### C. Order Management
- **Orders Dashboard**: 
  - Stats cards (pending, processing, shipped, delivered, cancelled, returned)
  - Orders by channel (online vs POS)
  - Orders by payment method
  
- **Orders List**: 
  - Data table with filters:
    - Order status
    - Payment status
    - Date range
    - Channel (online/POS)
    - Branch (for POS)
    - Payment method
  - Search by Order ID, Customer name, Phone
  - Columns: Order ID, Date, Customer, Channel, Items, Total, Payment Status, Order Status, Actions
  - Bulk actions: Export, Print invoices, Update status
  
- **Order Details**:
  - Order information:
    - Order ID, Date, Channel
    - Customer details (name, email, phone)
    - Billing & shipping address
  - Order items:
    - Product details with image
    - SKU, variant
    - Quantity, price
  - Payment information:
    - Payment method
    - Payment status
    - Transaction ID
    - Razorpay details
  - Shipping information:
    - Shipping method
    - Tracking number
    - BlueDart AWB number
    - Estimated delivery
  - Order timeline/activity log
  - Actions:
    - Update order status
    - Update payment status
    - Generate BlueDart shipping label
    - Print invoice
    - Send invoice via email/WhatsApp
    - Process refund
    - Add internal notes
    - Cancel order
    - Mark as delivered
  - Customer order history
  
- **POS Orders**:
  - Same as online orders
  - Additional info:
    - Branch name
    - Counter number
    - Seller/Cashier name
    - Cash received/change given (for cash payments)

#### D. Customer Management
- **Customers List**: 
  - Data table with search & filters
  - Columns: Name, Email, Phone, Orders Count, Total Spent, Registration Date, Status
  - Filter by: Customer type (retail/wholesale), Order count, Total spent range, Registration date
  - Search by name, email, phone
  
- **Customer Details**:
  - Profile information
  - Order history with stats
  - Saved addresses
  - Wishlist
  - Reviews
  - Wallet balance & transactions
  - Referrals made
  - Account status (active/banned)
  - Internal notes
  - Send message (email/WhatsApp)
  
- **Customer Groups**:
  - Create customer segments
  - Assign special pricing
  - Targeted marketing
  
- **Banned/Blocked Users**: 
  - Fraud prevention
  - Block by email/phone/IP
  - Unblock option

#### E. Marketing & Promotions
- **Coupons Management**:
  - Coupons list with search & filters
  - Add/Edit Coupon:
    - Coupon code (auto-generate option)
    - Description
    - Discount type:
      - Percentage discount
      - Flat discount
      - Free shipping
      - Buy X Get Y
    - Discount value
    - Maximum discount (for percentage)
    - Minimum order value
    - Usage restrictions:
      - Usage limit per coupon
      - Usage limit per customer
      - First order only
      - Specific customers/groups
    - Product/Category restrictions:
      - Applicable to all products
      - Specific products
      - Specific categories
      - Exclude sale items
    - Validity:
      - Start date & time
      - End date & time
    - Status (active/inactive)
  - Coupon analytics:
    - Usage count
    - Revenue generated
    - Discount given
  
- **Referral Program Settings**:
  - Enable/disable program
  - Referrer reward:
    - Reward type (flat/percentage)
    - Reward amount
    - Reward as (wallet credit/coupon)
  - Referee reward:
    - Discount type
    - Discount amount
    - Minimum order value for reward
  - Terms & conditions
  - Reward expiry period
  
- **Offers/Promotions**:
  - Flash sales:
    - Set start/end time
    - Select products
    - Discount percentage
    - Countdown timer
  - Bundle deals:
    - Create product bundles
    - Bundle pricing
  - Buy X Get Y offers
  
- **Banners Management**:
  - Homepage banners
  - Category page banners
  - Promotional banners
  - Upload images (desktop & mobile)
  - Link to URL/Product/Category
  - Display order
  - Schedule (start/end date)
  - Active status

#### F. Content Management
- **Blog Posts**: 
  - Posts list
  - Add/Edit Post:
    - Title
    - Content (rich text editor)
    - Featured image
    - Excerpt
    - Category
    - Tags
    - Author
    - SEO fields
    - Publish status (draft/published)
    - Publish date
  - Categories & tags management
  
- **Pages**: 
  - Edit policy pages:
    - About Us
    - Shipping Policy
    - Return Policy
    - Refund Policy
    - Privacy Policy
    - Terms & Conditions
  - Page builder (sections/blocks)
  - SEO fields
  
- **Navigation Menu**: 
  - Manage header menu
  - Manage footer menu
  - Drag & drop menu builder
  - Mega menu support
  
- **Homepage Sections**: 
  - Customize featured products
  - Hero slider
  - Category grid
  - Promotional sections
  - Testimonials
  - Drag & drop section reordering

#### G. POS (Point of Sale) Management

- **POS Branches**:
  - Branches list
  - Add/Edit Branch:
    - Branch name
    - Branch code
    - Address (full address with pincode)
    - Contact person name
    - Phone number
    - Email
    - Working hours
    - Number of counters
    - Status (active/inactive)
    - GST number (if different)
  - Branch-wise reports
  
- **Counters Management**:
  - Counters list by branch
  - Add/Edit Counter:
    - Counter number
    - Branch assignment
    - Counter name/label
    - Assigned devices (POS terminal ID)
    - Printer assigned
    - Cash drawer assigned
    - Status (active/inactive)
  - Counter activity log
  
- **Sellers/Cashiers Management**:
  - Sellers list
  - Add/Edit Seller:
    - Full name
    - Employee ID
    - Email
    - Phone
    - Assigned branch
    - Assigned counter (can be multiple)
    - Role (Cashier/Store Manager)
    - Login credentials
    - Commission settings (if applicable)
    - Status (active/inactive)
  - Seller performance reports:
    - Sales by seller
    - Orders processed
    - Average order value
    - Customer ratings
  
- **POS Inventory**:
  - Branch-wise stock levels
  - Stock transfer between branches
  - Stock adjustment
  - Low stock alerts by branch
  - Branch-wise inventory reports

#### H. Reports & Analytics
- **Sales Reports**:
  - Daily/Weekly/Monthly/Custom range
  - Sales by channel (online vs POS vs total)
  - Sales by branch (for POS)
  - Sales by category
  - Sales by payment method
  - Sales by seller/cashier
  - Hourly sales trend
  - Export to CSV/PDF/Excel
  
- **Product Performance**:
  - Best sellers (by quantity & revenue)
  - Slow movers
  - Out of stock products
  - Low stock alerts
  - Product views & conversion rate
  - Variant-wise sales
  
- **Customer Analytics**:
  - New vs returning customers
  - Customer lifetime value
  - Average order value
  - Customer acquisition by channel
  - Customer retention rate
  - Customer segmentation
  
- **Coupon Usage Report**:
  - Most used coupons
  - Revenue impact
  - Discount given
  - Redemption rate
  
- **Inventory Report**:
  - Current stock levels
  - Stock value
  - Low stock alerts
  - Stock movement (in/out)
  - Dead stock
  - Branch-wise inventory
  
- **Financial Reports**:
  - Revenue vs expenses
  - Profit margins
  - Tax collected (GST)
  - Payment gateway charges
  - Refunds & returns
  
- **Referral Reports**:
  - Total referrals
  - Successful conversions
  - Revenue from referrals
  - Top referrers

#### I. Settings & Configuration
- **General Settings**: 
  - Store name
  - Store logo
  - Favicon
  - Contact email
  - Contact phone
  - Store address
  - Currency
  - Timezone
  - Date/time format
  - Default language
  
- **Payment Settings**: 
  - Razorpay configuration:
    - API Key ID
    - API Secret Key
    - Test/Live mode toggle
    - Webhook URL
    - Enable payment methods (UPI, Cards, Wallets, etc.)
  - Cash on Delivery:
    - Enable/disable
    - Maximum order value
    - Applicable regions (pincodes)
  - Wallet/Credits settings
  
- **Shipping Settings**: 
  - BlueDart API configuration:
    - API URL
    - License Key
    - Customer Code
    - Test/Live mode
    - Webhook URL
  - Shipping zones & rates:
    - Zone name
    - Regions (states/pincodes)
    - Shipping methods:
      - Standard (days, cost)
      - Express (days, cost)
    - Free shipping threshold
    - Weight-based pricing
  - COD availability by pincode
  
- **Tax Settings**: 
  - Enable/disable GST
  - GST number
  - Tax rates by product category
  - Interstate vs intrastate tax
  - Tax display settings
  - HSN code management
  
- **WhatsApp Settings**:
  - WhatsApp Business API provider (Twilio/Meta/Gupshup)
  - API credentials:
    - Account SID / Access Token
    - Auth Token / App Secret
    - WhatsApp Business Phone Number
    - Webhook URL
  - Message templates:
    - Order confirmation template
    - Order shipped template
    - Order delivered template
    - OTP template
    - Return/refund template
  - Template variables mapping
  - Test message functionality
  - Enable/disable per event:
    - Order confirmation (online & POS)
    - Payment confirmation
    - Shipping updates
    - Delivery confirmation
    - Return/refund updates
    - Promotional messages (opt-in required)
  
- **Email Settings**:
  - Email provider (Resend/SendGrid)
  - API key
  - From email & name
  - Email templates:
    - Order confirmation
    - Shipping notification
    - Delivery confirmation
    - Password reset
    - Account creation
    - Invoice
  - Template customization (header, footer, branding)
  - Enable/disable per event
  
- **SMS Settings** (Backup):
  - SMS provider (MSG91)
  - API key
  - Sender ID
  - Message templates
  - Enable for critical notifications only
  
- **POS Settings**:
  - Enable/disable POS module
  - Default tax settings for POS
  - Receipt printer settings:
    - Printer type (ESC/POS)
    - Connection type (USB/Network/Bluetooth)
    - Paper size
    - Receipt header/footer text
    - Print logo on receipt
  - Barcode scanner settings
  - Cash drawer settings
  - Razorpay POS terminal integration
  - Offline mode settings
  
- **Notification Settings**:
  - Configure triggers for:
    - Order placed (customer & admin)
    - Payment received
    - Order shipped
    - Order delivered
    - Order cancelled
    - Return requested
    - Refund processed
    - Low stock alert (admin)
    - New customer signup (admin)
  - Channel selection (Email/WhatsApp/SMS) per trigger
  
- **Return/Refund Settings**:
  - Return window (7/14/30 days)
  - Returnable categories
  - Return reasons list
  - Auto-approval rules
  - Refund method preference (original source/wallet)
  - Restocking fee (if any)
  
- **Security Settings**:
  - Two-factor authentication
  - Password policy
  - Session timeout
  - IP whitelist for admin
  - Rate limiting
  
- **SEO Settings**:
  - Default meta title/description
  - Social media image
  - Google Analytics ID
  - Google Tag Manager ID
  - Facebook Pixel ID
  - Sitemap generation
  - Robots.txt editor
  
- **Backup & Maintenance**:
  - Database backup schedule
  - Backup history
  - Restore options
  - Maintenance mode toggle

#### J. User & Role Management
- **Admin Users**:
  - Users list
  - Add/Edit Admin User:
    - Name
    - Email
    - Phone
    - Role assignment
    - Status (active/inactive)
  
- **Roles & Permissions**:
  - Create/Edit Roles:
    - Super Admin (all permissions)
    - Admin
    - Store Manager
    - Inventory Manager
    - Customer Support
    - POS Cashier
    - POS Manager
  - Granular permissions:
    - Dashboard (view)
    - Products (view, add, edit, delete)
    - Orders (view, edit, refund)
    - Customers (view, edit, delete)
    - Marketing (view, edit)
    - Reports (view, export)
    - Settings (view, edit)
    - POS (access, view, transact)
    - Users (view, add, edit, delete)

---

### 3. POS (Point of Sale) Application

#### A. POS Interface (Web-based)
- **Login Screen**:
  - Branch selection
  - Counter number input
  - Seller/Cashier login (email/ID + password)
  - Remember me option
  
- **Main POS Screen** (Single Page):
  - **Top Bar**:
    - Branch & counter info
    - Logged-in seller name
    - Current date & time
    - Shift duration
    - Logout button
  
  - **Left Panel - Product Search & Add**:
    - Search bar (product name, SKU, barcode)
    - Barcode scanner input
    - Category quick filters
    - Product grid/list:
      - Product image
      - Name
      - SKU
      - Price
      - Stock availability
      - Add to cart button
    - Pagination
  
  - **Center Panel - Cart**:
    - Cart items list:
      - Product image & name
      - SKU & variant
      - Quantity control (+/-)
      - Unit price
      - Line total
      - Remove button
    - Empty cart button
    - Cart totals:
      - Subtotal
      - Discount (if applied)
      - GST breakdown
      - Grand total
    - Discount section:
      - Apply coupon code
      - Manual discount (percentage/flat)
      - Reason for discount (required)
  
  - **Right Panel - Customer & Checkout**:
    - Customer search:
      - Search by phone/email/name
      - Guest customer option
      - Create new customer (quick form)
    - Selected customer info:
      - Name
      - Phone
      - Email
      - Loyalty points (if any)
    - Payment section:
      - Payment method selection:
        - Cash
        - Card (Razorpay POS)
        - UPI
        - Wallet/Credits
        - Split payment
      - Amount tendered (for cash)
      - Change to return (auto-calculated)
    - Action buttons:
      - Hold sale (save for later)
      - Complete sale
      - Park sale (pause)
  
- **Sale Completion Flow**:
  1. Add products to cart
  2. Select/Add customer
  3. Apply discount/coupon (optional)
  4. Select payment method
  5. Process payment
  6. Print/Send receipt
  7. Clear cart for next customer
  
- **Receipt Generation**:
  - Auto-print on thermal printer
  - Receipt contains:
    - Store logo & name
    - Branch address & GSTIN
    - Invoice number
    - Date & time
    - Cashier name
    - Counter number
    - Customer details (if available)
    - Itemized product list (name, qty, price, total)
    - Subtotal
    - Discount details
    - GST breakdown (CGST, SGST, IGST)
    - Grand total
    - Payment method
    - Amount tendered & change (for cash)
    - Return policy summary
    - Footer message (Thank you, etc.)
    - Barcode/QR for digital receipt
  - Options:
    - Print receipt
    - Email receipt
    - WhatsApp receipt (send PDF)
    - SMS receipt link
    - No receipt (skip)

#### B. POS Features
- **Barcode Scanning**:
  - Scan product barcode to add to cart
  - Auto-increment quantity if same product
  - Support for custom SKU barcodes
  
- **Inventory Check**:
  - Real-time stock availability
  - Low stock warning
  - Out of stock prevention
  
- **Customer Management**:
  - Quick customer creation
  - Customer search & select
  - View customer order history
  - Loyalty points display
  
- **Discounts & Coupons**:
  - Apply coupon codes
  - Manager-authorized manual discounts
  - Reason tracking for discounts
  
- **Payment Processing**:
  - Cash handling:
    - Enter amount tendered
    - Auto-calculate change
    - Cash drawer integration (auto-open)
  - Card payments:
    - Razorpay POS terminal integration
    - Tap/Swipe/Chip
    - Digital wallets (Paytm, PhonePe, etc.)
  - Split payments (cash + card, etc.)
  - Partial payment & layaway (hold order)
  
- **Order Management**:
  - Hold sales (save incomplete orders)
  - Retrieve held sales
  - Cancel sale (with reason)
  - View today's sales
  - Search past transactions
  
- **Returns & Exchanges** (via POS):
  - Search order by invoice number
  - Select items to return
  - Process refund (cash/original method)
  - Exchange for different product
  - Adjust inventory
  
- **End of Day (Shift Close)**:
  - Shift summary:
    - Total sales count
    - Total revenue
    - Payment method breakdown
    - Cash in drawer
    - Expected vs actual cash
    - Discounts given
  - Declare cash (cash reconciliation)
  - Print shift report
  - Close shift (logout)

#### C. POS Offline Mode
- **Offline Functionality**:
  - Service worker for offline access
  - Local storage for cart & products
  - Queue transactions when offline
  - Sync when back online
  - Conflict resolution
  
- **Offline Features Available**:
  - Add products to cart
  - Complete cash sales
  - Generate invoices
  - Search local product cache
  
- **Sync on Reconnect**:
  - Upload pending transactions
  - Update inventory
  - Fetch latest product data
  - Notify admin of offline sales

#### D. POS Hardware Integration
- **Receipt Printer**:
  - ESC/POS command support
  - Auto-print on sale completion
  - Manual reprint option
  - Print kitchen orders (if F&B)
  
- **Barcode Scanner**:
  - USB/Bluetooth connectivity
  - Auto-focus on scan input
  - Beep confirmation
  
- **Cash Drawer**:
  - RJ11 connection to printer
  - Auto-open on cash payment
  - Manual open (with authorization)
  
- **Razorpay POS Terminal**:
  - Bluetooth/USB connectivity
  - Payment initiation from POS app
  - Status callbacks
  - Receipt printing

---

### 4. Database Schema (Supabase PostgreSQL)

```sql
-- Users & Authentication
users
- id (uuid, primary key) - Supabase Auth user ID
- email (text, unique)
- phone (text, unique)
- full_name (text)
- profile_image_url (text)
- user_type (enum: 'customer', 'admin', 'seller')
- referral_code (text, unique, indexed)
- referred_by (uuid, foreign key → users.id)
- wallet_balance (decimal, default 0)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- User Roles & Permissions
roles
- id (uuid, primary key)
- name (text, unique) - 'super_admin', 'admin', 'store_manager', etc.
- permissions (jsonb) - Array of permission strings
- created_at (timestamp)

user_roles
- user_id (uuid, foreign key → users.id)
- role_id (uuid, foreign key → roles.id)
- PRIMARY KEY (user_id, role_id)

-- POS: Branches
branches
- id (uuid, primary key)
- branch_name (text, not null)
- branch_code (text, unique, not null)
- address_line1 (text)
- address_line2 (text)
- city (text)
- state (text)
- pincode (text)
- contact_person (text)
- phone (text)
- email (text)
- working_hours (jsonb) - {mon: "9-6", tue: "9-6", ...}
- number_of_counters (integer)
- gst_number (text)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- POS: Counters
counters
- id (uuid, primary key)
- branch_id (uuid, foreign key → branches.id, on delete cascade)
- counter_number (integer, not null)
- counter_name (text)
- device_id (text) - POS terminal/device identifier
- assigned_printer (text)
- assigned_cash_drawer (text)
- is_active (boolean, default true)
- created_at (timestamp)
- UNIQUE (branch_id, counter_number)

-- POS: Sellers/Cashiers
sellers
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, unique)
- employee_id (text, unique)
- branch_id (uuid, foreign key → branches.id)
- assigned_counters (uuid[], array of counter IDs)
- commission_percentage (decimal)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- Addresses
addresses
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- address_type (enum: 'home', 'office', 'other')
- full_name (text)
- phone (text)
- email (text)
- address_line1 (text)
- address_line2 (text)
- landmark (text)
- city (text)
- state (text)
- pincode (text, indexed)
- is_default (boolean, default false)
- created_at (timestamp)
- updated_at (timestamp)

-- Categories
categories
- id (uuid, primary key)
- name (text, not null)
- slug (text, unique, not null, indexed)
- description (text)
- parent_id (uuid, foreign key → categories.id, nullable)
- image_url (text)
- icon (text)
- display_order (integer, default 0)
- is_active (boolean, default true)
- seo_title (text)
- seo_description (text)
- created_at (timestamp)
- updated_at (timestamp)

-- Brands
brands
- id (uuid, primary key)
- name (text, unique, not null)
- slug (text, unique, not null)
- logo_url (text)
- description (text)
- is_active (boolean, default true)
- created_at (timestamp)

-- Products
products
- id (uuid, primary key)
- name (text, not null)
- slug (text, unique, not null, indexed)
- short_description (text)
- long_description (text)
- category_id (uuid, foreign key → categories.id)
- brand_id (uuid, foreign key → brands.id, nullable)
- sku (text, unique, indexed)
- barcode (text, unique, indexed, nullable)
- has_variants (boolean, default false)
- base_price (decimal, not null) - MRP
- selling_price (decimal, not null)
- cost_price (decimal) - For profit calculation
- discount_percentage (decimal, generated column)
- tax_rate (decimal, default 0) - GST percentage
- hsn_code (text)
- is_active (boolean, default true)
- is_featured (boolean, default false)
- track_inventory (boolean, default true)
- stock_quantity (integer, default 0) - Only if no variants
- low_stock_threshold (integer, default 10)
- weight (decimal) - in kg
- dimensions (jsonb) - {length, width, height} in cm
- seo_title (text)
- seo_description (text)
- seo_keywords (text)
- views_count (integer, default 0)
- created_at (timestamp)
- updated_at (timestamp)

-- Product Variants/Attributes
variant_attributes
- id (uuid, primary key)
- name (text, unique, not null) - e.g., "Size", "Color"
- values (text[], array) - e.g., ["S", "M", "L", "XL"]
- display_order (integer)

-- Product Variants
product_variants
- id (uuid, primary key)
- product_id (uuid, foreign key → products.id, on delete cascade)
- sku (text, unique, not null, indexed)
- barcode (text, unique, indexed, nullable)
- variant_attributes (jsonb) - {size: "M", color: "Red"}
- price_adjustment (decimal, default 0) - +/- from base price
- stock_quantity (integer, default 0)
- low_stock_threshold (integer, default 10)
- is_available (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)
- UNIQUE (product_id, variant_attributes)

-- Product Media
product_media
- id (uuid, primary key)
- product_id (uuid, foreign key → products.id, on delete cascade)
- variant_id (uuid, foreign key → product_variants.id, on delete cascade, nullable)
- media_type (enum: 'image', 'video')
- url (text, not null)
- alt_text (text)
- position (integer, default 0) - For ordering
- is_featured (boolean, default false)
- created_at (timestamp)

-- Related Products
related_products
- product_id (uuid, foreign key → products.id, on delete cascade)
- related_product_id (uuid, foreign key → products.id, on delete cascade)
- relation_type (enum: 'related', 'cross_sell', 'up_sell')
- PRIMARY KEY (product_id, related_product_id, relation_type)

-- Cart
cart
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, nullable, on delete cascade)
- session_id (text, indexed) - For guest users
- product_id (uuid, foreign key → products.id)
- variant_id (uuid, foreign key → product_variants.id, nullable)
- quantity (integer, not null, check > 0)
- created_at (timestamp)
- updated_at (timestamp)
- UNIQUE (user_id, product_id, variant_id) where user_id is not null
- UNIQUE (session_id, product_id, variant_id) where session_id is not null

-- Wishlist
wishlist
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- product_id (uuid, foreign key → products.id, on delete cascade)
- created_at (timestamp)
- UNIQUE (user_id, product_id)

-- Orders
orders
- id (uuid, primary key)
- order_number (text, unique, not null, indexed) - e.g., "ORD-2024-00001"
- user_id (uuid, foreign key → users.id, nullable) - Nullable for guest/POS
- customer_name (text) - For POS/guest orders
- customer_email (text)
- customer_phone (text, indexed)
- order_source (enum: 'online', 'pos') - Channel
- branch_id (uuid, foreign key → branches.id, nullable) - For POS orders
- counter_id (uuid, foreign key → counters.id, nullable) - For POS orders
- seller_id (uuid, foreign key → sellers.id, nullable) - For POS orders
- order_status (enum: 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded')
- payment_status (enum: 'pending', 'paid', 'failed', 'refunded', 'partially_refunded')
- payment_method (enum: 'razorpay', 'cod', 'cash', 'card', 'upi', 'wallet')
- razorpay_order_id (text, indexed)
- razorpay_payment_id (text, indexed)
- razorpay_signature (text)
- subtotal (decimal, not null)
- discount_amount (decimal, default 0)
- coupon_code (text)
- coupon_discount (decimal, default 0)
- shipping_cost (decimal, default 0)
- tax_amount (decimal, default 0) - GST
- tax_breakdown (jsonb) - {cgst: 50, sgst: 50, igst: 0}
- total_amount (decimal, not null)
- amount_tendered (decimal) - For cash payments in POS
- change_returned (decimal) - For cash payments in POS
- shipping_address_id (uuid, foreign key → addresses.id, nullable) - Null for POS
- billing_address_id (uuid, foreign key → addresses.id, nullable)
- shipping_method (text) - 'standard', 'express'
- bluedart_tracking_number (text, indexed)
- bluedart_awb (text)
- estimated_delivery_date (date)
- delivery_notes (text)
- invoice_url (text) - PDF invoice stored in Supabase Storage
- notes (text) - Internal admin notes
- ip_address (inet)
- user_agent (text)
- created_at (timestamp)
- updated_at (timestamp)

-- Order Items
order_items
- id (uuid, primary key)
- order_id (uuid, foreign key → orders.id, on delete cascade)
- product_id (uuid, foreign key → products.id)
- variant_id (uuid, foreign key → product_variants.id, nullable)
- product_name (text) - Snapshot at time of order
- variant_attributes (jsonb) - Snapshot
- sku (text) - Snapshot
- quantity (integer, not null)
- unit_price (decimal, not null) - Price at time of order
- discount_per_unit (decimal, default 0)
- tax_rate (decimal) - GST rate at time of order
- tax_amount (decimal)
- line_total (decimal, not null) - (unit_price - discount) * quantity + tax
- created_at (timestamp)

-- Order Status History
order_status_history
- id (uuid, primary key)
- order_id (uuid, foreign key → orders.id, on delete cascade)
- status (text)
- notes (text)
- changed_by (uuid, foreign key → users.id, nullable)
- created_at (timestamp)

-- Returns & Exchanges
returns
- id (uuid, primary key)
- return_number (text, unique, not null)
- order_id (uuid, foreign key → orders.id)
- user_id (uuid, foreign key → users.id)
- return_type (enum: 'return', 'exchange')
- reason (text, not null)
- status (enum: 'requested', 'approved', 'rejected', 'picked_up', 'inspected', 'refunded', 'completed')
- refund_amount (decimal)
- refund_method (enum: 'original_source', 'wallet')
- refund_transaction_id (text)
- admin_notes (text)
- requested_at (timestamp)
- processed_at (timestamp)
- created_at (timestamp)

-- Return Items
return_items
- id (uuid, primary key)
- return_id (uuid, foreign key → returns.id, on delete cascade)
- order_item_id (uuid, foreign key → order_items.id)
- quantity (integer, not null)
- condition (text) - Condition of returned item
- images (text[]) - Photos of returned item

-- Coupons
coupons
- id (uuid, primary key)
- code (text, unique, not null, indexed)
- description (text)
- discount_type (enum: 'percentage', 'flat', 'free_shipping', 'buy_x_get_y')
- discount_value (decimal, not null)
- max_discount_amount (decimal) - For percentage discounts
- min_order_value (decimal, default 0)
- usage_limit_total (integer) - Total times coupon can be used
- usage_limit_per_customer (integer, default 1)
- used_count (integer, default 0)
- valid_from (timestamp)
- valid_until (timestamp)
- applicable_to (enum: 'all', 'products', 'categories')
- applicable_product_ids (uuid[]) - If applicable_to = 'products'
- applicable_category_ids (uuid[]) - If applicable_to = 'categories'
- exclude_sale_items (boolean, default false)
- first_order_only (boolean, default false)
- specific_customers (uuid[]) - Restrict to specific users
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- Coupon Usage
coupon_usage
- id (uuid, primary key)
- coupon_id (uuid, foreign key → coupons.id)
- user_id (uuid, foreign key → users.id, nullable)
- order_id (uuid, foreign key → orders.id)
- discount_applied (decimal)
- used_at (timestamp)

-- Referrals
referrals
- id (uuid, primary key)
- referrer_id (uuid, foreign key → users.id) - Person who referred
- referee_id (uuid, foreign key → users.id) - Person who was referred
- referral_code (text)
- referrer_reward_amount (decimal)
- referrer_reward_status (enum: 'pending', 'credited', 'expired')
- referee_reward_amount (decimal)
- referee_reward_status (enum: 'pending', 'credited', 'expired')
- first_order_id (uuid, foreign key → orders.id, nullable)
- created_at (timestamp)
- rewarded_at (timestamp)

-- Wallet Transactions
wallet_transactions
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- transaction_type (enum: 'credit', 'debit')
- amount (decimal, not null)
- balance_after (decimal)
- source (enum: 'referral', 'refund', 'purchase', 'admin_adjustment')
- reference_id (text) - Order ID, referral ID, etc.
- description (text)
- created_at (timestamp)

-- Reviews
reviews
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- product_id (uuid, foreign key → products.id, on delete cascade)
- order_id (uuid, foreign key → orders.id, nullable)
- rating (integer, check between 1 and 5)
- title (text)
- review_text (text)
- images (text[]) - Array of image URLs
- is_verified_purchase (boolean, default false)
- is_approved (boolean, default false) - Admin moderation
- helpful_count (integer, default 0)
- created_at (timestamp)
- updated_at (timestamp)

-- Review Votes (helpful/not helpful)
review_votes
- user_id (uuid, foreign key → users.id, on delete cascade)
- review_id (uuid, foreign key → reviews.id, on delete cascade)
- is_helpful (boolean)
- PRIMARY KEY (user_id, review_id)

-- Blog Posts
blog_posts
- id (uuid, primary key)
- title (text, not null)
- slug (text, unique, not null, indexed)
- excerpt (text)
- content (text, not null)
- featured_image_url (text)
- author_id (uuid, foreign key → users.id)
- category (text)
- tags (text[])
- is_published (boolean, default false)
- published_at (timestamp)
- seo_title (text)
- seo_description (text)
- views_count (integer, default 0)
- created_at (timestamp)
- updated_at (timestamp)

-- Pages (Static content pages)
pages
- id (uuid, primary key)
- title (text, not null)
- slug (text, unique, not null)
- content (text, not null)
- page_type (enum: 'about', 'contact', 'policy', 'custom')
- seo_title (text)
- seo_description (text)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- Banners
banners
- id (uuid, primary key)
- title (text)
- image_url_desktop (text, not null)
- image_url_mobile (text)
- link_type (enum: 'url', 'product', 'category')
- link_value (text) - URL, product ID, or category ID
- position (enum: 'homepage_hero', 'homepage_banner', 'category_banner')
- display_order (integer, default 0)
- start_date (timestamp)
- end_date (timestamp)
- is_active (boolean, default true)
- created_at (timestamp)

-- Navigation Menus
navigation_menus
- id (uuid, primary key)
- menu_type (enum: 'header', 'footer')
- name (text, not null)
- items (jsonb) - Nested JSON structure of menu items
- is_active (boolean, default true)
- updated_at (timestamp)

-- Settings (Key-value store for app settings)
settings
- key (text, primary key)
- value (jsonb)
- description (text)
- updated_at (timestamp)
- updated_by (uuid, foreign key → users.id)

-- Inventory Movements (Stock history)
inventory_movements
- id (uuid, primary key)
- product_id (uuid, foreign key → products.id)
- variant_id (uuid, foreign key → product_variants.id, nullable)
- branch_id (uuid, foreign key → branches.id, nullable)
- movement_type (enum: 'purchase', 'sale', 'return', 'adjustment', 'transfer')
- quantity_change (integer) - Positive for in, negative for out
- reference_type (text) - 'order', 'return', 'adjustment'
- reference_id (uuid)
- notes (text)
- performed_by (uuid, foreign key → users.id)
- created_at (timestamp)

-- Stock Transfers (Between branches)
stock_transfers
- id (uuid, primary key)
- transfer_number (text, unique, not null)
- from_branch_id (uuid, foreign key → branches.id)
- to_branch_id (uuid, foreign key → branches.id)
- status (enum: 'pending', 'in_transit', 'completed', 'cancelled')
- notes (text)
- initiated_by (uuid, foreign key → users.id)
- created_at (timestamp)
- completed_at (timestamp)

-- Stock Transfer Items
stock_transfer_items
- id (uuid, primary key)
- transfer_id (uuid, foreign key → stock_transfers.id, on delete cascade)
- product_id (uuid, foreign key → products.id)
- variant_id (uuid, foreign key → product_variants.id, nullable)
- quantity (integer, not null)

-- Branch Inventory (Stock levels per branch)
branch_inventory
- branch_id (uuid, foreign key → branches.id, on delete cascade)
- product_id (uuid, foreign key → products.id, on delete cascade)
- variant_id (uuid, foreign key → product_variants.id, on delete cascade, nullable)
- stock_quantity (integer, default 0)
- low_stock_threshold (integer, default 10)
- updated_at (timestamp)
- PRIMARY KEY (branch_id, product_id, variant_id)

-- WhatsApp Messages Log
whatsapp_messages
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, nullable)
- phone_number (text, not null)
- message_type (enum: 'otp', 'order_confirmation', 'order_shipped', 'order_delivered', 'return_update', 'promotional')
- template_name (text)
- message_sid (text) - Provider message ID
- status (enum: 'queued', 'sent', 'delivered', 'failed', 'read')
- reference_type (text) - 'order', 'return', etc.
- reference_id (uuid)
- sent_at (timestamp)
- delivered_at (timestamp)
- read_at (timestamp)
- error_message (text)

-- Email Log
email_logs
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, nullable)
- email_address (text, not null)
- email_type (enum: 'order_confirmation', 'invoice', 'shipping', 'delivery', 'password_reset', 'account_creation')
- subject (text)
- message_id (text) - Provider message ID
- status (enum: 'queued', 'sent', 'delivered', 'bounced', 'failed', 'opened')
- reference_type (text)
- reference_id (uuid)
- sent_at (timestamp)
- opened_at (timestamp)
- error_message (text)

-- Activity Logs (Audit trail)
activity_logs
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, nullable)
- action_type (text) - 'create', 'update', 'delete', 'login', etc.
- entity_type (text) - 'product', 'order', 'user', etc.
- entity_id (uuid)
- changes (jsonb) - Before/after values
- ip_address (inet)
- user_agent (text)
- created_at (timestamp)

-- Contact Form Submissions
contact_submissions
- id (uuid, primary key)
- name (text, not null)
- email (text, not null)
- phone (text)
- subject (text)
- message (text, not null)
- status (enum: 'new', 'in_progress', 'resolved')
- assigned_to (uuid, foreign key → users.id, nullable)
- admin_notes (text)
- created_at (timestamp)
- resolved_at (timestamp)

-- Notifications
notifications
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- notification_type (enum: 'order', 'return', 'promotion', 'system')
- title (text, not null)
- message (text, not null)
- link (text)
- is_read (boolean, default false)
- created_at (timestamp)

-- POS Shifts (Cash register management)
pos_shifts
- id (uuid, primary key)
- branch_id (uuid, foreign key → branches.id)
- counter_id (uuid, foreign key → counters.id)
- seller_id (uuid, foreign key → sellers.id)
- shift_start (timestamp, not null)
- shift_end (timestamp)
- opening_cash (decimal, default 0)
- expected_cash (decimal) - Calculated based on sales
- actual_cash (decimal) - Declared by cashier
- cash_difference (decimal) - actual - expected
- total_sales (decimal)
- total_orders (integer)
- payment_breakdown (jsonb) - {cash: 5000, card: 3000, upi: 2000}
- notes (text)
- status (enum: 'open', 'closed')
- created_at (timestamp)

-- SEO Redirects
seo_redirects
- id (uuid, primary key)
- from_path (text, unique, not null)
- to_path (text, not null)
- redirect_type (integer, default 301) - 301 or 302
- is_active (boolean, default true)
- created_at (timestamp)
```

---

### 5. API Integrations

#### A. Razorpay Integration
- **Order Creation**: 
  - Generate Razorpay order before checkout
  - Store order ID in database
  
- **Payment Collection**:
  - Online: Razorpay Checkout SDK
  - POS: Razorpay POS terminal API
  
- **Payment Verification**: 
  - Webhook to verify payment signature
  - Update order payment status
  
- **Refund Processing**: 
  - Automated refunds for cancellations/returns
  - Partial refunds support
  
- **Payment Methods**: 
  - Cards (Credit/Debit)
  - UPI (Google Pay, PhonePe, Paytm, etc.)
  - Wallets (Paytm, PhonePe, Amazon Pay, etc.)
  - Net Banking
  - EMI options
  
- **Webhooks**:
  - Payment captured
  - Payment failed
  - Refund processed
  
- **Test/Live Mode**: Environment-based configuration

#### B. BlueDart Integration
- **Pincode Serviceability Check**: 
  - Verify if delivery is available to pincode
  - Get estimated delivery time
  
- **Rate Calculator**: 
  - Get shipping cost based on:
    - Product weight
    - Dimensions
    - Origin pincode
    - Destination pincode
  
- **Shipment Booking API**: 
  - Create shipment
  - Get AWB (Airway Bill) number
  - Get tracking number
  
- **Track Shipment**: 
  - Real-time tracking status via API
  - Tracking events:
    - Booked
    - In Transit
    - Out for Delivery
    - Delivered
    - Exceptions/Delays
  
- **Generate Shipping Label**: 
  - Download label PDF
  - Print label from admin
  
- **Webhook Integration**: 
  - Receive status update notifications
  - Auto-update order status
  
- **COD Remittance**:
  - Track COD collections
  - Remittance reports

#### C. WhatsApp Business API Integration
- **Provider Setup** (Choose one):
  - Twilio WhatsApp API
  - Meta WhatsApp Business Platform
  - Gupshup
  - Interakt
  
- **Configuration**:
  - Business phone number verification
  - Create message templates
  - Get template approval from Meta
  
- **Message Templates** (Pre-approved):
  ```
  1. OTP Template:
     "Your OTP for login is {{1}}. Valid for 5 minutes. - {{2}}"
  
  2. Order Confirmation (Online):
     "Hi {{1}}, 
     Your order {{2}} has been confirmed! 
     Order Total: ₹{{3}}
     Estimated Delivery: {{4}}
     Track: {{5}}
     Thanks for shopping!"
  
  3. Order Confirmation (POS):
     "Hi {{1}},
     Thanks for visiting our {{2}} store!
     Invoice No: {{3}}
     Amount: ₹{{4}}
     View Invoice: {{5}}
     Visit again!"
  
  4. Payment Confirmation:
     "Payment of ₹{{1}} received for order {{2}}. 
     Payment ID: {{3}}"
  
  5. Order Shipped:
     "Great news! Your order {{1}} has been shipped.
     Tracking Number: {{2}}
     Courier: BlueDart
     Track: {{3}}
     Expected Delivery: {{4}}"
  
  6. Out for Delivery:
     "Your order {{1}} is out for delivery today!
     Delivery Partner: {{2}}
     Contact: {{3}}"
  
  7. Order Delivered:
     "Your order {{1}} has been delivered successfully!
     Enjoy your purchase and don't forget to review.
     Review here: {{2}}"
  
  8. Order Cancelled:
     "Your order {{1}} has been cancelled.
     Refund of ₹{{2}} will be processed in 5-7 days.
     Refund Mode: {{3}}"
  
  9. Return Request:
     "Your return request {{1}} for order {{2}} has been received.
     We'll pick up the items within {{3}} days.
     Track: {{4}}"
  
  10. Refund Processed:
      "Refund of ₹{{1}} for order {{2}} has been processed.
      Refund ID: {{3}}
      It will reflect in {{4}} days."
  ```
  
- **API Endpoints**:
  - Send message
  - Send media (PDF invoice, images)
  - Get message status
  - Webhook for delivery status
  
- **Features**:
  - Send order confirmations (online & POS)
  - Send invoices as PDF attachment
  - Track order links
  - Return/refund updates
  - OTP for login
  - Promotional messages (opt-in only)
  
- **Delivery Status Tracking**:
  - Sent
  - Delivered
  - Read
  - Failed (with error reason)
  
- **Rate Limits**:
  - Respect provider rate limits
  - Queue messages
  - Retry logic for failures
  
- **Opt-in Management**:
  - User consent for promotional messages
  - Opt-out mechanism
  - Transactional messages (no opt-in needed)

#### D. Email Integration (Resend/SendGrid)
- **Transactional Emails**:
  - Order confirmation (with invoice PDF)
  - Payment confirmation
  - Shipping notification
  - Delivery confirmation
  - Return/refund updates
  - Password reset
  - Account creation
  
- **Email Templates**:
  - Responsive HTML templates
  - Brand colors & logo
  - Dynamic content variables
  - Attachment support (invoices)
  
- **Webhooks**:
  - Email opened
  - Link clicked
  - Email bounced
  - Spam complaint

#### E. SMS Integration (Backup - MSG91)
- **Use Cases** (Critical notifications only):
  - OTP for login
  - Order confirmation (if WhatsApp fails)
  - Payment failure alerts
  
- **Templates**:
  - DLT-registered templates
  - Transactional route

---

### 6. Key Functionalities

#### A. Product Variants System
- **Variant Creation**:
  - Define variant attributes (Size, Color, Material, etc.)
  - Create all combinations automatically
  - Or manually create specific combinations
  
- **Variant-Specific Data**:
  - Unique SKU per variant
  - Unique barcode (optional)
  - Price adjustment (+ or - from base price)
  - Individual stock quantity
  - Variant-specific images/videos
  - Availability toggle
  
- **Frontend Display**:
  - Variant selector (dropdowns or swatches)
  - Real-time updates on selection:
    - Displayed images/videos
    - Price
    - Stock availability
    - Add to cart with correct variant
  
- **Inventory Management**:
  - Track stock per variant
  - Low stock alerts per variant
  - Out of stock variants disabled in selector

#### B. Coupon System
- **Discount Types**:
  - Percentage discount (with max cap)
  - Flat amount discount
  - Free shipping
  - Buy X Get Y (future enhancement)
  
- **Validation Rules**:
  - Minimum order value
  - User eligibility:
    - First order only
    - Specific user IDs
    - User segments
  - Product/Category restrictions:
    - Applicable to all products
    - Specific products only
    - Specific categories only
    - Exclude sale items
  - Date/time range (valid from - valid until)
  - Usage limits:
    - Total usage limit
    - Per customer limit
  
- **Application**:
  - Manual entry by customer
  - Auto-apply best coupon at checkout
  - Show available coupons on cart/checkout
  
- **Stacking**:
  - Define if coupons can stack with other offers
  - Priority rules if multiple coupons eligible

#### C. Referral System
- **Referral Code Generation**:
  - Each user gets unique code (e.g., "JOHN2024")
  - Stored in users.referral_code
  
- **Referral Flow**:
  1. User A shares referral code/link
  2. User B signs up using code
  3. User B's referred_by field = User A's ID
  4. User B places first order
  5. Reward triggered for both:
     - Referrer (User A) gets credit in wallet
     - Referee (User B) gets discount on first order
  
- **Reward Configuration**:
  - Referrer reward amount (e.g., ₹100 wallet credit)
  - Referee reward (e.g., 10% off or ₹50 off first order)
  - Minimum first order value to qualify
  - Reward expiry period
  
- **Tracking**:
  - Referrals made
  - Successful conversions
  - Pending rewards
  - Credited rewards
  - Earnings history
  
- **Dashboard**:
  - Total referrals
  - Pending earnings
  - Lifetime earnings
  - Share buttons (WhatsApp, social media)

#### D. Order Flow (Online)
1. **Order Placement**:
   - Customer adds products to cart
   - Applies coupon/referral (optional)
   - Proceeds to checkout
   - Fills/selects shipping address
   - Selects shipping method
   - Reviews order summary
   - Places order (creates order record with "pending" status)
   
2. **Payment Processing**:
   - Razorpay order created
   - Customer redirected to payment gateway
   - Customer completes payment
   - Razorpay webhook verifies payment
   - Order status → "confirmed"
   - Payment status → "paid"
   - Inventory deducted
   
3. **Confirmation & Notification**:
   - Generate invoice PDF
   - Send order confirmation email with invoice
   - Send WhatsApp message with order details & invoice
   - Display order confirmation page
   
4. **Fulfillment**:
   - Admin views order in dashboard
   - Admin prepares package
   - Admin generates BlueDart shipping label
   - Admin marks order as "shipped"
   - Tracking number added to order
   - Send shipping notification (email + WhatsApp)
   
5. **Tracking**:
   - Customer tracks via tracking page
   - Real-time BlueDart API updates
   - Status updates sent via WhatsApp
   - "Out for Delivery" notification
   
6. **Delivery**:
   - Courier delivers package
   - BlueDart webhook updates status
   - Order status → "delivered"
   - Send delivery confirmation (email + WhatsApp)
   - Prompt for product review
   
7. **Post-Delivery**:
   - Customer can review products
   - Return/exchange window open (e.g., 7 days)

#### E. Order Flow (POS)
1. **Seller Login**:
   - Select branch
   - Enter counter number
   - Login with credentials
   
2. **Product Selection**:
   - Search/scan products
   - Add to cart
   - Adjust quantities
   
3. **Customer Selection** (Optional):
   - Search existing customer by phone
   - Or create new customer (quick form)
   - Or proceed as guest
   
4. **Discount Application** (Optional):
   - Apply coupon code
   - Or manager-authorized manual discount
   
5. **Payment**:
   - Select payment method (cash/card/UPI)
   - For cash: Enter amount tendered, calculate change
   - For card/UPI: Process via Razorpay POS terminal
   - Complete payment
   
6. **Receipt Generation**:
   - Auto-print thermal receipt
   - Ask customer for digital receipt:
     - Email invoice PDF
     - WhatsApp invoice PDF
     - SMS invoice link
     - Or skip
   
7. **Inventory Update**:
   - Deduct stock from branch inventory
   - Sync with central inventory
   
8. **Shift Management**:
   - All sales tracked under seller's shift
   - Shift summary available for end-of-day reconciliation

#### F. Return/Refund System
- **Return Window**: 
  - Configurable (7/14/30 days from delivery)
  - Different windows for different categories (optional)
  
- **Eligible Reasons**:
  - Size/fit issue
  - Product defect/damage
  - Wrong item received
  - Quality not as expected
  - Changed mind (if policy allows)
  
- **Return Process (Online)**:
  1. Customer initiates return from order details page
  2. Selects items & quantity to return
  3. Selects return reason & uploads images (optional)
  4. Submits return request (status: "requested")
  5. Admin reviews request
  6. Admin approves/rejects
  7. If approved:
     - Pickup scheduled (BlueDart reverse pickup)
     - Customer notified via email + WhatsApp
     - Status: "approved" → "picked_up"
  8. Admin receives returned items
  9. Admin inspects items (status: "inspected")
  10. If items acceptable:
      - Refund initiated
      - Status: "refunded"
  11. Refund processed to original source or wallet
  12. Customer notified
  
- **Return Process (POS)**:
  1. Customer brings items to store with invoice
  2. Seller searches order by invoice number
  3. Verifies items & condition
  4. Processes return in POS system
  5. Immediate refund (cash or original method)
  6. Receipt printed
  
- **Refund Methods**:
  - Original payment source (for online orders)
  - Wallet credit (faster, customer choice)
  - Cash (for POS returns)
  
- **Refund Timeline**:
  - Wallet: Instant
  - Original source: 5-7 business days
  - Cash: Immediate (POS)
  
- **Inventory Handling**:
  - Returned items added back to inventory
  - Option to mark as "damaged" (not for resale)
  
- **Exchanges**:
  - Same product, different size/color
  - Process as return + new order
  - No additional shipping charges if eligible

#### G. Invoice Generation
- **Invoice Data**:
  - Invoice number (unique, sequential)
  - Invoice date
  - Order number
  - Store details (name, address, GSTIN)
  - Customer details (name, address, phone)
  - Itemized product list:
    - Product name & variant
    - HSN code
    - Quantity
    - Unit price
    - Discount
    - Taxable value
    - Tax rate
    - Tax amount (CGST, SGST, IGST)
    - Line total
  - Subtotal
  - Total discount
  - Total tax (split by CGST, SGST, IGST)
  - Grand total
  - Payment method
  - Amount in words
  
- **Invoice Generation Triggers**:
  - Online order: On payment confirmation
  - POS order: On sale completion
  
- **Invoice Format**:
  - PDF using React-PDF or jsPDF
  - GST-compliant format
  - Company logo & branding
  
- **Invoice Delivery**:
  - **Online Orders**:
    - Email as PDF attachment
    - WhatsApp as PDF attachment
    - Download link in order details
    - Stored in Supabase Storage
  
  - **POS Orders**:
    - Thermal receipt (printed)
    - Email PDF (if customer provides email)
    - WhatsApp PDF (if customer provides phone)
  
- **Invoice Storage**:
  - All invoices stored in Supabase Storage
  - Organized by year/month folders
  - Accessible to admin & customer
  - Downloadable/reprintable anytime

---

### 7. Mobile-First Design Requirements

#### Responsive Breakpoints
- **Mobile**: < 640px (PRIMARY FOCUS)
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

#### Mobile UX Priorities
- **Touch-friendly**:
  - Minimum 44px touch targets
  - Adequate spacing between interactive elements
  - Large, easily tappable buttons
  
- **Navigation**:
  - Sticky bottom navigation bar:
    - Home
    - Categories
    - Cart (with badge)
    - Account
  - Hamburger menu for additional links
  - Back-to-top button
  
- **Product Listing**:
  - 2-column grid on mobile
  - Drawer-based filters (slide from left/bottom)
  - Sort options in dropdown
  - Active filter chips with close button
  - Infinite scroll or paginated
  
- **Product Detail**:
  - Swipeable image gallery (carousel)
  - Sticky "Add to Cart" button at bottom
  - Collapsible sections (accordion):
    - Description
    - Size guide
    - Delivery info
    - Reviews
  - Floating cart icon with quantity badge
  
- **Checkout**:
  - Single-column layout
  - Sticky order summary (collapsible)
  - Large, clear CTA buttons
  - Progress indicator (steps)
  
- **Cart**:
  - Easy quantity adjustment (+ / - buttons)
  - Swipe to delete items
  - Sticky checkout button
  
- **Forms**:
  - Autofocus on first field
  - Input type optimization (tel, email, number)
  - Address autofill support
  - Inline validation with error messages
  - Loading states on submit
  
- **Performance**:
  - Lazy load images below fold
  - Skeleton loaders for async content
  - Optimistic UI updates
  - Offline support (service worker)
  - Fast initial load (< 3s on 3G)
  
- **Native-like Features**:
  - Pull-to-refresh
  - Smooth page transitions
  - Loading spinners
  - Toast notifications
  - Bottom sheet modals
  
- **Accessibility**:
  - High contrast text
  - ARIA labels
  - Keyboard navigation support
  - Screen reader compatibility

#### Design System
- **Colors**:
  - Primary brand color
  - Secondary/accent color
  - Success, warning, error colors
  - Neutral grays
  
- **Typography**:
  - Readable font sizes (min 16px for body)
  - Clear hierarchy (H1, H2, H3, etc.)
  - Line height 1.5+ for body text
  
- **Components**:
  - Buttons (primary, secondary, ghost, icon)
  - Cards (product, order, etc.)
  - Badges (status, count)
  - Chips (filters, tags)
  - Modals & drawers
  - Form inputs (text, select, radio, checkbox)
  - Alerts & toasts
  - Loaders (spinner, skeleton)
  - Empty states
  - Error states

---

### 8. Performance & Security

#### Performance Optimization
- **Server Components (RSC)**:
  - Use Server Components for static content
  - Minimize client-side JavaScript
  - Fetch data on server when possible
  
- **Image Optimization**:
  - Next.js Image component
  - WebP format with fallback
  - Lazy loading below fold
  - Responsive images (srcset)
  - Image CDN (Cloudinary/Imgix optional)
  
- **Code Splitting**:
  - Route-based code splitting (automatic in Next.js)
  - Dynamic imports for heavy components
  - Lazy load modals, drawers
  
- **Caching Strategy**:
  - ISR (Incremental Static Regeneration) for product pages
  - SWR for client-side data fetching
  - Cache API responses (React Query/SWR)
  - CDN caching for static assets
  - Redis for session & rate limiting
  
- **Database Optimization**:
  - Index frequently queried columns (slug, email, phone, SKU, etc.)
  - Connection pooling (Supabase handles this)
  - Optimize complex queries
  - Use database views for complex reports
  - Pagination for large datasets
  
- **Bundle Optimization**:
  - Tree shaking
  - Minification
  - Compression (Gzip/Brotli)
  - Remove unused dependencies
  
- **Performance Targets**:
  - Lighthouse Score: 90+ (mobile & desktop)
  - First Contentful Paint (FCP): < 1.8s
  - Largest Contentful Paint (LCP): < 2.5s
  - Time to Interactive (TTI): < 3.8s
  - Cumulative Layout Shift (CLS): < 0.1

#### Security Best Practices
- **Authentication**:
  - Supabase Auth (secure by default)
  - JWT tokens with expiration
  - HTTP-only cookies for tokens
  - Refresh token rotation
  - OTP for phone verification
  
- **Authorization**:
  - Row Level Security (RLS) in Supabase
  - Role-based access control (RBAC)
  - API route protection
  - Admin routes protected
  
- **Payment Security**:
  - PCI-DSS compliant (via Razorpay)
  - Never store card details
  - Payment signature verification
  - Webhook signature validation
  
- **Data Protection**:
  - HTTPS/TLS encryption (enforce)
  - Environment variables for secrets
  - Never expose API keys in client
  - Encrypt sensitive data at rest (optional)
  
- **Input Validation**:
  - Validate on client (UX) and server (security)
  - Sanitize user inputs (prevent XSS)
  - Use Zod schemas for validation
  - SQL injection prevention (Supabase ORM)
  
- **CSRF Protection**:
  - CSRF tokens on forms
  - SameSite cookie attribute
  
- **Rate Limiting**:
  - Protect login endpoints
  - Protect API routes
  - Use Redis for rate limit tracking
  - Implement exponential backoff
  
- **Security Headers**:
  - Content Security Policy (CSP)
  - X-Frame-Options
  - X-Content-Type-Options
  - Strict-Transport-Security
  
- **Logging & Monitoring**:
  - Log authentication attempts
  - Log failed payments
  - Log admin actions
  - Monitor suspicious activity
  - Set up alerts for anomalies
  
- **Compliance**:
  - GDPR compliance (if applicable)
  - Data retention policies
  - User data export/deletion
  - Cookie consent
  - Privacy policy

---

### 9. Additional Features

#### Nice to Have (Future Enhancements)
- **PWA (Progressive Web App)**:
  - Installable on mobile
  - Offline capability
  - Add to home screen prompt
  
- **Push Notifications**:
  - Order status updates
  - Flash sale alerts
  - Back-in-stock notifications
  - Abandoned cart reminders
  
- **Advanced Features**:
  - Size recommendation engine (AI-based)
  - Visual search (upload image to find similar)
  - Virtual try-on (AR)
  - Recently viewed products
  - Product comparison (side-by-side)
  - Gift cards & vouchers
  - Subscription/recurring orders
  - Pre-orders for upcoming products
  - Wishlist sharing
  
- **Multi-language Support**:
  - Hindi + English
  - Language switcher
  - RTL support (future)
  
- **Multi-currency** (if expanding internationally)

- **Advanced Analytics**:
  - Heatmaps (Hotjar/Clarity)
  - Session recordings
  - A/B testing
  - Conversion funnel analysis
  
- **Marketing Automation**:
  - Email/WhatsApp campaigns
  - Customer segmentation
  - Automated drip campaigns
  - Win-back campaigns
  
- **Social Features**:
  - Social login (Facebook, Apple)
  - Social sharing incentives
  - User-generated content (customer photos)
  
- **Loyalty Program**:
  - Points for purchases
  - Tier-based benefits
  - Birthday rewards
  
- **Live Chat**:
  - Customer support widget
  - Chatbot for FAQs
  - Live agent handoff
  
- **Advanced Inventory**:
  - Automated reorder points
  - Supplier management
  - Purchase orders
  - Demand forecasting

---

### 10. Development Phases & Timeline

#### Phase 1: Foundation & Setup (Week 1-2)
**Tasks:**
- [ ] Next.js 14 project setup with TypeScript
- [ ] Supabase project creation & configuration
- [ ] Database schema implementation
- [ ] Row Level Security (RLS) policies
- [ ] Authentication setup (email, phone OTP, social login)
- [ ] Basic UI components library (shadcn/ui)
- [ ] Design system setup (colors, typography, spacing)
- [ ] Environment configuration (dev, staging, prod)
- [ ] Git repository & branching strategy
- [ ] CI/CD pipeline setup (GitHub Actions/Vercel)

**Deliverables:**
- Working dev environment
- Database with schema
- Auth system functional
- Basic UI components

---

#### Phase 2: Core E-commerce - Products (Week 3-4)
**Tasks:**
- [ ] Product listing page (PLP) with filters & sort
- [ ] Product detail page (PDP) with variants
- [ ] Variant selector with real-time updates
- [ ] Image/video gallery (zoom, swipe)
- [ ] Related products section
- [ ] Size guide modal
- [ ] Product search functionality
- [ ] Category pages
- [ ] Breadcrumb navigation
- [ ] Product admin CRUD
- [ ] Variant management
- [ ] Media library
- [ ] Category & brand management
- [ ] CSV import/export for products

**Deliverables:**
- Fully functional product catalog
- Admin product management
- Responsive product pages

---

#### Phase 3: Shopping Flow (Week 5-6)
**Tasks:**
- [ ] Cart functionality (add, update, remove)
- [ ] Cart page with price breakdown
- [ ] Wishlist functionality
- [ ] Guest checkout
- [ ] Address management (add, edit, delete, select)
- [ ] Shipping method selection
- [ ] Checkout page (multi-step or single page)
- [ ] Order summary component
- [ ] Razorpay integration (order creation)
- [ ] Payment processing
- [ ] Payment verification (webhook)
- [ ] Order confirmation page
- [ ] Coupon application logic
- [ ] Referral code application

**Deliverables:**
- Complete shopping flow
- Payment gateway integrated
- Order creation functional

---

#### Phase 4: Order Management & Fulfillment (Week 7-8)
**Tasks:**
- [ ] Order processing system
- [ ] Order status management
- [ ] BlueDart API integration:
  - [ ] Pincode serviceability
  - [ ] Rate calculation
  - [ ] Shipment booking
  - [ ] Tracking API
  - [ ] Label generation
- [ ] Invoice PDF generation
- [ ] Email notifications (Resend/SendGrid):
  - [ ] Order confirmation
  - [ ] Shipping notification
  - [ ] Delivery confirmation
- [ ] WhatsApp integration:
  - [ ] Setup WhatsApp Business API
  - [ ] Create & get approval for templates
  - [ ] Send order updates
  - [ ] Send invoices
- [ ] Order tracking page (customer-facing)
- [ ] My Orders page
- [ ] Order details page
- [ ] Cancel order functionality
- [ ] Return/exchange request system
- [ ] Refund processing
- [ ] Admin order dashboard
- [ ] Admin order management
- [ ] Order search & filters
- [ ] Bulk order operations

**Deliverables:**
- Complete order lifecycle
- Shipping integration
- Notifications (email + WhatsApp)
- Customer order tracking
- Admin order management

---

#### Phase 5: POS System (Week 9-10)
**Tasks:**
- [ ] POS database schema (branches, counters, sellers)
- [ ] Branch management (CRUD)
- [ ] Counter management (CRUD)
- [ ] Seller/cashier management (CRUD)
- [ ] POS login system
- [ ] POS main interface:
  - [ ] Product search & selection
  - [ ] Barcode scanning support
  - [ ] Cart management
  - [ ] Customer search/creation
  - [ ] Discount application
  - [ ] Payment processing (cash, card, UPI)
  - [ ] Split payment support
- [ ] Receipt generation & printing (ESC/POS)
- [ ] Invoice sent via email & WhatsApp (POS)
- [ ] POS order syncing with main system
- [ ] Branch-wise inventory management
- [ ] Stock transfer between branches
- [ ] POS shift management
- [ ] End-of-day reconciliation
- [ ] POS offline mode (service worker)
- [ ] POS reports (sales by seller, branch, etc.)
- [ ] Razorpay POS terminal integration
- [ ] Hardware integration guide (printer, scanner, cash drawer)

**Deliverables:**
- Fully functional POS system
- Branch & counter management
- POS sales processing
- Offline capability
- Receipt printing
- POS-specific reports

---

#### Phase 6: Admin Dashboard & Marketing (Week 11-12)
**Tasks:**
- [ ] Admin dashboard home (metrics, charts)
- [ ] Customer management (list, details, segments)
- [ ] Coupon system:
  - [ ] Coupon CRUD
  - [ ] Coupon validation logic
  - [ ] Coupon analytics
- [ ] Referral system:
  - [ ] Referral code generation
  - [ ] Referral tracking
  - [ ] Reward crediting
  - [ ] Referral dashboard (customer-facing)
- [ ] Banner management
- [ ] Promotions/offers management
- [ ] Blog system:
  - [ ] Blog post CRUD
  - [ ] Categories & tags
  - [ ] Blog listing & detail pages
- [ ] Static pages editor (About, Policies, etc.)
- [ ] Navigation menu builder
- [ ] Homepage section customization
- [ ] User & role management
- [ ] Settings pages:
  - [ ] General settings
  - [ ] Payment settings
  - [ ] Shipping settings
  - [ ] Tax settings
  - [ ] Email settings
  - [ ] WhatsApp settings
  - [ ] POS settings
  - [ ] Notification settings
  - [ ] Return/refund settings

**Deliverables:**
- Complete admin panel
- Marketing tools (coupons, referrals, banners)
- Content management (blog, pages)
- Comprehensive settings

---

#### Phase 7: Reports & Analytics (Week 13)
**Tasks:**
- [ ] Sales reports:
  - [ ] By date range
  - [ ] By channel (online vs POS)
  - [ ] By branch
  - [ ] By category
  - [ ] By payment method
  - [ ] By seller
- [ ] Product performance reports
- [ ] Customer analytics
- [ ] Inventory reports
- [ ] Financial reports
- [ ] Coupon usage reports
- [ ] Referral reports
- [ ] Export functionality (CSV, PDF, Excel)
- [ ] Dashboard charts & visualizations

**Deliverables:**
- Comprehensive reporting system
- Data visualization
- Export capabilities

---

#### Phase 8: Testing & Quality Assurance (Week 14-15)
**Tasks:**
- [ ] Unit testing (Jest):
  - [ ] Utility functions
  - [ ] API routes
  - [ ] Business logic
- [ ] Integration testing:
  - [ ] Database operations
  - [ ] External API integrations
- [ ] E2E testing (Playwright):
  - [ ] Shopping flow
  - [ ] Checkout & payment
  - [ ] Order management
  - [ ] POS flow
  - [ ] Admin operations
- [ ] Security testing:
  - [ ] Penetration testing
  - [ ] SQL injection prevention
  - [ ] XSS prevention
  - [ ] CSRF protection
- [ ] Performance testing:
  - [ ] Load testing
  - [ ] Lighthouse audits
  - [ ] Core Web Vitals
- [ ] Cross-browser testing (Chrome, Safari, Firefox, Edge)
- [ ] Mobile device testing (iOS, Android)
- [ ] Accessibility testing (WCAG compliance)
- [ ] Bug fixing & refinements

**Deliverables:**
- Comprehensive test suite
- Bug-free application
- Performance optimized
- Security hardened

---

#### Phase 9: Polish & Optimization (Week 16-17)
**Tasks:**
- [ ] UI/UX refinements based on testing
- [ ] Mobile responsiveness fine-tuning
- [ ] Animation & micro-interactions
- [ ] Error handling improvements
- [ ] Loading state optimizations
- [ ] Empty state designs
- [ ] 404 & error pages
- [ ] SEO optimization:
  - [ ] Meta tags
  - [ ] Structured data (Schema.org)
  - [ ] Sitemap generation
  - [ ] Robots.txt
  - [ ] Image alt texts
- [ ] Performance optimization:
  - [ ] Image optimization
  - [ ] Code splitting
  - [ ] Lazy loading
  - [ ] Caching strategies
- [ ] Analytics integration (Google Analytics, Tag Manager)
- [ ] Backup & disaster recovery setup
- [ ] Documentation:
  - [ ] API documentation
  - [ ] Admin user guide
  - [ ] POS user guide
  - [ ] Developer documentation

**Deliverables:**
- Polished, production-ready app
- SEO optimized
- Comprehensive documentation

---

#### Phase 10: Deployment & Launch (Week 18)
**Tasks:**
- [ ] Production environment setup
- [ ] Domain & SSL configuration
- [ ] Vercel/AWS deployment
- [ ] Supabase production setup
- [ ] Environment variables configuration
- [ ] Database migration to production
- [ ] Seed initial data (categories, settings)
- [ ] Payment gateway (Razorpay) live mode
- [ ] Shipping (BlueDart) live mode
- [ ] WhatsApp Business API live setup
- [ ] Email service (Resend/SendGrid) live setup
- [ ] Monitoring & logging setup (Sentry, LogRocket)
- [ ] Backup automation
- [ ] CDN configuration
- [ ] Security headers configuration
- [ ] Rate limiting setup
- [ ] Final pre-launch checklist
- [ ] Soft launch (beta testing with select users)
- [ ] Launch 🚀
- [ ] Post-launch monitoring
- [ ] Bug hotfixes (if any)

**Deliverables:**
- Live production application
- Monitoring & logging active
- Backups configured
- Launch successful

---

#### Post-Launch (Ongoing)
- [ ] Customer feedback collection
- [ ] Feature requests tracking
- [ ] Bug fixes & maintenance
- [ ] Performance monitoring
- [ ] Security updates
- [ ] Dependency updates
- [ ] New feature development (backlog)
- [ ] Marketing campaigns
- [ ] A/B testing
- [ ] Continuous improvement

---

### 11. Final Deliverables Checklist

#### Code & Repository
- [ ] Complete Next.js application source code
- [ ] TypeScript with strict mode
- [ ] ESLint & Prettier configured
- [ ] Git repository with clean history
- [ ] Meaningful commit messages
- [ ] Feature branches merged
- [ ] Production-ready main branch

#### Database & Backend
- [ ] Supabase project with schema
- [ ] Row Level Security (RLS) policies
- [ ] Database indexes optimized
- [ ] Seed data scripts
- [ ] Database backup strategy

#### Admin Dashboard
- [ ] Fully functional admin panel
- [ ] All CRUD operations
- [ ] Reports & analytics
- [ ] Settings & configuration
- [ ] User & role management

#### Customer Frontend
- [ ] Responsive, mobile-first design
- [ ] All e-commerce pages
- [ ] Shopping cart & checkout
- [ ] User account & orders
- [ ] Wishlist & saved items
- [ ] Policy & info pages

#### POS System
- [ ] Web-based POS interface
- [ ] Branch & counter management
- [ ] Seller management
- [ ] Sales processing
- [ ] Receipt printing
- [ ] Offline mode
- [ ] Shift management

#### Integrations
- [ ] Razorpay (online & POS)
- [ ] BlueDart shipping
- [ ] WhatsApp Business API
- [ ] Email service
- [ ] Analytics (Google Analytics)

#### Documentation
- [ ] README with setup instructions
- [ ] Environment variables guide
- [ ] API documentation
- [ ] Database schema documentation
- [ ] Deployment guide
- [ ] Admin user manual
- [ ] POS user manual
- [ ] Troubleshooting guide

#### Testing
- [ ] Unit tests (Jest)
- [ ] Integration tests
- [ ] E2E tests (Playwright)
- [ ] Test coverage reports

#### Performance & Security
- [ ] Lighthouse score 90+
- [ ] Core Web Vitals optimized
- [ ] Security headers configured
- [ ] SSL/TLS enforced
- [ ] Rate limiting implemented
- [ ] Input validation & sanitization

#### Deployment
- [ ] Production environment live
- [ ] Domain configured with SSL
- [ ] CDN setup
- [ ] Monitoring & logging active
- [ ] Backup automation
- [ ] Disaster recovery plan

---

### 12. Code Quality Standards

#### TypeScript
- [ ] Strict mode enabled
- [ ] Proper type definitions (no `any` unless absolutely necessary)
- [ ] Interfaces for complex objects
- [ ] Enums for constant values
- [ ] Type inference where possible

#### Code Style
- [ ] ESLint configured with recommended rules
- [ ] Prettier for consistent formatting
- [ ] Consistent naming conventions:
  - PascalCase for components
  - camelCase for variables/functions
  - UPPER_SNAKE_CASE for constants
- [ ] Meaningful variable/function names
- [ ] DRY principle (Don't Repeat Yourself)
- [ ] SOLID principles where applicable

#### Comments & Documentation
- [ ] JSDoc comments for functions
- [ ] Inline comments for complex logic
- [ ] TODO comments for future improvements
- [ ] README files in major directories

#### Git Workflow
- [ ] Feature branch workflow
- [ ] Meaningful commit messages:
  - Format: `type(scope): description`
  - Types: feat, fix, docs, style, refactor, test, chore
  - Example: `feat(cart): add coupon application logic`
- [ ] Pull requests for code review
- [ ] No direct commits to main

#### Error Handling
- [ ] Try-catch blocks for async operations
- [ ] User-friendly error messages
- [ ] Error boundaries in React
- [ ] Server-side error logging
- [ ] Client-side error tracking (Sentry)

#### Testing
- [ ] Unit tests for business logic
- [ ] Integration tests for API routes
- [ ] E2E tests for critical flows
- [ ] Test coverage > 70%
- [ ] Tests run in CI/CD pipeline

---

### 13. Success Metrics & KPIs

#### Technical Metrics
- [ ] Page load time < 3s (mobile 3G)
- [ ] Lighthouse performance score > 90
- [ ] Zero critical security vulnerabilities
- [ ] 99.9% uptime
- [ ] API response time < 500ms (p95)

#### Business Metrics
- [ ] Conversion rate > 2%
- [ ] Cart abandonment rate < 70%
- [ ] Average order value (AOV)
- [ ] Customer lifetime value (CLV)
- [ ] Return customer rate > 30%

#### User Experience Metrics
- [ ] Time to first product view < 2s
- [ ] Checkout completion rate > 60%
- [ ] Mobile vs desktop traffic ratio
- [ ] Bounce rate < 50%
- [ ] User satisfaction (NPS score)

---

## Summary

This master prompt provides a complete, production-ready specification for building a comprehensive e-commerce application with:

✅ **Frontend**: Next.js 14 with mobile-first design  
✅ **Backend**:
- [ ] Page load time < 3s (mobile 3G)
- [ ] Lighthouse performance score > 90
- [ ] Zero critical security vulnerabilities
- [ ] 99.9% uptime
- [ ] API response time < 500ms (p95)

#### Business Metrics
- [ ] Conversion rate > 2%
- [ ] Cart abandonment rate < 70%
- [ ] Average order value (AOV)
- [ ] Customer lifetime value (CLV)
- [ ] Return customer rate > 30%

#### User Experience Metrics
- [ ] Time to first product view < 2s
- [ ] Checkout completion rate > 60%
- [ ] Mobile vs desktop traffic ratio
- [ ] Bounce rate < 50%
- [ ] User satisfaction (NPS score)

---

## Summary

This master prompt provides a complete, production-ready specification for building a comprehensive e-commerce application with:

✅ **Frontend**: Next.js 14 with mobile-first design  
✅ **Backend**:
- **Admin Users**:
  - Users list
  - Add/Edit Admin User:
    - Name
    - Email
    - Phone
    - Role assignment
    - Status (active/inactive)
  
- **Roles & Permissions**:
  - Create/Edit Roles:
    - Super Admin (all permissions)
    - Admin
    - Store Manager
    - Inventory Manager
    - Customer Support
    - POS Cashier
    - POS Manager
  - Granular permissions:
    - Dashboard (view)
    - Products (view, add, edit, delete)
    - Orders (view, edit, refund)
    - Customers (view, edit, delete)
    - Marketing (view, edit)
    - Reports (view, export)
    - Settings (view, edit)
    - POS (access, view, transact)
    - Users (view, add, edit, delete)

---

### 3. POS (Point of Sale) Application

#### A. POS Interface (Web-based)
- **Login Screen**:
  - Branch selection
  - Counter number input
  - Seller/Cashier login (email/ID + password)
  - Remember me option
  
- **Main POS Screen** (Single Page):
  - **Top Bar**:
    - Branch & counter info
    - Logged-in seller name
    - Current date & time
    - Shift duration
    - Logout button
  
  - **Left Panel - Product Search & Add**:
    - Search bar (product name, SKU, barcode)
    - Barcode scanner input
    - Category quick filters
    - Product grid/list:
      - Product image
      - Name
      - SKU
      - Price
      - Stock availability
      - Add to cart button
    - Pagination
  
  - **Center Panel - Cart**:
    - Cart items list:
      - Product image & name
      - SKU & variant
      - Quantity control (+/-)
      - Unit price
      - Line total
      - Remove button
    - Empty cart button
    - Cart totals:
      - Subtotal
      - Discount (if applied)
      - GST breakdown
      - Grand total
    - Discount section:
      - Apply coupon code
      - Manual discount (percentage/flat)
      - Reason for discount (required)
  
  - **Right Panel - Customer & Checkout**:
    - Customer search:
      - Search by phone/email/name
      - Guest customer option
      - Create new customer (quick form)
    - Selected customer info:
      - Name
      - Phone
      - Email
      - Loyalty points (if any)
    - Payment section:
      - Payment method selection:
        - Cash
        - Card (Razorpay POS)
        - UPI
        - Wallet/Credits
        - Split payment
      - Amount tendered (for cash)
      - Change to return (auto-calculated)
    - Action buttons:
      - Hold sale (save for later)
      - Complete sale
      - Park sale (pause)
  
- **Sale Completion Flow**:
  1. Add products to cart
  2. Select/Add customer
  3. Apply discount/coupon (optional)
  4. Select payment method
  5. Process payment
  6. Print/Send receipt
  7. Clear cart for next customer
  
- **Receipt Generation**:
  - Auto-print on thermal printer
  - Receipt contains:
    - Store logo & name
    - Branch address & GSTIN
    - Invoice number
    - Date & time
    - Cashier name
    - Counter number
    - Customer details (if available)
    - Itemized product list (name, qty, price, total)
    - Subtotal
    - Discount details
    - GST breakdown (CGST, SGST, IGST)
    - Grand total
    - Payment method
    - Amount tendered & change (for cash)
    - Return policy summary
    - Footer message (Thank you, etc.)
    - Barcode/QR for digital receipt
  - Options:
    - Print receipt
    - Email receipt
    - WhatsApp receipt (send PDF)
    - SMS receipt link
    - No receipt (skip)

#### B. POS Features
- **Barcode Scanning**:
  - Scan product barcode to add to cart
  - Auto-increment quantity if same product
  - Support for custom SKU barcodes
  
- **Inventory Check**:
  - Real-time stock availability
  - Low stock warning
  - Out of stock prevention
  
- **Customer Management**:
  - Quick customer creation
  - Customer search & select
  - View customer order history
  - Loyalty points display
  
- **Discounts & Coupons**:
  - Apply coupon codes
  - Manager-authorized manual discounts
  - Reason tracking for discounts
  
- **Payment Processing**:
  - Cash handling:
    - Enter amount tendered
    - Auto-calculate change
    - Cash drawer integration (auto-open)
  - Card payments:
    - Razorpay POS terminal integration
    - Tap/Swipe/Chip
    - Digital wallets (Paytm, PhonePe, etc.)
  - Split payments (cash + card, etc.)
  - Partial payment & layaway (hold order)
  
- **Order Management**:
  - Hold sales (save incomplete orders)
  - Retrieve held sales
  - Cancel sale (with reason)
  - View today's sales
  - Search past transactions
  
- **Returns & Exchanges** (via POS):
  - Search order by invoice number
  - Select items to return
  - Process refund (cash/original method)
  - Exchange for different product
  - Adjust inventory
  
- **End of Day (Shift Close)**:
  - Shift summary:
    - Total sales count
    - Total revenue
    - Payment method breakdown
    - Cash in drawer
    - Expected vs actual cash
    - Discounts given
  - Declare cash (cash reconciliation)
  - Print shift report
  - Close shift (logout)

#### C. POS Offline Mode
- **Offline Functionality**:
  - Service worker for offline access
  - Local storage for cart & products
  - Queue transactions when offline
  - Sync when back online
  - Conflict resolution
  
- **Offline Features Available**:
  - Add products to cart
  - Complete cash sales
  - Generate invoices
  - Search local product cache
  
- **Sync on Reconnect**:
  - Upload pending transactions
  - Update inventory
  - Fetch latest product data
  - Notify admin of offline sales

#### D. POS Hardware Integration
- **Receipt Printer**:
  - ESC/POS command support
  - Auto-print on sale completion
  - Manual reprint option
  - Print kitchen orders (if F&B)
  
- **Barcode Scanner**:
  - USB/Bluetooth connectivity
  - Auto-focus on scan input
  - Beep confirmation
  
- **Cash Drawer**:
  - RJ11 connection to printer
  - Auto-open on cash payment
  - Manual open (with authorization)
  
- **Razorpay POS Terminal**:
  - Bluetooth/USB connectivity
  - Payment initiation from POS app
  - Status callbacks
  - Receipt printing

---

### 4. Database Schema (Supabase PostgreSQL)

```sql
-- Users & Authentication
users
- id (uuid, primary key) - Supabase Auth user ID
- email (text, unique)
- phone (text, unique)
- full_name (text)
- profile_image_url (text)
- user_type (enum: 'customer', 'admin', 'seller')
- referral_code (text, unique, indexed)
- referred_by (uuid, foreign key → users.id)
- wallet_balance (decimal, default 0)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- User Roles & Permissions
roles
- id (uuid, primary key)
- name (text, unique) - 'super_admin', 'admin', 'store_manager', etc.
- permissions (jsonb) - Array of permission strings
- created_at (timestamp)

user_roles
- user_id (uuid, foreign key → users.id)
- role_id (uuid, foreign key → roles.id)
- PRIMARY KEY (user_id, role_id)

-- POS: Branches
branches
- id (uuid, primary key)
- branch_name (text, not null)
- branch_code (text, unique, not null)
- address_line1 (text)
- address_line2 (text)
- city (text)
- state (text)
- pincode (text)
- contact_person (text)
- phone (text)
- email (text)
- working_hours (jsonb) - {mon: "9-6", tue: "9-6", ...}
- number_of_counters (integer)
- gst_number (text)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- POS: Counters
counters
- id (uuid, primary key)
- branch_id (uuid, foreign key → branches.id, on delete cascade)
- counter_number (integer, not null)
- counter_name (text)
- device_id (text) - POS terminal/device identifier
- assigned_printer (text)
- assigned_cash_drawer (text)
- is_active (boolean, default true)
- created_at (timestamp)
- UNIQUE (branch_id, counter_number)

-- POS: Sellers/Cashiers
sellers
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, unique)
- employee_id (text, unique)
- branch_id (uuid, foreign key → branches.id)
- assigned_counters (uuid[], array of counter IDs)
- commission_percentage (decimal)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- Addresses
addresses
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- address_type (enum: 'home', 'office', 'other')
- full_name (text)
- phone (text)
- email (text)
- address_line1 (text)
- address_line2 (text)
- landmark (text)
- city (text)
- state (text)
- pincode (text, indexed)
- is_default (boolean, default false)
- created_at (timestamp)
- updated_at (timestamp)

-- Categories
categories
- id (uuid, primary key)
- name (text, not null)
- slug (text, unique, not null, indexed)
- description (text)
- parent_id (uuid, foreign key → categories.id, nullable)
- image_url (text)
- icon (text)
- display_order (integer, default 0)
- is_active (boolean, default true)
- seo_title (text)
- seo_description (text)
- created_at (timestamp)
- updated_at (timestamp)

-- Brands
brands
- id (uuid, primary key)
- name (text, unique, not null)
- slug (text, unique, not null)
- logo_url (text)
- description (text)
- is_active (boolean, default true)
- created_at (timestamp)

-- Products
products
- id (uuid, primary key)
- name (text, not null)
- slug (text, unique, not null, indexed)
- short_description (text)
- long_description (text)
- category_id (uuid, foreign key → categories.id)
- brand_id (uuid, foreign key → brands.id, nullable)
- sku (text, unique, indexed)
- barcode (text, unique, indexed, nullable)
- has_variants (boolean, default false)
- base_price (decimal, not null) - MRP
- selling_price (decimal, not null)
- cost_price (decimal) - For profit calculation
- discount_percentage (decimal, generated column)
- tax_rate (decimal, default 0) - GST percentage
- hsn_code (text)
- is_active (boolean, default true)
- is_featured (boolean, default false)
- track_inventory (boolean, default true)
- stock_quantity (integer, default 0) - Only if no variants
- low_stock_threshold (integer, default 10)
- weight (decimal) - in kg
- dimensions (jsonb) - {length, width, height} in cm
- seo_title (text)
- seo_description (text)
- seo_keywords (text)
- views_count (integer, default 0)
- created_at (timestamp)
- updated_at (timestamp)

-- Product Variants/Attributes
variant_attributes
- id (uuid, primary key)
- name (text, unique, not null) - e.g., "Size", "Color"
- values (text[], array) - e.g., ["S", "M", "L", "XL"]
- display_order (integer)

-- Product Variants
product_variants
- id (uuid, primary key)
- product_id (uuid, foreign key → products.id, on delete cascade)
- sku (text, unique, not null, indexed)
- barcode (text, unique, indexed, nullable)
- variant_attributes (jsonb) - {size: "M", color: "Red"}
- price_adjustment (decimal, default 0) - +/- from base price
- stock_quantity (integer, default 0)
- low_stock_threshold (integer, default 10)
- is_available (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)
- UNIQUE (product_id, variant_attributes)

-- Product Media
product_media
- id (uuid, primary key)
- product_id (uuid, foreign key → products.id, on delete cascade)
- variant_id (uuid, foreign key → product_variants.id, on delete cascade, nullable)
- media_type (enum: 'image', 'video')
- url (text, not null)
- alt_text (text)
- position (integer, default 0) - For ordering
- is_featured (boolean, default false)
- created_at (timestamp)

-- Related Products
related_products
- product_id (uuid, foreign key → products.id, on delete cascade)
- related_product_id (uuid, foreign key → products.id, on delete cascade)
- relation_type (enum: 'related', 'cross_sell', 'up_sell')
- PRIMARY KEY (product_id, related_product_id, relation_type)

-- Cart
cart
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, nullable, on delete cascade)
- session_id (text, indexed) - For guest users
- product_id (uuid, foreign key → products.id)
- variant_id (uuid, foreign key → product_variants.id, nullable)
- quantity (integer, not null, check > 0)
- created_at (timestamp)
- updated_at (timestamp)
- UNIQUE (user_id, product_id, variant_id) where user_id is not null
- UNIQUE (session_id, product_id, variant_id) where session_id is not null

-- Wishlist
wishlist
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- product_id (uuid, foreign key → products.id, on delete cascade)
- created_at (timestamp)
- UNIQUE (user_id, product_id)

-- Orders
orders
- id (uuid, primary key)
- order_number (text, unique, not null, indexed) - e.g., "ORD-2024-00001"
- user_id (uuid, foreign key → users.id, nullable) - Nullable for guest/POS
- customer_name (text) - For POS/guest orders
- customer_email (text)
- customer_phone (text, indexed)
- order_source (enum: 'online', 'pos') - Channel
- branch_id (uuid, foreign key → branches.id, nullable) - For POS orders
- counter_id (uuid, foreign key → counters.id, nullable) - For POS orders
- seller_id (uuid, foreign key → sellers.id, nullable) - For POS orders
- order_status (enum: 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded')
- payment_status (enum: 'pending', 'paid', 'failed', 'refunded', 'partially_refunded')
- payment_method (enum: 'razorpay', 'cod', 'cash', 'card', 'upi', 'wallet')
- razorpay_order_id (text, indexed)
- razorpay_payment_id (text, indexed)
- razorpay_signature (text)
- subtotal (decimal, not null)
- discount_amount (decimal, default 0)
- coupon_code (text)
- coupon_discount (decimal, default 0)
- shipping_cost (decimal, default 0)
- tax_amount (decimal, default 0) - GST
- tax_breakdown (jsonb) - {cgst: 50, sgst: 50, igst: 0}
- total_amount (decimal, not null)
- amount_tendered (decimal) - For cash payments in POS
- change_returned (decimal) - For cash payments in POS
- shipping_address_id (uuid, foreign key → addresses.id, nullable) - Null for POS
- billing_address_id (uuid, foreign key → addresses.id, nullable)
- shipping_method (text) - 'standard', 'express'
- bluedart_tracking_number (text, indexed)
- bluedart_awb (text)
- estimated_delivery_date (date)
- delivery_notes (text)
- invoice_url (text) - PDF invoice stored in Supabase Storage
- notes (text) - Internal admin notes
- ip_address (inet)
- user_agent (text)
- created_at (timestamp)
- updated_at (timestamp)

-- Order Items
order_items
- id (uuid, primary key)
- order_id (uuid, foreign key → orders.id, on delete cascade)
- product_id (uuid, foreign key → products.id)
- variant_id (uuid, foreign key → product_variants.id, nullable)
- product_name (text) - Snapshot at time of order
- variant_attributes (jsonb) - Snapshot
- sku (text) - Snapshot
- quantity (integer, not null)
- unit_price (decimal, not null) - Price at time of order
- discount_per_unit (decimal, default 0)
- tax_rate (decimal) - GST rate at time of order
- tax_amount (decimal)
- line_total (decimal, not null) - (unit_price - discount) * quantity + tax
- created_at (timestamp)

-- Order Status History
order_status_history
- id (uuid, primary key)
- order_id (uuid, foreign key → orders.id, on delete cascade)
- status (text)
- notes (text)
- changed_by (uuid, foreign key → users.id, nullable)
- created_at (timestamp)

-- Returns & Exchanges
returns
- id (uuid, primary key)
- return_number (text, unique, not null)
- order_id (uuid, foreign key → orders.id)
- user_id (uuid, foreign key → users.id)
- return_type (enum: 'return', 'exchange')
- reason (text, not null)
- status (enum: 'requested', 'approved', 'rejected', 'picked_up', 'inspected', 'refunded', 'completed')
- refund_amount (decimal)
- refund_method (enum: 'original_source', 'wallet')
- refund_transaction_id (text)
- admin_notes (text)
- requested_at (timestamp)
- processed_at (timestamp)
- created_at (timestamp)

-- Return Items
return_items
- id (uuid, primary key)
- return_id (uuid, foreign key → returns.id, on delete cascade)
- order_item_id (uuid, foreign key → order_items.id)
- quantity (integer, not null)
- condition (text) - Condition of returned item
- images (text[]) - Photos of returned item

-- Coupons
coupons
- id (uuid, primary key)
- code (text, unique, not null, indexed)
- description (text)
- discount_type (enum: 'percentage', 'flat', 'free_shipping', 'buy_x_get_y')
- discount_value (decimal, not null)
- max_discount_amount (decimal) - For percentage discounts
- min_order_value (decimal, default 0)
- usage_limit_total (integer) - Total times coupon can be used
- usage_limit_per_customer (integer, default 1)
- used_count (integer, default 0)
- valid_from (timestamp)
- valid_until (timestamp)
- applicable_to (enum: 'all', 'products', 'categories')
- applicable_product_ids (uuid[]) - If applicable_to = 'products'
- applicable_category_ids (uuid[]) - If applicable_to = 'categories'
- exclude_sale_items (boolean, default false)
- first_order_only (boolean, default false)
- specific_customers (uuid[]) - Restrict to specific users
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- Coupon Usage
coupon_usage
- id (uuid, primary key)
- coupon_id (uuid, foreign key → coupons.id)
- user_id (uuid, foreign key → users.id, nullable)
- order_id (uuid, foreign key → orders.id)
- discount_applied (decimal)
- used_at (timestamp)

-- Referrals
referrals
- id (uuid, primary key)
- referrer_id (uuid, foreign key → users.id) - Person who referred
- referee_id (uuid, foreign key → users.id) - Person who was referred
- referral_code (text)
- referrer_reward_amount (decimal)
- referrer_reward_status (enum: 'pending', 'credited', 'expired')
- referee_reward_amount (decimal)
- referee_reward_status (enum: 'pending', 'credited', 'expired')
- first_order_id (uuid, foreign key → orders.id, nullable)
- created_at (timestamp)
- rewarded_at (timestamp)

-- Wallet Transactions
wallet_transactions
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- transaction_type (enum: 'credit', 'debit')
- amount (decimal, not null)
- balance_after (decimal)
- source (enum: 'referral', 'refund', 'purchase', 'admin_adjustment')
- reference_id (text) - Order ID, referral ID, etc.
- description (text)
- created_at (timestamp)

-- Reviews
reviews
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- product_id (uuid, foreign key → products.id, on delete cascade)
- order_id (uuid, foreign key → orders.id, nullable)
- rating (integer, check between 1 and 5)
- title (text)
- review_text (text)
- images (text[]) - Array of image URLs
- is_verified_purchase (boolean, default false)
- is_approved (boolean, default false) - Admin moderation
- helpful_count (integer, default 0)
- created_at (timestamp)
- updated_at (timestamp)

-- Review Votes (helpful/not helpful)
review_votes
- user_id (uuid, foreign key → users.id, on delete cascade)
- review_id (uuid, foreign key → reviews.id, on delete cascade)
- is_helpful (boolean)
- PRIMARY KEY (user_id, review_id)

-- Blog Posts
blog_posts
- id (uuid, primary key)
- title (text, not null)
- slug (text, unique, not null, indexed)
- excerpt (text)
- content (text, not null)
- featured_image_url (text)
- author_id (uuid, foreign key → users.id)
- category (text)
- tags (text[])
- is_published (boolean, default false)
- published_at (timestamp)
- seo_title (text)
- seo_description (text)
- views_count (integer, default 0)
- created_at (timestamp)
- updated_at (timestamp)

-- Pages (Static content pages)
pages
- id (uuid, primary key)
- title (text, not null)
- slug (text, unique, not null)
- content (text, not null)
- page_type (enum: 'about', 'contact', 'policy', 'custom')
- seo_title (text)
- seo_description (text)
- is_active (boolean, default true)
- created_at (timestamp)
- updated_at (timestamp)

-- Banners
banners
- id (uuid, primary key)
- title (text)
- image_url_desktop (text, not null)
- image_url_mobile (text)
- link_type (enum: 'url', 'product', 'category')
- link_value (text) - URL, product ID, or category ID
- position (enum: 'homepage_hero', 'homepage_banner', 'category_banner')
- display_order (integer, default 0)
- start_date (timestamp)
- end_date (timestamp)
- is_active (boolean, default true)
- created_at (timestamp)

-- Navigation Menus
navigation_menus
- id (uuid, primary key)
- menu_type (enum: 'header', 'footer')
- name (text, not null)
- items (jsonb) - Nested JSON structure of menu items
- is_active (boolean, default true)
- updated_at (timestamp)

-- Settings (Key-value store for app settings)
settings
- key (text, primary key)
- value (jsonb)
- description (text)
- updated_at (timestamp)
- updated_by (uuid, foreign key → users.id)

-- Inventory Movements (Stock history)
inventory_movements
- id (uuid, primary key)
- product_id (uuid, foreign key → products.id)
- variant_id (uuid, foreign key → product_variants.id, nullable)
- branch_id (uuid, foreign key → branches.id, nullable)
- movement_type (enum: 'purchase', 'sale', 'return', 'adjustment', 'transfer')
- quantity_change (integer) - Positive for in, negative for out
- reference_type (text) - 'order', 'return', 'adjustment'
- reference_id (uuid)
- notes (text)
- performed_by (uuid, foreign key → users.id)
- created_at (timestamp)

-- Stock Transfers (Between branches)
stock_transfers
- id (uuid, primary key)
- transfer_number (text, unique, not null)
- from_branch_id (uuid, foreign key → branches.id)
- to_branch_id (uuid, foreign key → branches.id)
- status (enum: 'pending', 'in_transit', 'completed', 'cancelled')
- notes (text)
- initiated_by (uuid, foreign key → users.id)
- created_at (timestamp)
- completed_at (timestamp)

-- Stock Transfer Items
stock_transfer_items
- id (uuid, primary key)
- transfer_id (uuid, foreign key → stock_transfers.id, on delete cascade)
- product_id (uuid, foreign key → products.id)
- variant_id (uuid, foreign key → product_variants.id, nullable)
- quantity (integer, not null)

-- Branch Inventory (Stock levels per branch)
branch_inventory
- branch_id (uuid, foreign key → branches.id, on delete cascade)
- product_id (uuid, foreign key → products.id, on delete cascade)
- variant_id (uuid, foreign key → product_variants.id, on delete cascade, nullable)
- stock_quantity (integer, default 0)
- low_stock_threshold (integer, default 10)
- updated_at (timestamp)
- PRIMARY KEY (branch_id, product_id, variant_id)

-- WhatsApp Messages Log
whatsapp_messages
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, nullable)
- phone_number (text, not null)
- message_type (enum: 'otp', 'order_confirmation', 'order_shipped', 'order_delivered', 'return_update', 'promotional')
- template_name (text)
- message_sid (text) - Provider message ID
- status (enum: 'queued', 'sent', 'delivered', 'failed', 'read')
- reference_type (text) - 'order', 'return', etc.
- reference_id (uuid)
- sent_at (timestamp)
- delivered_at (timestamp)
- read_at (timestamp)
- error_message (text)

-- Email Log
email_logs
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, nullable)
- email_address (text, not null)
- email_type (enum: 'order_confirmation', 'invoice', 'shipping', 'delivery', 'password_reset', 'account_creation')
- subject (text)
- message_id (text) - Provider message ID
- status (enum: 'queued', 'sent', 'delivered', 'bounced', 'failed', 'opened')
- reference_type (text)
- reference_id (uuid)
- sent_at (timestamp)
- opened_at (timestamp)
- error_message (text)

-- Activity Logs (Audit trail)
activity_logs
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, nullable)
- action_type (text) - 'create', 'update', 'delete', 'login', etc.
- entity_type (text) - 'product', 'order', 'user', etc.
- entity_id (uuid)
- changes (jsonb) - Before/after values
- ip_address (inet)
- user_agent (text)
- created_at (timestamp)

-- Contact Form Submissions
contact_submissions
- id (uuid, primary key)
- name (text, not null)
- email (text, not null)
- phone (text)
- subject (text)
- message (text, not null)
- status (enum: 'new', 'in_progress', 'resolved')
- assigned_to (uuid, foreign key → users.id, nullable)
- admin_notes (text)
- created_at (timestamp)
- resolved_at (timestamp)

-- Notifications
notifications
- id (uuid, primary key)
- user_id (uuid, foreign key → users.id, on delete cascade)
- notification_type (enum: 'order', 'return', 'promotion', 'system')
- title (text, not null)
- message (text, not null)
- link (text)
- is_read (boolean, default false)
- created_at (timestamp)

-- POS Shifts (Cash register management)
pos_shifts
- id (uuid, primary key)
- branch_id (uuid, foreign key → branches.id)
- counter_id (uuid, foreign key → counters.id)
- seller_id (uuid, foreign key → sellers.id)
- shift_start (timestamp, not null)
- shift_end (timestamp)
- opening_cash (decimal, default 0)
- expected_cash (decimal) - Calculated based on sales
- actual_cash (decimal) - Declared by cashier
- cash_difference (decimal) - actual - expected
- total_sales (decimal)
- total_orders (integer)
- payment_breakdown (jsonb) - {cash: 5000, card: 3000, upi: 2000}
- notes (text)
- status (enum: 'open', 'closed')
- created_at (timestamp)

-- SEO Redirects
seo_redirects
- id (uuid, primary key)
- from_path (text, unique, not null)
- to_path (text, not null)
- redirect_type (integer, default 301) - 301 or 302
- is_active (boolean, default true)
- created_at (timestamp)
```

---

### 5. API Integrations

#### A. Razorpay Integration
- **Order Creation**: 
  - Generate Razorpay order before checkout
  - Store order ID in database
  
- **Payment Collection**:
  - Online: Razorpay Checkout SDK
  - POS: Razorpay POS terminal API
  
- **Payment Verification**: 
  - Webhook to verify payment signature
  - Update order payment status
  
- **Refund Processing**: 
  - Automated refunds for cancellations/returns
  - Partial refunds support
  
- **Payment Methods**: 
  - Cards (Credit/Debit)
  - UPI (Google Pay, PhonePe, Paytm, etc.)
  - Wallets (Paytm, PhonePe, Amazon Pay, etc.)
  - Net Banking
  - EMI options
  
- **Webhooks**:
  - Payment captured
  - Payment failed
  - Refund processed
  
- **Test/Live Mode**: Environment-based configuration

#### B. BlueDart Integration
- **Pincode Serviceability Check**: 
  - Verify if delivery is available to pincode
  - Get estimated delivery time
  
- **Rate Calculator**: 
  - Get shipping cost based on:
    - Product weight
    - Dimensions
    - Origin pincode
    - Destination pincode
  
- **Shipment Booking API**: 
  - Create shipment
  - Get AWB (Airway Bill) number
  - Get tracking number
  
- **Track Shipment**: 
  - Real-time tracking status via API
  - Tracking events:
    - Booked
    - In Transit
    - Out for Delivery
    - Delivered
    - Exceptions/Delays
  
- **Generate Shipping Label**: 
  - Download label PDF
  - Print label from admin
  
- **Webhook Integration**: 
  - Receive status update notifications
  - Auto-update order status
  
- **COD Remittance**:
  - Track COD collections
  - Remittance reports

#### C. WhatsApp Business API Integration
- **Provider Setup** (Choose one):
  - Twilio WhatsApp API
  - Meta WhatsApp Business Platform
  - Gupshup
  - Interakt
  
- **Configuration**:
  - Business phone number verification
  - Create message templates
  - Get template approval from Meta
  
- **Message Templates** (Pre-approved):
  ```
  1. OTP Template:
     "Your OTP for login is {{1}}. Valid for 5 minutes. - {{2}}"
  
  2. Order Confirmation (Online):
     "Hi {{1}}, 
     Your order {{2}} has been confirmed! 
     Order Total: ₹{{3}}
     Estimated Delivery: {{4}}
     Track: {{5}}
     Thanks for shopping!"
  
  3. Order Confirmation (POS):
     "Hi {{1}},
     Thanks for visiting our {{2}} store!
     Invoice No: {{3}}
     Amount: ₹{{4}}
     View Invoice: {{5}}
     Visit again!"
  
  4. Payment Confirmation:
     "Payment of ₹{{1}} received for order {{2}}. 
     Payment ID: {{3}}"
  
  5. Order Shipped:
     "Great news! Your order {{1}} has been shipped.
     Tracking Number: {{2}}
     Courier: BlueDart
     Track: {{3}}
     Expected Delivery: {{4}}"
  
  6. Out for Delivery:
     "Your order {{1}} is out for delivery today!
     Delivery Partner: {{2}}
     Contact: {{3}}"
  
  7. Order Delivered:
     "Your order {{1}} has been delivered successfully!
     Enjoy your purchase and don't forget to review.
     Review here: {{2}}"
  
  8. Order Cancelled:
     "Your order {{1}} has been cancelled.
     Refund of ₹{{2}} will be processed in 5-7 days.
     Refund Mode: {{3}}"
  
  9. Return Request:
     "Your return request {{1}} for order {{2}} has been received.
     We'll pick up the items within {{3}} days.
     Track: {{4}}"
  
  10. Refund Processed:
      "Refund of ₹{{1}} for order {{2}} has been processed.
      Refund ID: {{3}}
      It will reflect in {{4}} days."
  ```
  
- **API Endpoints**:
  - Send message
  - Send media (PDF invoice, images)
  - Get message status
  - Webhook for delivery status
  
- **Features**:
  - Send order confirmations (online & POS)
  - Send invoices as PDF attachment
  - Track order links
  - Return/refund updates
  - OTP for login
  - Promotional messages (opt-in only)
  
- **Delivery Status Tracking**:
  - Sent
  - Delivered
  - Read
  - Failed (with error reason)
  
- **Rate Limits**:
  - Respect provider rate limits
  - Queue messages
  - Retry logic for failures
  
- **Opt-in Management**:
  - User consent for promotional messages
  - Opt-out mechanism
  - Transactional messages (no opt-in needed)

#### D. Email Integration (Resend/SendGrid)
- **Transactional Emails**:
  - Order confirmation (with invoice PDF)
  - Payment confirmation
  - Shipping notification
  - Delivery confirmation
  - Return/refund updates
  - Password reset
  - Account creation
  
- **Email Templates**:
  - Responsive HTML templates
  - Brand colors & logo
  - Dynamic content variables
  - Attachment support (invoices)
  
- **Webhooks**:
  - Email opened
  - Link clicked
  - Email bounced
  - Spam complaint

#### E. SMS Integration (Backup - MSG91)
- **Use Cases** (Critical notifications only):
  - OTP for login
  - Order confirmation (if WhatsApp fails)
  - Payment failure alerts
  
- **Templates**:
  - DLT-registered templates
  - Transactional route

---

### 6. Key Functionalities

#### A. Product Variants System
- **Variant Creation**:
  - Define variant attributes (Size, Color, Material, etc.)
  - Create all combinations automatically
  - Or manually create specific combinations
  
- **Variant-Specific Data**:
  - Unique SKU per variant
  - Unique barcode (optional)
  - Price adjustment (+ or - from base price)
  - Individual stock quantity
  - Variant-specific images/videos
  - Availability toggle
  
- **Frontend Display**:
  - Variant selector (dropdowns or swatches)
  - Real-time updates on selection:
    - Displayed images/videos
    - Price
    - Stock availability
    - Add to cart with correct variant
  
- **Inventory Management**:
  - Track stock per variant
  - Low stock alerts per variant
  - Out of stock variants disabled in selector

#### B. Coupon System
- **Discount Types**:
  - Percentage discount (with max cap)
  - Flat amount discount
  - Free shipping
  - Buy X Get Y (future enhancement)
  
- **Validation Rules**:
  - Minimum order value
  - User eligibility:
    - First order only
    - Specific user IDs
    - User segments
  - Product/Category restrictions:
    - Applicable to all products
    - Specific products only
    - Specific categories only
    - Exclude sale items
  - Date/time range (valid from - valid until)
  - Usage limits:
    - Total usage limit
    - Per customer limit
  
- **Application**:
  - Manual entry by customer
  - Auto-apply best coupon at checkout
  - Show available coupons on cart/checkout
  
- **Stacking**:
  - Define if coupons can stack with other offers
  - Priority rules if multiple coupons eligible

#### C. Referral System
- **Referral Code Generation**:
  - Each user gets unique code (e.g., "JOHN2024")
  - Stored in users.referral_code
  
- **Referral Flow**:
  1. User A shares referral code/link
  2. User B signs up using code
  3. User B's referred_by field = User A's ID
  4. User B places first order
  5. Reward triggered for both:
     - Referrer (User A) gets credit in wallet
     - Referee (User B) gets discount on first order
  
- **Reward Configuration**:
  - Referrer reward amount (e.g., ₹100 wallet credit)
  - Referee reward (e.g., 10% off or ₹50 off first order)
  - Minimum first order value to qualify
  - Reward expiry period
  
- **Tracking**:
  - Referrals made
  - Successful conversions
  - Pending rewards
  - Credited rewards
  - Earnings history
  
- **Dashboard**:
  - Total referrals
  - Pending earnings
  - Lifetime earnings
  - Share buttons (WhatsApp, social media)

#### D. Order Flow (Online)
1. **Order Placement**:
   - Customer adds products to cart
   - Applies coupon/referral (optional)
   - Proceeds to checkout
   - Fills/selects shipping address
   - Selects shipping method
   - Reviews order summary
   - Places order (creates order record with "pending" status)
   
2. **Payment Processing**:
   - Razorpay order created
   - Customer redirected to payment gateway
   - Customer completes payment
   - Razorpay webhook verifies payment
   - Order status → "confirmed"
   - Payment status → "paid"
   - Inventory deducted
   
3. **Confirmation & Notification**:
   - Generate invoice PDF
   - Send order confirmation email with invoice
   - Send WhatsApp message with order details & invoice
   - Display order confirmation page
   
4. **Fulfillment**:
   - Admin views order in dashboard
   - Admin prepares package
   - Admin generates BlueDart shipping label
   - Admin marks order as "shipped"
   - Tracking number added to order
   - Send shipping notification (email + WhatsApp)
   
5. **Tracking**:
   - Customer tracks via tracking page
   - Real-time BlueDart API updates
   - Status updates sent via WhatsApp
   - "Out for Delivery" notification
   
6. **Delivery**:
   - Courier delivers package
   - BlueDart webhook updates status
   - Order status → "delivered"
   - Send delivery confirmation (email + WhatsApp)
   - Prompt for product review
   
7. **Post-Delivery**:
   - Customer can review products
   - Return/exchange window open (e.g., 7 days)

#### E. Order Flow (POS)
1. **Seller Login**:
   - Select branch
   - Enter counter number
   - Login with credentials
   
2. **Product Selection**:
   - Search/scan products
   - Add to cart
   - Adjust quantities
   
3. **Customer Selection** (Optional):
   - Search existing customer by phone
   - Or create new customer (quick form)
   - Or proceed as guest
   
4. **Discount Application** (Optional):
   - Apply coupon code
   - Or manager-authorized manual discount
   
5. **Payment**:
   - Select payment method (cash/card/UPI)
   - For cash: Enter amount tendered, calculate change
   - For card/UPI: Process via Razorpay POS terminal
   - Complete payment
   
6. **Receipt Generation**:
   - Auto-print thermal receipt
   - Ask customer for digital receipt:
     - Email invoice PDF
     - WhatsApp invoice PDF
     - SMS invoice link
     - Or skip
   
7. **Inventory Update**:
   - Deduct stock from branch inventory
   - Sync with central inventory
   
8. **Shift Management**:
   - All sales tracked under seller's shift
   - Shift summary available for end-of-day reconciliation

#### F. Return/Refund System
- **Return Window**: 
  - Configurable (7/14/30 days from delivery)
  - Different windows for different categories (optional)
  
- **Eligible Reasons**:
  - Size/fit issue
  - Product defect/damage
  - Wrong item received
  - Quality not as expected
  - Changed mind (if policy allows)
  
- **Return Process (Online)**:
  1. Customer initiates return from order details page
  2. Selects items & quantity to return
  3. Selects return reason & uploads images (optional)
  4. Submits return request (status: "requested")
  5. Admin reviews request
  6. Admin approves/rejects
  7. If approved:
     - Pickup scheduled (BlueDart reverse pickup)
     - Customer notified via email + WhatsApp
     - Status: "approved" → "picked_up"
  8. Admin receives returned items
  9. Admin inspects items (status: "inspected")
  10. If items acceptable:
      - Refund initiated
      - Status: "refunded"
  11. Refund processed to original source or wallet
  12. Customer notified
  
- **Return Process (POS)**:
  1. Customer brings items to store with invoice
  2. Seller searches order by invoice number
  3. Verifies items & condition
  4. Processes return in POS system
  5. Immediate refund (cash or original method)
  6. Receipt printed
  
- **Refund Methods**:
  - Original payment source (for online orders)
  - Wallet credit (faster, customer choice)
  - Cash (for POS returns)
  
- **Refund Timeline**:
  - Wallet: Instant
  - Original source: 5-7 business days
  - Cash: Immediate (POS)
  
- **Inventory Handling**:
  - Returned items added back to inventory
  - Option to mark as "damaged" (not for resale)
  
- **Exchanges**:
  - Same product, different size/color
  - Process as return + new order
  - No additional shipping charges if eligible

#### G. Invoice Generation
- **Invoice Data**:
  - Invoice number (unique, sequential)
  - Invoice date
  - Order number
  - Store details (name, address, GSTIN)
  - Customer details (name, address, phone)
  - Itemized product list:
    - Product name & variant
    - HSN code
    - Quantity
    - Unit price
    - Discount
    - Taxable value
    - Tax rate
    - Tax amount (CGST, SGST, IGST)
    - Line total
  - Subtotal
  - Total discount
  - Total tax (split by CGST, SGST, IGST)
  - Grand total
  - Payment method
  - Amount in words
  
- **Invoice Generation Triggers**:
  - Online order: On payment confirmation
  - POS order: On sale completion
  
- **Invoice Format**:
  - PDF using React-PDF or jsPDF
  - GST-compliant format
  - Company logo & branding
  
- **Invoice Delivery**:
  - **Online Orders**:
    - Email as PDF attachment
    - WhatsApp as PDF attachment
    - Download link in order details
    - Stored in Supabase Storage
  
  - **POS Orders**:
    - Thermal receipt (printed)
    - Email PDF (if customer provides email)
    - WhatsApp PDF (if customer provides phone)
  
- **Invoice Storage**:
  - All invoices stored in Supabase Storage
  - Organized by year/month folders
  - Accessible to admin & customer
  - Downloadable/reprintable anytime

---

### 7. Mobile-First Design Requirements

#### Responsive Breakpoints
- **Mobile**: < 640px (PRIMARY FOCUS)
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

#### Mobile UX Priorities
- **Touch-friendly**:
  - Minimum 44px touch targets
  - Adequate spacing between interactive elements
  - Large, easily tappable buttons
  
- **Navigation**:
  - Sticky bottom navigation bar:
    - Home
    - Categories
    - Cart (with badge)
    - Account
  - Hamburger menu for additional links
  - Back-to-top button
  
- **Product Listing**:
  - 2-column grid on mobile
  - Drawer-based filters (slide from left/bottom)
  - Sort options in dropdown
  - Active filter chips with close button
  - Infinite scroll or paginated
  
- **Product Detail**:
  - Swipeable image gallery (carousel)
  - Sticky "Add to Cart" button at bottom
  - Collapsible sections (accordion):
    - Description
    - Size guide
    - Delivery info
    - Reviews
  - Floating cart icon with quantity badge
  
- **Checkout**:
  - Single-column layout
  - Sticky order summary (collapsible)
  - Large, clear CTA buttons
  - Progress indicator (steps)
  
- **Cart**:
  - Easy quantity adjustment (+ / - buttons)
  - Swipe to delete items
  - Sticky checkout button
  
- **Forms**:
  - Autofocus on first field
  - Input type optimization (tel, email, number)
  - Address autofill support
  - Inline validation with error messages
  - Loading states on submit
  
- **Performance**:
  - Lazy load images below fold
  - Skeleton loaders for async content
  - Optimistic UI updates
  - Offline support (service worker)
  - Fast initial load (< 3s on 3G)
  
- **Native-like Features**:
  - Pull-to-refresh
  - Smooth page transitions
  - Loading spinners
  - Toast notifications
  - Bottom sheet modals
  
- **Accessibility**:
  - High contrast text
  - ARIA labels
  - Keyboard navigation support
  - Screen reader compatibility

#### Design System
- **Colors**:
  - Primary brand color
  - Secondary/accent color
  - Success, warning, error colors
  - Neutral grays
  
- **Typography**:
  - Readable font sizes (min 16px for body)
  - Clear hierarchy (H1, H2, H3, etc.)
  - Line height 1.5+ for body text
  
- **Components**:
  - Buttons (primary, secondary, ghost, icon)
  - Cards (product, order, etc.)
  - Badges (status, count)
  - Chips (filters, tags)
  - Modals & drawers
  - Form inputs (text, select, radio, checkbox)
  - Alerts & toasts
  - Loaders (spinner, skeleton)
  - Empty states
  - Error states

---

### 8. Performance & Security

#### Performance Optimization
- **Server Components (RSC)**:
  - Use Server Components for static content
  - Minimize client-side JavaScript
  - Fetch data on server when possible
  
- **Image Optimization**:
  - Next.js Image component
  - WebP format with fallback
  - Lazy loading below fold
  - Responsive images (srcset)
  - Image CDN (Cloudinary/Imgix optional)
  
- **Code Splitting**:
  - Route-based code splitting (automatic in Next.js)
  - Dynamic imports for heavy components
  - Lazy load modals, drawers
  
- **Caching Strategy**:
  - ISR (Incremental Static Regeneration) for product pages
  - SWR for client-side data fetching
  - Cache API responses (React Query/SWR)
  - CDN caching for static assets
  - Redis for session & rate limiting
  
- **Database Optimization**:
  - Index frequently queried columns (slug, email, phone, SKU, etc.)
  - Connection pooling (Supabase handles this)
  - Optimize complex queries
  - Use database views for complex reports
  - Pagination for large datasets
  
- **Bundle Optimization**:
  - Tree shaking
  - Minification
  - Compression (Gzip/Brotli)
  - Remove unused dependencies
  
- **Performance Targets**:
  - Lighthouse Score: 90+ (mobile & desktop)
  - First Contentful Paint (FCP): < 1.8s
  - Largest Contentful Paint (LCP): < 2.5s
  - Time to Interactive (TTI): < 3.8s
  - Cumulative Layout Shift (CLS): < 0.1

#### Security Best Practices
- **Authentication**:
  - Supabase Auth (secure by default)
  - JWT tokens with expiration
  - HTTP-only cookies for tokens
  - Refresh token rotation
  - OTP for phone verification
  
- **Authorization**:
  - Row Level Security (RLS) in Supabase
  - Role-based access control (RBAC)
  - API route protection
  - Admin routes protected
  
- **Payment Security**:
  - PCI-DSS compliant (via Razorpay)
  - Never store card details
  - Payment signature verification
  - Webhook signature validation
  
- **Data Protection**:
  - HTTPS/TLS encryption (enforce)
  - Environment variables for secrets
  - Never expose API keys in client
  - Encrypt sensitive data at rest (optional)
  
- **Input Validation**:
  - Validate on client (UX) and server (security)
  - Sanitize user inputs (prevent XSS)
  - Use Zod schemas for validation
  - SQL injection prevention (Supabase ORM)
  
- **CSRF Protection**:
  - CSRF tokens on forms
  - SameSite cookie attribute
  
- **Rate Limiting**:
  - Protect login endpoints
  - Protect API routes
  - Use Redis for rate limit tracking
  - Implement exponential backoff
  
- **Security Headers**:
  - Content Security Policy (CSP)
  - X-Frame-Options
  - X-Content-Type-Options
  - Strict-Transport-Security
  
- **Logging & Monitoring**:
  - Log authentication attempts
  - Log failed payments
  - Log admin actions
  - Monitor suspicious activity
  - Set up alerts for anomalies
  
- **Compliance**:
  - GDPR compliance (if applicable)
  - Data retention policies
  - User data export/deletion
  - Cookie consent
  - Privacy policy

---

### 9. Additional Features

#### Nice to Have (Future Enhancements)
- **PWA (Progressive Web App)**:
  - Installable on mobile
  - Offline capability
  - Add to home screen prompt
  
- **Push Notifications**:
  - Order status updates
  - Flash sale alerts
  - Back-in-stock notifications
  - Abandoned cart reminders
  
- **Advanced Features**:
  - Size recommendation engine (AI-based)
  - Visual search (upload image to find similar)
  - Virtual try-on (AR)
  - Recently viewed products
  - Product comparison (side-by-side)
  - Gift cards & vouchers
  - Subscription/recurring orders
  - Pre-orders for upcoming products
  - Wishlist sharing
  
- **Multi-language Support**:
  - Hindi + English
  - Language switcher
  - RTL support (future)
  
- **Multi-currency** (if expanding internationally)

- **Advanced Analytics**:
  - Heatmaps (Hotjar/Clarity)
  - Session recordings
  - A/B testing
  - Conversion funnel analysis
  
- **Marketing Automation**:
  - Email/WhatsApp campaigns
  - Customer segmentation
  - Automated drip campaigns
  - Win-back campaigns
  
- **Social Features**:
  - Social login (Facebook, Apple)
  - Social sharing incentives
  - User-generated content (customer photos)
  
- **Loyalty Program**:
  - Points for purchases
  - Tier-based benefits
  - Birthday rewards
  
- **Live Chat**:
  - Customer support widget
  - Chatbot for FAQs
  - Live agent handoff
  
- **Advanced Inventory**:
  - Automated reorder points
  - Supplier management
  - Purchase orders
  - Demand forecasting

---

### 10. Development Phases & Timeline

#### Phase 1: Foundation & Setup (Week 1-2)
**Tasks:**
- [ ] Next.js 14 project setup with TypeScript
- [ ] Supabase project creation & configuration
- [ ] Database schema implementation
- [ ] Row Level Security (RLS) policies
- [ ] Authentication setup (email, phone OTP, social login)
- [ ] Basic UI components library (shadcn/ui)
- [ ] Design system setup (colors, typography, spacing)
- [ ] Environment configuration (dev, staging, prod)
- [ ] Git repository & branching strategy
- [ ] CI/CD pipeline setup (GitHub Actions/Vercel)

**Deliverables:**
- Working dev environment
- Database with schema
- Auth system functional
- Basic UI components

---

#### Phase 2: Core E-commerce - Products (Week 3-4)
**Tasks:**
- [ ] Product listing page (PLP) with filters & sort
- [ ] Product detail page (PDP) with variants
- [ ] Variant selector with real-time updates
- [ ] Image/video gallery (zoom, swipe)
- [ ] Related products section
- [ ] Size guide modal
- [ ] Product search functionality
- [ ] Category pages
- [ ] Breadcrumb navigation
- [ ] Product admin CRUD
- [ ] Variant management
- [ ] Media library
- [ ] Category & brand management
- [ ] CSV import/export for products

**Deliverables:**
- Fully functional product catalog
- Admin product management
- Responsive product pages

---

#### Phase 3: Shopping Flow (Week 5-6)
**Tasks:**
- [ ] Cart functionality (add, update, remove)
- [ ] Cart page with price breakdown
- [ ] Wishlist functionality
- [ ] Guest checkout
- [ ] Address management (add, edit, delete, select)
- [ ] Shipping method selection
- [ ] Checkout page (multi-step or single page)
- [ ] Order summary component
- [ ] Razorpay integration (order creation)
- [ ] Payment processing
- [ ] Payment verification (webhook)
- [ ] Order confirmation page
- [ ] Coupon application logic
- [ ] Referral code application

**Deliverables:**
- Complete shopping flow
- Payment gateway integrated
- Order creation functional

---

#### Phase 4: Order Management & Fulfillment (Week 7-8)
**Tasks:**
- [ ] Order processing system
- [ ] Order status management
- [ ] BlueDart API integration:
  - [ ] Pincode serviceability
  - [ ] Rate calculation
  - [ ] Shipment booking
  - [ ] Tracking API
  - [ ] Label generation
- [ ] Invoice PDF generation
- [ ] Email notifications (Resend/SendGrid):
  - [ ] Order confirmation
  - [ ] Shipping notification
  - [ ] Delivery confirmation
- [ ] WhatsApp integration:
  - [ ] Setup WhatsApp Business API
  - [ ] Create & get approval for templates
  - [ ] Send order updates
  - [ ] Send invoices
- [ ] Order tracking page (customer-facing)
- [ ] My Orders page
- [ ] Order details page
- [ ] Cancel order functionality
- [ ] Return/exchange request system
- [ ] Refund processing
- [ ] Admin order dashboard
- [ ] Admin order management
- [ ] Order search & filters
- [ ] Bulk order operations

**Deliverables:**
- Complete order lifecycle
- Shipping integration
- Notifications (email + WhatsApp)
- Customer order tracking
- Admin order management

---

#### Phase 5: POS System (Week 9-10)
**Tasks:**
- [ ] POS database schema (branches, counters, sellers)
- [ ] Branch management (CRUD)
- [ ] Counter management (CRUD)
- [ ] Seller/cashier management (CRUD)
- [ ] POS login system
- [ ] POS main interface:
  - [ ] Product search & selection
  - [ ] Barcode scanning support
  - [ ] Cart management
  - [ ] Customer search/creation
  - [ ] Discount application
  - [ ] Payment processing (cash, card, UPI)
  - [ ] Split payment support
- [ ] Receipt generation & printing (ESC/POS)
- [ ] Invoice sent via email & WhatsApp (POS)
- [ ] POS order syncing with main system
- [ ] Branch-wise inventory management
- [ ] Stock transfer between branches
- [ ] POS shift management
- [ ] End-of-day reconciliation
- [ ] POS offline mode (service worker)
- [ ] POS reports (sales by seller, branch, etc.)
- [ ] Razorpay POS terminal integration
- [ ] Hardware integration guide (printer, scanner, cash drawer)

**Deliverables:**
- Fully functional POS system
- Branch & counter management
- POS sales processing
- Offline capability
- Receipt printing
- POS-specific reports

---

#### Phase 6: Admin Dashboard & Marketing (Week 11-12)
**Tasks:**
- [ ] Admin dashboard home (metrics, charts)
- [ ] Customer management (list, details, segments)
- [ ] Coupon system:
  - [ ] Coupon CRUD
  - [ ] Coupon validation logic
  - [ ] Coupon analytics
- [ ] Referral system:
  - [ ] Referral code generation
  - [ ] Referral tracking
  - [ ] Reward crediting
  - [ ] Referral dashboard (customer-facing)
- [ ] Banner management
- [ ] Promotions/offers management
- [ ] Blog system:
  - [ ] Blog post CRUD
  - [ ] Categories & tags
  - [ ] Blog listing & detail pages
- [ ] Static pages editor (About, Policies, etc.)
- [ ] Navigation menu builder
- [ ] Homepage section customization
- [ ] User & role management
- [ ] Settings pages:
  - [ ] General settings
  - [ ] Payment settings
  - [ ] Shipping settings
  - [ ] Tax settings
  - [ ] Email settings
  - [ ] WhatsApp settings
  - [ ] POS settings
  - [ ] Notification settings
  - [ ] Return/refund settings

**Deliverables:**
- Complete admin panel
- Marketing tools (coupons, referrals, banners)
- Content management (blog, pages)
- Comprehensive settings

---

#### Phase 7: Reports & Analytics (Week 13)
**Tasks:**
- [ ] Sales reports:
  - [ ] By date range
  - [ ] By channel (online vs POS)
  - [ ] By branch
  - [ ] By category
  - [ ] By payment method
  - [ ] By seller
- [ ] Product performance reports
- [ ] Customer analytics
- [ ] Inventory reports
- [ ] Financial reports
- [ ] Coupon usage reports
- [ ] Referral reports
- [ ] Export functionality (CSV, PDF, Excel)
- [ ] Dashboard charts & visualizations

**Deliverables:**
- Comprehensive reporting system
- Data visualization
- Export capabilities

---

#### Phase 8: Testing & Quality Assurance (Week 14-15)
**Tasks:**
- [ ] Unit testing (Jest):
  - [ ] Utility functions
  - [ ] API routes
  - [ ] Business logic
- [ ] Integration testing:
  - [ ] Database operations
  - [ ] External API integrations
- [ ] E2E testing (Playwright):
  - [ ] Shopping flow
  - [ ] Checkout & payment
  - [ ] Order management
  - [ ] POS flow
  - [ ] Admin operations
- [ ] Security testing:
  - [ ] Penetration testing
  - [ ] SQL injection prevention
  - [ ] XSS prevention
  - [ ] CSRF protection
- [ ] Performance testing:
  - [ ] Load testing
  - [ ] Lighthouse audits
  - [ ] Core Web Vitals
- [ ] Cross-browser testing (Chrome, Safari, Firefox, Edge)
- [ ] Mobile device testing (iOS, Android)
- [ ] Accessibility testing (WCAG compliance)
- [ ] Bug fixing & refinements

**Deliverables:**
- Comprehensive test suite
- Bug-free application
- Performance optimized
- Security hardened

---

#### Phase 9: Polish & Optimization (Week 16-17)
**Tasks:**
- [ ] UI/UX refinements based on testing
- [ ] Mobile responsiveness fine-tuning
- [ ] Animation & micro-interactions
- [ ] Error handling improvements
- [ ] Loading state optimizations
- [ ] Empty state designs
- [ ] 404 & error pages
- [ ] SEO optimization:
  - [ ] Meta tags
  - [ ] Structured data (Schema.org)
  - [ ] Sitemap generation
  - [ ] Robots.txt
  - [ ] Image alt texts
- [ ] Performance optimization:
  - [ ] Image optimization
  - [ ] Code splitting
  - [ ] Lazy loading
  - [ ] Caching strategies
- [ ] Analytics integration (Google Analytics, Tag Manager)
- [ ] Backup & disaster recovery setup
- [ ] Documentation:
  - [ ] API documentation
  - [ ] Admin user guide
  - [ ] POS user guide
  - [ ] Developer documentation

**Deliverables:**
- Polished, production-ready app
- SEO optimized
- Comprehensive documentation

---

#### Phase 10: Deployment & Launch (Week 18)
**Tasks:**
- [ ] Production environment setup
- [ ] Domain & SSL configuration
- [ ] Vercel/AWS deployment
- [ ] Supabase production setup
- [ ] Environment variables configuration
- [ ] Database migration to production
- [ ] Seed initial data (categories, settings)
- [ ] Payment gateway (Razorpay) live mode
- [ ] Shipping (BlueDart) live mode
- [ ] WhatsApp Business API live setup
- [ ] Email service (Resend/SendGrid) live setup
- [ ] Monitoring & logging setup (Sentry, LogRocket)
- [ ] Backup automation
- [ ] CDN configuration
- [ ] Security headers configuration
- [ ] Rate limiting setup
- [ ] Final pre-launch checklist
- [ ] Soft launch (beta testing with select users)
- [ ] Launch 🚀
- [ ] Post-launch monitoring
- [ ] Bug hotfixes (if any)

**Deliverables:**
- Live production application
- Monitoring & logging active
- Backups configured
- Launch successful

---

#### Post-Launch (Ongoing)
- [ ] Customer feedback collection
- [ ] Feature requests tracking
- [ ] Bug fixes & maintenance
- [ ] Performance monitoring
- [ ] Security updates
- [ ] Dependency updates
- [ ] New feature development (backlog)
- [ ] Marketing campaigns
- [ ] A/B testing
- [ ] Continuous improvement

---

### 11. Final Deliverables Checklist

#### Code & Repository
- [ ] Complete Next.js application source code
- [ ] TypeScript with strict mode
- [ ] ESLint & Prettier configured
- [ ] Git repository with clean history
- [ ] Meaningful commit messages
- [ ] Feature branches merged
- [ ] Production-ready main branch

#### Database & Backend
- [ ] Supabase project with schema
- [ ] Row Level Security (RLS) policies
- [ ] Database indexes optimized
- [ ] Seed data scripts
- [ ] Database backup strategy

#### Admin Dashboard
- [ ] Fully functional admin panel
- [ ] All CRUD operations
- [ ] Reports & analytics
- [ ] Settings & configuration
- [ ] User & role management

#### Customer Frontend
- [ ] Responsive, mobile-first design
- [ ] All e-commerce pages
- [ ] Shopping cart & checkout
- [ ] User account & orders
- [ ] Wishlist & saved items
- [ ] Policy & info pages

#### POS System
- [ ] Web-based POS interface
- [ ] Branch & counter management
- [ ] Seller management
- [ ] Sales processing
- [ ] Receipt printing
- [ ] Offline mode
- [ ] Shift management

#### Integrations
- [ ] Razorpay (online & POS)
- [ ] BlueDart shipping
- [ ] WhatsApp Business API
- [ ] Email service
- [ ] Analytics (Google Analytics)

#### Documentation
- [ ] README with setup instructions
- [ ] Environment variables guide
- [ ] API documentation
- [ ] Database schema documentation
- [ ] Deployment guide
- [ ] Admin user manual
- [ ] POS user manual
- [ ] Troubleshooting guide

#### Testing
- [ ] Unit tests (Jest)
- [ ] Integration tests
- [ ] E2E tests (Playwright)
- [ ] Test coverage reports

#### Performance & Security
- [ ] Lighthouse score 90+
- [ ] Core Web Vitals optimized
- [ ] Security headers configured
- [ ] SSL/TLS enforced
- [ ] Rate limiting implemented
- [ ] Input validation & sanitization

#### Deployment
- [ ] Production environment live
- [ ] Domain configured with SSL
- [ ] CDN setup
- [ ] Monitoring & logging active
- [ ] Backup automation
- [ ] Disaster recovery plan

---

### 12. Code Quality Standards

#### TypeScript
- [ ] Strict mode enabled
- [ ] Proper type definitions (no `any` unless absolutely necessary)
- [ ] Interfaces for complex objects
- [ ] Enums for constant values
- [ ] Type inference where possible

#### Code Style
- [ ] ESLint configured with recommended rules
- [ ] Prettier for consistent formatting
- [ ] Consistent naming conventions:
  - PascalCase for components
  - camelCase for variables/functions
  - UPPER_SNAKE_CASE for constants
- [ ] Meaningful variable/function names
- [ ] DRY principle (Don't Repeat Yourself)
- [ ] SOLID principles where applicable

#### Comments & Documentation
- [ ] JSDoc comments for functions
- [ ] Inline comments for complex logic
- [ ] TODO comments for future improvements
- [ ] README files in major directories

#### Git Workflow
- [ ] Feature branch workflow
- [ ] Meaningful commit messages:
  - Format: `type(scope): description`
  - Types: feat, fix, docs, style, refactor, test, chore
  - Example: `feat(cart): add coupon application logic`
- [ ] Pull requests for code review
- [ ] No direct commits to main

#### Error Handling
- [ ] Try-catch blocks for async operations
- [ ] User-friendly error messages
- [ ] Error boundaries in React
- [ ] Server-side error logging
- [ ] Client-side error tracking (Sentry)

#### Testing
- [ ] Unit tests for business logic
- [ ] Integration tests for API routes
- [ ] E2E tests for critical flows
- [ ] Test coverage > 70%
- [ ] Tests run in CI/CD pipeline

---

### 13. Success Metrics & KPIs

#### Technical Metrics
- [ ] Page load time < 3s (mobile 3G)
- [ ] Lighthouse performance score > 90
- [ ] Zero critical security vulnerabilities
- [ ] 99.9% uptime
- [ ] API response time < 500ms (p95)

#### Business Metrics
- [ ] Conversion rate > 2%
- [ ] Cart abandonment rate < 70%
- [ ] Average order value (AOV)
- [ ] Customer lifetime value (CLV)
- [ ] Return customer rate > 30%

#### User Experience Metrics
- [ ] Time to first product view < 2s
- [ ] Checkout completion rate > 60%
- [ ] Mobile vs desktop traffic ratio
- [ ] Bounce rate < 50%
- [ ] User satisfaction (NPS score)

---

## Summary

This master prompt provides a complete, production-ready specification for building a comprehensive e-commerce application with:

✅ **Frontend**: Next.js 14 with mobile-first design  
✅ **Backend**: Supabase with Row Level Security (RLS)
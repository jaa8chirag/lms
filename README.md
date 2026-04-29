# 🎓 SaaS LMS + Website Builder — Complete Product Guide

> **A production-ready, multi-tenant Learning Management System** with an integrated Website Builder for coaching institutes.

---

## 📋 Table of Contents

1. [What This Product Does](#1-what-this-product-does)
2. [Architecture Overview](#2-architecture-overview)
3. [Project Structure](#3-project-structure)
4. [Getting Started (Local Setup)](#4-getting-started-local-setup)
5. [Environment Variables](#5-environment-variables)
6. [How Each Role Uses the Platform](#6-how-each-role-uses-the-platform)
7. [Website Builder Guide](#7-website-builder-guide)
8. [Payment Integration Guide](#8-payment-integration-guide)
9. [Making it Premium](#9-making-it-premium)
10. [Making it User-Friendly](#10-making-it-user-friendly)
11. [Deployment to Production (cPanel/WHM)](#11-deployment-to-production-cpanelwhm)
12. [API Reference](#12-api-reference)
13. [Feature Roadmap](#13-feature-roadmap)

---

## 1. What This Product Does

This is a **"SaaS" platform** — meaning you operate it as a business, and **coaching institutes pay you a monthly/yearly subscription fee** to get:

- ✅ Their own **online LMS** (like Udemy/Teachable) under their own brand
- ✅ A complete **public website** with a drag-and-drop builder
- ✅ **Student management**, analytics, quizzes, and certificates
- ✅ **Payment collection** from students via Razorpay/Stripe

---

## 2. Architecture Overview

```
                     ┌─────────────────────────────────────────┐
                     │           Your SaaS Platform             │
                     │         (platform.com)                   │
                     └────────────────┬────────────────────────┘
                                      │
              ┌───────────────────────┼──────────────────────────┐
              │                       │                          │
   ┌──────────▼──────────┐  ┌─────────▼─────────┐  ┌───────────▼────────────┐
   │  academy1.platform  │  │ academy2.platform  │  │  academy3.platform     │
   │  (Coaching Inst. 1) │  │ (Coaching Inst. 2) │  │  (Custom Domain)       │
   └──────────────────── ┘  └────────────────────┘  └────────────────────────┘
              │                       │
              └───────────────────────┘
                         │
              ┌──────────▼──────────┐
              │   Node.js API       │
              │   (Tenant Resolver  │
              │    Middleware)      │
              └──────────┬──────────┘
                         │
              ┌──────────▼──────────┐
              │   MySQL Database    │
              │   (Shared Schema,   │
              │    tenant_id col)   │
              └─────────────────────┘
```

### How Multi-Tenancy Works

Every coaching institute is a **Tenant**. All data (users, courses, pages, payments) is stored in a **single shared database** but isolated using a `tenant_id` column on every table.

When a student visits `myacademy.platform.com`:
1. The frontend sends `X-Tenant-Domain: myacademy.platform.com` header
2. The `tenantResolver` middleware finds the tenant in the DB
3. All subsequent queries are automatically scoped to that tenant

---

## 3. Project Structure

```
saas_LMS/
├── backend/                    ← Node.js + Express API
│   ├── server.js               ← Entry point
│   ├── .env.example            ← Copy to .env and fill in values
│   └── src/
│       ├── config/
│       │   └── database.js     ← MySQL/Sequelize connection
│       ├── controllers/
│       │   ├── authController.js      ← Signup, login, password reset
│       │   ├── courseController.js    ← Course/module/lesson CRUD
│       │   ├── studentController.js   ← Dashboard, progress, quiz
│       │   ├── paymentController.js   ← Razorpay & Stripe
│       │   ├── websiteController.js   ← Website builder API
│       │   └── saasController.js      ← Super admin endpoints
│       ├── middlewares/
│       │   ├── tenantResolver.js      ← Identifies the current tenant
│       │   ├── authMiddleware.js      ← JWT verify + RBAC
│       │   └── validate.js            ← Input validation
│       ├── models/
│       │   └── index.js               ← ALL database models + associations
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── courseRoutes.js
│       │   ├── studentRoutes.js
│       │   ├── paymentRoutes.js
│       │   ├── websiteRoutes.js
│       │   └── saasRoutes.js
│       └── services/
│           ├── storageService.js  ← AWS S3 / local file upload
│           ├── emailService.js    ← Nodemailer email sending
│           └── pdfService.js      ← Certificate & invoice PDF generation
│
├── frontend_tenant/              ← React App (Tenant LMS + Public Site)
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx              ← React entry point
│       ├── App.jsx               ← Routes + ProtectedRoute guard
│       ├── api/
│       │   └── axios.js          ← Pre-configured API client
│       ├── store/
│       │   ├── authStore.js      ← Zustand auth state
│       │   └── tenantStore.js    ← Tenant theme + branding
│       ├── layouts/
│       │   ├── PublicSiteLayout.jsx  ← Header + Footer for public pages
│       │   ├── DashboardLayout.jsx   ← Student sidebar layout
│       │   └── AdminLayout.jsx       ← Org admin sidebar layout
│       ├── pages/
│       │   ├── public/
│       │   │   ├── HomePage.jsx        ← Dynamic section renderer
│       │   │   ├── CoursesPage.jsx     ← Course catalog with filters
│       │   │   ├── CourseDetailPage.jsx ← Course detail + Razorpay checkout
│       │   │   └── DynamicPage.jsx     ← Renders any builder page by slug
│       │   ├── auth/
│       │   │   ├── LoginPage.jsx
│       │   │   ├── RegisterPage.jsx
│       │   │   └── ForgotPasswordPage.jsx
│       │   ├── student/
│       │   │   ├── StudentDashboard.jsx
│       │   │   └── CoursePlayerPage.jsx ← Netflix-style video player + comments
│       │   ├── admin/
│       │   │   ├── AdminDashboard.jsx  ← Revenue charts + stats
│       │   │   ├── AdminCourses.jsx    ← Course management
│       │   │   ├── AdminUsers.jsx
│       │   │   ├── AdminPayments.jsx
│       │   │   └── WebsiteBuilder.jsx  ← Full drag-and-drop builder UI
│       │   └── instructor/
│       │       └── InstructorCourseEdit.jsx
│       ├── components/
│       │   └── shared/
│       │       └── LoadingScreen.jsx
│       └── styles/
│           └── globals.css       ← Complete dark-theme design system
│
├── SYSTEM_DESIGN.md              ← Technical architecture document
└── README.md                     ← This file
```

---

## 4. Getting Started (Local Setup)

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- (Optional) Redis

### Step 1: Setup the Database

```sql
CREATE DATABASE saas_lms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Step 2: Setup the Backend

```bash
cd backend
cp .env.example .env
# Fill in your DB credentials, JWT secret, etc.
npm install
npm run dev
```

The API will start on `http://localhost:5000`.  
On first run, Sequelize will **auto-create all database tables** (`sync: alter`).

### Step 3: Setup the Frontend

```bash
cd frontend_tenant
npm install
npm run dev
```

The app will start on `http://localhost:3000`.

### Step 4: Seed a Super Admin

Connect to your MySQL DB and run:
```sql
INSERT INTO users (id, name, email, password_hash, role, is_active, is_email_verified, created_at, updated_at)
VALUES (
  UUID(),
  'Super Admin',
  'admin@yoursaas.com',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj5oJJzqzMqe', -- password: Admin@1234
  'super_admin',
  1, 1, NOW(), NOW()
);
```

---

## 5. Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

| Variable | Description |
|---|---|
| `DB_HOST` | MySQL host (usually `localhost`) |
| `DB_NAME` | Database name (`saas_lms`) |
| `DB_USER` / `DB_PASSWORD` | MySQL credentials |
| `JWT_SECRET` | Random 64-char string (use a password generator) |
| `RAZORPAY_KEY_ID` / `KEY_SECRET` | From Razorpay dashboard |
| `STRIPE_SECRET_KEY` | From Stripe dashboard |
| `AWS_ACCESS_KEY_ID` etc. | From AWS IAM console |
| `SMTP_HOST` etc. | Gmail or SendGrid SMTP |

> **Tip:** Without AWS, files are saved locally to `backend/uploads/`. This is fine for development.

---

## 6. How Each Role Uses the Platform

### 🦸‍♂️ Super Admin (You — the SaaS owner)
1. Log in at `yoursaas.com/login` with super admin credentials
2. View all coaching institutes from the SaaS Dashboard
3. Create/edit subscription plans (Starter, Pro, Enterprise)
4. Suspend inactive tenants
5. Monitor global revenue

### 🏢 Org Admin (Coaching Institute Owner)
1. Sign up at `yoursaas.com/register` → gets `theiracademy.platform.com`
2. Log in → lands on **Admin Dashboard**
3. Go to **Website Builder** → customize the public website
4. Go to **Courses** → create courses, add modules, upload videos
5. Share `theiracademy.platform.com` with students for enrollment
6. Go to **Payments** to view revenue from student course purchases

### 👨‍🏫 Instructor / Teacher
1. Admin creates their account and assigns role `instructor`
2. Log in → access **Instructor Course Edit** page
3. Upload video lessons (MP4), PDF notes, create quizzes
4. View student performance analytics per course
5. Monitor quiz scores and engagement stats

### 🎓 Student / Learner
1. Visit `theiracademy.platform.com`
2. Browse courses, click **Buy Now** → pay via Razorpay
3. After payment → automatically enrolled and redirected to dashboard
4. Click **Continue Learning** → full-screen video player
5. Complete lessons → progress tracked automatically
6. Finish all lessons → **Certificate PDF generated** and emailed

---

## 7. Website Builder Guide

The Website Builder is at `/admin/builder`. Here's how it works:

### Left Panel — "Pages" Tab
- Select which page to edit (Home, About, Courses, Contact, etc.)
- See the list of sections on that page
- **Drag sections to reorder** them (drag the grip icon)
- **Toggle sections** visible/hidden without deleting them

### Left Panel — "Add" Tab
- Click any section type to add it to the current page:
  - **Hero Banner** — Headline + CTA button
  - **Featured Courses** — Auto-synced from your LMS
  - **Stats/Numbers** — Show student counts, course counts
  - **Testimonials** — Student review cards
  - **CTA/Contact** — Call-to-action section

### Right Panel — Properties Editor
- Click any section in the preview → right panel shows editable properties
- Change the headline text, button text, colors, etc.
- Changes are **live in the preview**

### "Theme" Tab — Brand Settings
- Change **primary color** → applies to ALL buttons/links site-wide
- Update **SEO meta title and description** for Google Search

### Saving
- Click **"Save Changes"** to publish your edits
- Click **"Preview"** to see the live site in a new tab

---

## 8. Payment Integration Guide

### Razorpay (Recommended for India)

1. Create account at [razorpay.com](https://razorpay.com)
2. Get `Key ID` and `Key Secret` from Settings → API Keys
3. Add to `.env`:
   ```
   RAZORPAY_KEY_ID=rzp_live_xxxxx
   RAZORPAY_KEY_SECRET=xxxxx
   ```
4. Add Razorpay JS to `index.html`:
   ```html
   <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
   ```
5. Payment flow: Student clicks "Buy Now" → `createRazorpayOrder` API → Razorpay popup → `verifyRazorpayPayment` → Auto-enrolled

### Stripe (Recommended for International)

1. Get `Secret Key` from [stripe.com](https://stripe.com) Dashboard
2. Add to `.env`
3. For webhooks: `stripe listen --forward-to localhost:5000/api/payments/stripe/webhook`

---

## 9. Making it Premium 💎

### 9.1 White-Labeling (Most Important)
- Allow tenants on higher plans to **remove "Powered by" badge** in footer
- Offer **custom domain SSL** automation using Let's Encrypt + Certbot
- Allow tenants to set their own SMTP credentials so emails come from their domain

### 9.2 Content Security
- Enable **AWS CloudFront** for video delivery with signed URLs (15-min expiry)
- This prevents students from downloading video files directly
- Implement video **watermarking** with student name/email overlay

### 9.3 Advanced LMS Features (Upsells)
| Feature | Plan | Implementation |
|---|---|---|
| Drip Content | Pro | Set `drip_days` on modules |
| Live Classes | Pro | Zoom API integration |
| Certificates | All | pdfkit (already built) |
| Assignments | Enterprise | Upload + instructor grading |
| Mobile App | Enterprise | React Native wrapper |

### 9.4 Design Quality
- Use **high-quality stock video backgrounds** for hero sections
- Add **testimonial avatars** from real student photos
- Enable **dark/light mode toggle** for the LMS player
- Use `framer-motion` page transitions everywhere (already set up)

---

## 10. Making it User-Friendly 🌟

### 10.1 Onboarding Wizard for New Orgs
When a new coaching institute signs up, show a 3-step checklist:
```
Step 1: Upload your logo                    ✅
Step 2: Create your first course            ⬜
Step 3: Publish your website               ⬜
```
This is implemented by showing a dismissible banner on the Admin Dashboard.

### 10.2 Student Experience Best Practices
- **Auto-play next lesson** when current video ends (already in player)
- **Remember last position** in video using `watch_time_seconds` field
- **Mobile-first player** — the course player works on phones
- **Offline reading** — allow PDF downloads for enrolled students

### 10.3 Website Builder UX Tips
- Pre-fill sections with **demo content** so admins aren't staring at blank fields
- Add a **"Reset to Default"** option for each section
- Show a **mobile preview toggle** in the builder toolbar
- Warn before navigating away with **unsaved changes** (isDirty state already tracking this)

---

## 11. Deployment to Production (cPanel/WHM)

### Backend Deployment (Node.js on cPanel)

1. **Upload backend files** via File Manager or FTP to `~/backend/`
2. Create `.env` from `.env.example` and fill in production values
3. In cPanel → **Setup Node.js App**:
   - Application root: `backend/`
   - Application URL: `api.yourdomain.com`
   - Application startup file: `server.js`
   - Node.js version: 18.x
4. Click **"Run NPM Install"**
5. Click **"Start Application"**

### Frontend Deployment (React Build)

```bash
cd frontend_tenant
npm run build
# Upload the dist/ folder contents to public_html/
```

Or use the **Git/Autodeploy** feature in cPanel.

### Database

1. cPanel → **MySQL Databases** → Create `yourusername_saas_lms`
2. Update `.env` with the cPanel MySQL credentials
3. The app will auto-sync tables on first start

### Wildcard Subdomain Setup

For `*.yourdomain.com` to work:
1. cPanel → **Subdomains** → Create `*` wildcard subdomain pointing to `public_html`
2. cPanel → **SSL** → Install Let's Encrypt for `*.yourdomain.com`

### NGINX Reverse Proxy (for VPS)

```nginx
server {
    listen 80;
    server_name *.platform.com;

    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        root /var/www/lms/dist;
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 12. API Reference

### Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register-tenant` | None | Create new coaching institute |
| POST | `/api/auth/login` | None | Login (all roles) |
| POST | `/api/auth/forgot-password` | None | Send password reset email |
| GET | `/api/auth/me` | JWT | Get current user |

### Public Website (No Auth)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/public/website` | Get tenant branding + nav |
| GET | `/api/public/pages/:slug` | Get page sections for builder |
| GET | `/api/public/courses` | List published courses |
| GET | `/api/public/courses/:slug` | Get course detail |
| GET | `/api/sitemap.xml` | Auto-generated SEO sitemap |

### Student (JWT Required)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/student/dashboard` | Enrolled courses + progress |
| GET | `/api/student/courses/:id/content` | Full course with drip status |
| POST | `/api/student/lessons/:id/complete` | Mark lesson done + recalc progress |
| POST | `/api/student/quizzes/:id/submit` | Submit quiz, get grade |
| GET/POST | `/api/student/lessons/:id/comments` | Discussion forum |

### Payments
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/payments/razorpay/create-order` | Start Razorpay checkout |
| POST | `/api/payments/razorpay/verify` | Verify + auto-enroll |
| POST | `/api/payments/stripe/create-intent` | Start Stripe checkout |
| POST | `/api/payments/stripe/webhook` | Stripe auto-enroll webhook |

### Admin (org_admin role)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Stats + charts |
| PUT | `/api/admin/website/settings` | Update branding/theme |
| GET/PUT/POST | `/api/admin/website/pages` | Page builder CRUD |

### Instructor
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/instructor/courses` | Create course (with file upload) |
| PUT | `/api/instructor/courses/:id` | Update course |
| PUT | `/api/instructor/courses/:id/publish` | Toggle publish |
| POST | `/api/instructor/courses/:id/modules` | Add module |
| POST | `/api/instructor/modules/:id/lessons` | Add lesson (video/PDF) |
| GET | `/api/instructor/courses/:id/analytics` | Student analytics |

---

## 13. Feature Roadmap

| Priority | Feature | Status |
|---|---|---|
| 🔴 High | Mobile responsive design (CSS) | Ready |
| 🔴 High | Razorpay payment flow | ✅ Built |
| 🔴 High | Auto-enrollment after payment | ✅ Built |
| 🔴 High | Certificate PDF generation | ✅ Built |
| 🟡 Medium | Admin invite users by email | To Build |
| 🟡 Medium | Zoom live class integration | To Build |
| 🟡 Medium | Assignment upload (student) | To Build |
| 🟡 Medium | Instructor quiz builder UI | To Build |
| 🟢 Low | Mobile app (React Native) | Future |
| 🟢 Low | AI chatbot for student queries | Future |
| 🟢 Low | Affiliate/referral system | Future |

---

## ❓ Common Questions

**Q: How do I add a new coaching institute?**  
A: They sign up at your platform's landing page. Or you can manually create a `Tenant` record in the DB and an `org_admin` user.

**Q: Can institutes use their own domain like `academy.com`?**  
A: Yes. They set a CNAME DNS record pointing to your server. Then update `custom_domain` in the `tenants` table. Your server serves the right site based on the hostname.

**Q: What happens when a student pays?**  
A: Razorpay sends back a payment ID. Your backend verifies the cryptographic signature (prevents fraud), marks the payment `completed`, creates an `Enrollment` record, and triggers an email with an invoice.

**Q: Can I use this without AWS?**  
A: Yes! The `storageService.js` automatically falls back to local disk storage if AWS env vars are not set. Videos/PDFs are saved to `backend/uploads/`.

---

## 🔐 Security Checklist for Production

- [ ] Change all default passwords and secrets in `.env`
- [ ] Enable `NODE_ENV=production`
- [ ] Set up HTTPS / SSL certificate
- [ ] Enable MySQL SSL connection
- [ ] Configure rate limiting (already in `server.js`)
- [ ] Restrict CORS to your production domains
- [ ] Set up database backups (daily)
- [ ] Enable AWS S3 versioning for media files

---

*Built with ❤️ for Coaching Institutes Across India*

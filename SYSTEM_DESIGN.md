# Multi-Tenant SaaS LMS System Design

## 1. Multi-Tenant Architecture Design

The platform uses a **Single Database, Shared Schema** approach for multi-tenancy. Every table that belongs to a tenant has a `tenant_id` column. This ensures data isolation at the logical level while being easy to scale and maintain.

### Tenant Resolution Strategy
- **Subdomain Routing:** The frontend (`frontend_next`) inspects the `host` header.
- **Middleware:** Next.js middleware rewrites `tenant1.localhost:3001` to `/[tenant]/...`.
- **Backend Resolution:** All API calls include `X-Tenant-Domain` in the headers. The backend `TenantResolver` middleware finds the tenant by subdomain or custom domain and attaches it to `req.tenant`.

---

## 2. Database Schema (MySQL)

### Core SaaS Tables
```sql
CREATE TABLE saas_plans (
    id CHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    price_monthly DECIMAL(10, 2) NOT NULL,
    price_yearly DECIMAL(10, 2) NOT NULL,
    max_students INT DEFAULT 100,
    max_courses INT DEFAULT 10,
    features JSON, -- { website_builder: true, custom_domain: false }
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tenants (
    id CHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    subdomain VARCHAR(100) UNIQUE NOT NULL,
    custom_domain VARCHAR(255) UNIQUE,
    plan_id CHAR(36) REFERENCES saas_plans(id),
    status ENUM('trial', 'active', 'suspended', 'cancelled') DEFAULT 'trial',
    trial_ends_at DATETIME,
    subscription_ends_at DATETIME,
    settings JSON, -- Tenant specific overrides
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tenant Data Tables (Logical Isolation via `tenant_id`)
```sql
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) REFERENCES tenants(id),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255),
    role ENUM('super_admin', 'org_admin', 'instructor', 'student') NOT NULL,
    avatar_url VARCHAR(500),
    bio TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, email)
);

CREATE TABLE courses (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) REFERENCES tenants(id),
    instructor_id CHAR(36) REFERENCES users(id),
    category_id CHAR(36),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    description TEXT,
    short_description VARCHAR(500),
    thumbnail_url VARCHAR(500),
    price DECIMAL(10, 2) DEFAULT 0,
    is_free BOOLEAN DEFAULT FALSE,
    status ENUM('draft', 'published', 'archived') DEFAULT 'draft',
    has_certificate BOOLEAN DEFAULT FALSE,
    drip_enabled BOOLEAN DEFAULT FALSE,
    total_duration_minutes INT DEFAULT 0,
    average_rating DECIMAL(3, 2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, slug)
);

CREATE TABLE modules (
    id CHAR(36) PRIMARY KEY,
    course_id CHAR(36) REFERENCES courses(id),
    title VARCHAR(255) NOT NULL,
    sort_order INT DEFAULT 0,
    drip_days INT DEFAULT 0
);

CREATE TABLE lessons (
    id CHAR(36) PRIMARY KEY,
    module_id CHAR(36) REFERENCES modules(id),
    title VARCHAR(255) NOT NULL,
    content_type ENUM('video', 'pdf', 'quiz', 'text', 'assignment') NOT NULL,
    content_url VARCHAR(500),
    content_text LONGTEXT,
    is_preview BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0
);

CREATE TABLE enrollments (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) REFERENCES tenants(id),
    course_id CHAR(36) REFERENCES courses(id),
    student_id CHAR(36) REFERENCES users(id),
    progress_percentage DECIMAL(5, 2) DEFAULT 0,
    completed_at DATETIME,
    certificate_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(course_id, student_id)
);

CREATE TABLE payments (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) REFERENCES tenants(id),
    student_id CHAR(36) REFERENCES users(id),
    course_id CHAR(36) REFERENCES courses(id),
    amount DECIMAL(10, 2) NOT NULL,
    gateway ENUM('razorpay', 'stripe', 'manual') NOT NULL,
    gateway_order_id VARCHAR(255),
    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 3. RBAC Matrix (Role-Based Access Control)

| Feature | Super Admin | Org Admin | Instructor | Student |
| :--- | :---: | :---: | :---: | :---: |
| Manage Tenants | ✅ | ❌ | ❌ | ❌ |
| Platform Analytics | ✅ | ❌ | ❌ | ❌ |
| Create Courses | ❌ | ✅ | ✅ | ❌ |
| Publish Courses | ❌ | ✅ | ✅ | ❌ |
| Manage Students | ❌ | ✅ | ❌ | ❌ |
| View Org Revenue | ❌ | ✅ | ❌ | ❌ |
| Enroll in Courses | ❌ | ❌ | ❌ | ✅ |
| Track Progress | ❌ | ❌ | ❌ | ✅ |
| Submit Assignments| ❌ | ❌ | ❌ | ✅ |
| Grade Assignments | ❌ | ✅ | ✅ | ❌ |

---

## 4. Folder Structure

```text
saas_LMS/
├── backend/                 # Node.js + Express + Sequelize
├── frontend_tenant/         # React.js (Admin & Student Dashboards)
└── frontend_next/           # Next.js (SEO-optimized Public Websites)
```

---

## 5. Development Setup

- **Backend**: `localhost:5000`
- **Dashboard**: `localhost:5173`
- **Public Site**: `localhost:3001` (Subdomain e.g. `test.localhost:3001`)

---

## 6. Website Builder JSON Example

```json
[
  {
    "type": "HeroSection",
    "props": {
      "headline": "Transform Your Career",
      "subtext": "Master full-stack development with hands-on projects."
    }
  },
  {
    "type": "FeaturedCourses",
    "props": { "count": 4 }
  }
]
```

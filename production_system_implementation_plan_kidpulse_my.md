# Production System Implementation Plan: KidPulse MY

**System Name:** KidPulse MY (Early Childhood Centre Operations & Parent Engagement SaaS)  
**Target Environment:** Cloud Production (Multi-Tenant SaaS for Malaysian TASKA & TADIKA Centres)  
**Compliance Standards:** Malaysia Personal Data Protection Act (PDPA 2010), JKM Childcare Recordkeeping Guidelines, PCI-DSS (via Payment Gateway)

---

## 1. System Architecture & Production Tech Stack

### 1.1 High-Level Architecture
`KidPulse MY` uses a **multi-tenant, API-first cloud architecture** supporting three client interfaces:
1. **Parent Mobile App (iOS & Android):** Built with **React Native (Expo)** for cross-platform deployment.
2. **Teacher & Centre Admin Web/Tablet Portal:** Built with **Next.js 14 (App Router) + TypeScript + Tailwind CSS**, optimized for front-desk check-in kiosks and desktop administration.
3. **Core Backend & Database:** **Node.js (NestJS)** REST/WebSocket API backed by **PostgreSQL 16** (with Row-Level Security for strict tenant isolation), **Redis** (session caching & overtime timers), and **AWS S3 (ap-southeast-1 Singapore region)** for encrypted document storage.

### 1.2 Production Stack Summary

| Layer | Technology Choice | Production Justification |
| :--- | :--- | :--- |
| **Mobile App** | React Native (Expo SDK 51) + TypeScript | Single codebase for iOS/Android; native camera access for MyKid/Birth Cert scanning & QR check-in. |
| **Web / Admin Portal** | Next.js 14 + Shadcn UI + Tailwind CSS | Fast SSR dashboard for teachers/supervisors to manage billing, attendance, and certificates. |
| **Backend API** | NestJS (Node.js 20 LTS) + Prisma ORM | Modular enterprise architecture with strict DTO validation, RBAC guards, and OpenAPI docs. |
| **Database** | PostgreSQL 16 (Supabase / AWS RDS) | Relational integrity for financial ledgers; Row-Level Security (`tenant_id`) isolates each TASKA's data. |
| **OCR & Document AI** | Google Cloud Vision API / AWS Textract | Automatically extracts child/parent names and MyKid/IC numbers from uploaded Malaysian birth certificates. |
| **Payments (Malaysia)** | Billplz / ToyyibPay / Stripe FPX | Native Malaysian FPX online banking, DuitNow QR, and credit/debit card settlement with instant webhooks. |
| **Notifications** | Firebase Cloud Messaging (FCM) + WhatsApp Cloud API | Real-time push alerts for pickup overtime warnings, incident reports, and fee receipts. |
| **Infrastructure & CI/CD** | Docker + GitHub Actions + AWS ECS / Vercel | Automated testing, zero-downtime blue/green deployments, and automated daily encrypted backups. |

---

## 2. Core Production Database Schema (PostgreSQL)

Every table enforces multi-tenancy via `centre_id` (UUID) and audit timestamps (`created_at`, `updated_at`).

```sql
-- 1. Childcare Centres (Tenants)
CREATE TABLE centres (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    jkm_registration_no VARCHAR(50) UNIQUE NOT NULL,
    address TEXT NOT NULL,
    operating_end_time TIME NOT NULL DEFAULT '18:00:00',
    overtime_grace_minutes INT NOT NULL DEFAULT 15,
    overtime_rate_per_15min NUMERIC(10, 2) NOT NULL DEFAULT 5.00,
    subscription_tier VARCHAR(30) DEFAULT 'PRO',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Users (Parents, Teachers, Supervisors, Owners)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    centre_id UUID REFERENCES centres(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    ic_number_encrypted TEXT NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) CHECK (role IN ('OWNER', 'SUPERVISOR', 'TEACHER', 'PARENT')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Students & Digital Registration Records
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    centre_id UUID REFERENCES centres(id) ON DELETE CASCADE,
    parent_id UUID REFERENCES users(id) ON DELETE RESTRICT,
    full_name VARCHAR(150) NOT NULL,
    mykid_number_encrypted TEXT NOT NULL,
    date_of_birth DATE NOT NULL,
    allergies TEXT,
    birth_cert_s3_key TEXT NOT NULL,
    enrollment_status VARCHAR(20) CHECK (enrollment_status IN ('PENDING', 'VERIFIED', 'ACTIVE', 'GRADUATED')),
    qr_code_token VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Daily Attendance & Automated Overtime Logs
CREATE TABLE attendance_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    centre_id UUID REFERENCES centres(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    attendance_date DATE NOT NULL DEFAULT CURRENT_DATE,
    check_in_at TIMESTAMPTZ NOT NULL,
    check_out_at TIMESTAMPTZ,
    verified_by_staff_id UUID REFERENCES users(id),
    overtime_minutes INT DEFAULT 0,
    overtime_fee_calculated NUMERIC(10, 2) DEFAULT 0.00,
    UNIQUE(student_id, attendance_date)
);

-- 5. Billing & Overtime Invoices
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    centre_id UUID REFERENCES centres(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    invoice_number VARCHAR(40) UNIQUE NOT NULL,
    category VARCHAR(30) CHECK (category IN ('REGISTRATION', 'MONTHLY_FEE', 'UNIFORM', 'OVERTIME')),
    billing_month VARCHAR(20) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    status VARCHAR(20) CHECK (status IN ('UNPAID', 'PENDING', 'PAID', 'WAIVED')) DEFAULT 'UNPAID',
    payment_gateway_ref VARCHAR(100),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Digital Student Achievement Portfolio
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    centre_id UUID REFERENCES centres(id) ON DELETE CASCADE,
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    session_term VARCHAR(20) NOT NULL, -- e.g., '2026-1'
    title VARCHAR(150) NOT NULL,       -- e.g., 'Anugerah Kehadiran Terbaik'
    category VARCHAR(50) NOT NULL,     -- e.g., 'ACADEMIC', 'CHARACTER', 'ATTENDANCE'
    remarks TEXT,
    certificate_pdf_s3_key TEXT,
    verification_hash VARCHAR(64) UNIQUE NOT NULL,
    awarded_by UUID REFERENCES users(id),
    awarded_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 3. Core Functional Module Specifications

### Module A: Smart Digital Registration & OCR Onboarding
1. **Parent Self-Service Flow:** Parent creates an account on mobile/web, selects a package (Full Day / Half Day / Transit), and uploads a photo/PDF of the child's Malaysian Birth Certificate (*Sijil Kelahiran*) and MyKid.
2. **Automated OCR Extraction:** Backend streams the image to OCR service, extracts `Child Full Name`, `MyKid Number`, `DOB`, `Father Name/IC`, and `Mother Name/IC`, and pre-fills the form for parent confirmation.
3. **Admin Verification:** Supervisor reviews the side-by-side document and extracted fields, clicks **Approve**, and the system automatically generates a unique student QR badge and first registration invoice.

### Module B: Automated Overtime Tracking & FPX Billing Engine
1. **QR Check-In / Check-Out:** Parents or teachers scan the student's QR code at drop-off and pick-up via the kiosk tablet or mobile app.
2. **Automated Overtime Calculation (Cron + Event Trigger):**
   * At `18:00` (centre closing time), a scheduled worker checks all students still checked in and sends a **15-minute grace-period warning** push notification to parents.
   * When `check_out_at` occurs after `18:15` (closing + grace period), the engine computes:
     $$\text{Billable Blocks} = \left\lceil \frac{\text{Total Late Minutes} - \text{Grace Minutes}}{15} \right\rceil$$
     $$\text{Overtime Charge} = \text{Billable Blocks} \times \text{Centre Rate}$$
   * An itemized, timestamped overtime record is appended to the parent's monthly `OVERTIME` invoice—eliminating manual paper logs and fee disputes.
3. **One-Tap Settlement:** Parents settle tuition and overtime bills via FPX / DuitNow QR; payment gateway webhooks update invoice status to `PAID` in real time and issue an e-receipt.

### Module C: Digital Student Achievement & Milestone Vault
1. **Structured Milestone Tagging:** Teachers record academic assessments (spelling, counting, motor skills) and award digital certificates (*Anugerah Sahsiah Terbaik*, *Anugerah Murid Contoh*) per academic session.
2. **Tamper-Proof Digital Certificates:** The backend generates a branded PDF certificate stamped with a unique SHA-256 `verification_hash` QR code so parents can download, share, or verify records anytime without physical file loss.

---

## 4. Security, Privacy & PDPA Compliance Plan
Because the system processes minors' personally identifiable information (MyKid numbers, birth certificates, daily photos):
1. **Encryption at Rest & In Transit:** TLS 1.3 enforced on all endpoints; AES-256 encryption on AWS S3 buckets and sensitive database columns (`mykid_number_encrypted`, `ic_number_encrypted`).
2. **Signed Ephemeral URLs:** Birth certificates, activity photos, and PDF awards are never publicly accessible; clients fetch them via 15-minute pre-signed S3 URLs after RBAC authorization.
3. **PDPA Consent & Data Retention:** Explicit digital PDPA consent checkbox during parent onboarding; automated data archival/purging policy 12 months after student graduation.

---

## 5. Phased Production Rollout Plan (8 Weeks)

| Phase | Timeline | Engineering & Deployment Deliverables | Exit Criteria / Go-Live Gate |
| :--- | :--- | :--- | :--- |
| **Phase 1: Foundation & Auth** | Weeks 1–2 | Repo setup, CI/CD pipelines, PostgreSQL schema migrations, JWT + RBAC authentication, multi-tenant middleware. | 100% unit test pass on tenant isolation & RBAC guards. |
| **Phase 2: Registration & OCR** | Weeks 3–4 | Parent registration API, S3 pre-signed upload pipeline, OCR parser integration, Admin verification queue. | < 3s OCR parsing latency; > 95% field extraction accuracy. |
| **Phase 3: Attendance & Overtime Billing** | Weeks 5–6 | QR scanner kiosk mode, automated overtime calculation engine, FPX/DuitNow payment gateway & webhook handler. | Zero calculation discrepancies across 50 simulated late-pickup edge cases. |
| **Phase 4: Achievements & Pilot UAT** | Week 7 | PDF certificate generator, parent mobile app release (TestFlight / Google Play Internal), UAT at *Taska Anak Bestari*. | Sign-off from *Taska Anak Bestari* Supervisor & 10 pilot parents. |
| **Phase 5: Production Launch** | Week 8 | Production cutover on AWS `ap-southeast-1`, UptimeRobot + Sentry error monitoring, automated daily DB backups, onboarding playbook. | 99.9% uptime SLA active; live transactions processed cleanly. |

---

## 6. Post-Launch Operations & Monitoring
* **Observability:** Sentry for frontend/backend exception tracking; Prometheus/Grafana for API latency (`p95 < 250ms`) and payment webhook health.
* **Disaster Recovery:** Automated daily PostgreSQL snapshots retained for 30 days with cross-region replication; Recovery Time Objective (**RTO**) < 2 hours, Recovery Point Objective (**RPO**) < 15 minutes.
* **Support SLA:** Dedicated WhatsApp Business support channel for TASKA supervisors during operating hours (07:00 – 19:00 MYT).
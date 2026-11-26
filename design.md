# KidPulse MY — UI/UX Audit and Production Redesign

Act as a Senior Product Designer, UX Architect, and Senior Frontend Engineer.

I am building KidPulse MY, a multi-tenant childcare management SaaS for Malaysian TASKA and TADIKA centres.

Your task is to analyze my existing codebase and redesign its UI/UX into a modern, polished, production-ready system.

## 1. First: Inspect the Existing System

Before changing any code:

- Inspect the repository structure, framework, dependencies, routing, and existing components.
- Identify which screens and functional modules already exist.
- Review the current UI/UX and identify usability problems.
- Inspect existing API integrations, authentication, roles, and data models.
- Identify what can be reused and what genuinely needs redesigning.

Do not replace working functionality or rewrite the backend unnecessarily.

Do not assume the application is empty.

## 2. Product Design Direction

Create a premium, modern childcare SaaS experience.

Design references: Linear, Stripe, and modern Apple-inspired interfaces, adapted for childcare operations.

Visual direction:
- Clean, spacious, and professional.
- Primary blue: #245B9E.
- Soft blue: #E8F2FF.
- Teal: #16A085.
- Warm amber: #F5B544.
- Neutral backgrounds: #F8FAFC and white.
- Rounded cards, subtle borders, and restrained shadows.
- Clear typography and excellent readability.
- No excessive gradients, neon colours, or childish cartoon illustrations.

Use a consistent design system across all interfaces.

## 3. Three Role-Specific Experiences

### A. Centre Admin / Supervisor Portal

Create:
- Overview dashboard.
- Children management.
- Registration and OCR verification queue.
- Attendance monitoring.
- Billing and payment management.
- Achievement management.
- Reports.
- Staff and classroom management.
- Centre settings.

Dashboard priorities:
- Children currently present.
- Children not checked in.
- Pending registrations.
- Outstanding payments.
- Overtime cases.
- Recent operational activity.

### B. Teacher Portal

Create:
- Classroom dashboard.
- Child roster.
- QR check-in and check-out.
- Manual attendance fallback.
- Attendance history.
- Child allergy and care information.
- Incident reporting.
- Achievement recording.

Optimize for tablet use, speed, and low interaction complexity.

### C. Parent Experience

Create a mobile-first experience with:
- Home dashboard.
- Child attendance status.
- Check-in and check-out history.
- Notifications and centre updates.
- Invoices and payment receipts.
- Overtime warnings and transparent fee calculations.
- Child achievements and certificates.
- Child profile and registration documents.

The parent should immediately understand whether their child is at the centre and whether any action is required.

## 4. Important UX Requirements

Registration:
- OCR extraction preview.
- Parent correction before submission.
- Side-by-side document verification.
- Clear approve, reject, and request-correction actions.

Attendance:
- QR scanning.
- Duplicate-scan protection.
- Clear check-in/out confirmation.
- Visible attendance status.
- Grace-period and overtime information.

Billing:
- Itemized invoices.
- Payment status.
- FPX/DuitNow payment flow.
- Failed and pending payment states.
- Downloadable receipts.

Achievements:
- Visual student portfolio.
- Achievement categories.
- Certificate preview and download.

Privacy:
- Respect existing authentication and role permissions.
- Mask sensitive identification numbers.
- Never expose private documents through public URLs.
- Restrict access to child records according to authorized roles.

## 5. Implementation Rules

- Reuse the existing technology stack wherever possible.
- Use reusable components and consistent design tokens.
- Preserve existing API contracts and business logic.
- Do not invent backend functionality.
- Do not replace real data with hardcoded mock data in production screens.
- If backend functionality is missing, clearly identify it and use an isolated mock-data layer only for development.
- Support desktop, tablet, and mobile.
- Include loading, empty, error, and success states.
- Maintain accessible labels, keyboard navigation, and clear status indicators.

## 6. Workflow

First, produce a concise UI/UX audit of the existing repository.

Then propose:
1. Recommended navigation structure.
2. Design system.
3. Screen-by-screen redesign plan.
4. Reusable component architecture.
5. Implementation order.

After the audit, begin implementation with the design system and application shell.

Work incrementally. Inspect your changes, test the affected workflows, and report which screens are complete and which remain.

Prioritize usability, visual consistency, child privacy, and production readiness over unnecessary visual effects.

Start by inspecting the repository. Do not modify files until you have presented the audit and implementation plan.
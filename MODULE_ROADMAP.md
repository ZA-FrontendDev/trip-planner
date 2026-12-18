# Trip Planner: Module Roadmap and Known Issues

Last reviewed: 2026-12-19.

This is the working implementation roadmap for future development. It records the issues and enhancements discussed during the project review, organized by module. Update task statuses when work is implemented and verified.

This document is planning context, not authorization to implement or deploy every item. Follow the user's current request when choosing work. Never store passwords, deployment keys, session tokens, or other secrets here.

## 1. Current project baseline

- Product: customizable travel planning and booking requests for northern Pakistan.
- Public experience: Home, About, Contact, trip configuration, itinerary preview, and saved booking itinerary.
- Admin experience: dashboard, package management, itinerary builder, hotels, vehicles, and bookings.
- Stack: Next.js 16 App Router, React 19, TypeScript, Convex, Tailwind CSS 4, Radix/shadcn components, and Lucide icons.
- Current booking statuses: `pending`, `confirmed`, and `cancelled`.
- Current admin role values: `superadmin` and `editor`. These values exist in the schema; comprehensive backend permissions are still missing.
- Trip matching uses configured packages and application rules. An AI provider is not currently integrated.
- Booking requests exist; payment collection and customer accounts do not yet exist.

`TRIP_PLANNER.md` contains the original project specification. Some versions, folder descriptions, and proposed functionality in that file are outdated. Confirm implementation against source code and this roadmap.

### Existing database tables

| Table | Purpose |
| --- | --- |
| `packages` | Routes, pricing, duration, class, capacity, and default vehicle |
| `itineraryDays` | Day descriptions, places, routes, and overnight locations |
| `hotels` | Properties, room types, prices, capacities, and amenities |
| `itineraryHotels` | Default hotel/room assignments for itinerary days |
| `vehicles` | Transport, capacity, rates, features, and availability flag |
| `bookings` | Traveler details, dates, customizations, total, and status |
| `admins` | Admin identity, password hash, role, and active state |
| `contactMessages` | Submitted customer enquiries |

## 2. Status and priority conventions

- `[x]` Completed work, with the verification scope stated below.
- `[ ]` Outstanding issue or proposed enhancement.
- **P0:** Access control, privacy, or destructive-operation exposure; address before production use.
- **P1:** Core booking correctness and essential customer/staff workflows.
- **P2:** Operational efficiency, conversion, and experience improvements.
- **P3:** Later expansion, after the core service is reliable.

Priority is an implementation recommendation, not a delivery date. Proposed tables, statuses, and roles below are not implemented unless explicitly marked complete.

## 3. Completed work to preserve

- [x] Public website refresh: pine green, warm ivory, and sunset orange; landscape imagery; destination cards; featured package filters; About, Contact, and footer refresh.
- [x] Hero animation, scroll reveals, hover interactions, and reduced-motion support.
- [x] Public mobile navigation with Escape handling and route links.
- [x] Homepage and package links carry destination, departure city, duration, and travel class into the planner.
- [x] Planner visual refresh, step validation on Continue, return-date minimum, and suggested return date based on selected duration.
- [x] Booking itinerary distinguishes requested, confirmed, and cancelled states.
- [x] Admin visual refresh: shared theme, sidebar, metrics, booking status badges, tables, forms, and login page.
- [x] Admin sidebar displays the signed-in session's name and role.
- [x] Admin header uses a real date and working navigation instead of placeholder search/notification controls.
- [x] Dashboard labels the all-status total as booking value rather than collected revenue.
- [x] Removed the demo-reset button from the dashboard UI. **The backend reset mutation remains exposed; see OPS-01.**
- [x] Fixed missing admin CSS in the development browser by importing `travel.css` and `admin.css` directly from `app/layout.tsx`.
- [x] Added an operator-only internal password-reset mutation in `convex/adminRecovery.ts`.
- [x] Updated demo seeding to preserve existing admin credentials and account changes.
- [x] Reset the existing admin account and verified the new credential was accepted and the old default credential rejected. No additional admin account was created. Credentials are intentionally omitted here.

Verification history: production builds and TypeScript checks passed for the UI work. ESLint reported three existing warnings in generated Convex files. The corrected login layout was checked in a browser at desktop and mobile sizes, including overflow, password visibility, and error placement. This is not a comprehensive end-to-end verification of all booking and admin workflows.

## 4. Module M01: Authentication, roles, and account management

**Priority:** P0 for protection; P1 for account-management workflows.

**Current implementation:** Custom admin login, a signed session cookie, protected Next.js admin layout, and two role values.

**Source:** `lib/admin-session.ts`, `app/api/admin/login/route.ts`, `app/admin/(protected)/layout.tsx`, `convex/adminAuth.ts`, `convex/adminRecovery.ts`, and `convex/schema.ts`.

### Issues to resolve

- [ ] **AUTH-01 — P0:** Sensitive Convex queries and mutations do not enforce caller identity and role. Protect booking lists, booking status changes, package/hotel/vehicle writes, itinerary edits, and uploads in the backend.
- [ ] **AUTH-02 — P0:** Booking reads and changes use booking IDs without ownership enforcement. Define authenticated ownership or a properly scoped guest-access mechanism.
- [ ] **AUTH-03 — P0:** Remove the fallback session-signing secret. Require explicit secure configuration and fail safely when it is absent.
- [ ] **AUTH-04 — P0:** Replace plain SHA-256 password storage and hardcoded default-admin provisioning with a suitable authentication solution or password hashing and controlled account provisioning. Provide a migration for existing accounts.
- [ ] **AUTH-05 — P1:** Connect application sessions to backend identity. A valid Next.js cookie currently does not establish authenticated Convex access.
- [ ] **AUTH-06 — P1:** Add session revocation and account-state checks so password resets, disabling an account, and changing roles can invalidate existing access.

### Functionality worth adding

- [ ] Staff invitations, account activation/deactivation, role assignment, password changes, and recovery.
- [ ] Shared permission checks reused by backend functions.
- [ ] Rate limiting for login attempts and recovery requests.
- [ ] Audit records for role changes and sensitive staff actions.

### Proposed roles

| Role | Intended access | Suggested stage |
| --- | --- | --- |
| Super admin | Staff, permissions, settings, and all business records | First release |
| Operations manager | Review bookings, assign resources, and confirm trips | First release |
| Content editor | Packages, itinerary content, and imagery; limited customer access | First release |
| Customer | Own profile, trip drafts, bookings, and documents | First release |
| Finance | Payments, invoices, reconciliation, and refunds | With payments |
| Driver / guide | Assigned trips and the customer details needed for those trips | Later |
| Hotel / transport partner | Own rates, inventory, and assigned work | Later |

**Acceptance:** Unauthorized backend calls fail even when called directly. Customers cannot read or change another customer's booking. Each role has explicit permissions verified by meaningful authorization tests.

## 5. Module M02: Public website and package discovery

**Priority:** P1/P2.

**Current implementation:** Refreshed marketing pages, featured packages, destination links, and planner prefilling. There is no dedicated full catalog or package-detail route.

**Source:** `app/page.tsx`, `app/about/page.tsx`, `app/contact/page.tsx`, `components/site/home-page-client.tsx`, `components/site/navbar.tsx`, `components/site/footer.tsx`, `app/travel.css`, and `lib/travel-images.ts`.

- [ ] **WEB-01 — P1:** Add a complete package catalog with destination, departure city, duration, class, and budget filters. Current filters operate on featured packages only.
- [ ] **WEB-02 — P1:** Add package-detail pages with route, itinerary, photos, inclusions, exclusions, price basis, and applicable booking terms.
- [ ] **WEB-03 — P1:** Verify and replace sample business contact details and unverified marketing claims before launch.
- [ ] **WEB-04 — P2:** Use accurate destination photography, consistent image crops, descriptive alternative text, and optimized loading. Current local landscape assets are editorial imagery.
- [ ] **WEB-05 — P2:** Complete keyboard, contrast, zoom, reduced-motion, and mobile checks across all public pages.
- [ ] **WEB-06 — P2:** Add page-specific metadata and sharing images where missing, plus appropriate sitemap and indexing behavior.
- [ ] **WEB-07 — P2:** Add verified customer reviews and destination information when their supporting data/workflows exist.

**Acceptance:** Search and filter state is preserved, package links reach the intended journey, content is accurate, and public pages remain usable on mobile and with keyboard navigation.

## 6. Module M03: Trip planner, drafts, and itinerary customization

**Priority:** P0 for personal-data exposure; P1/P2 for workflow improvements.

**Current implementation:** Three steps, matching/suggested packages, itinerary preview, hotel/room/vehicle choices, and booking creation after preview.

**Source:** `components/site/design-trip-client.tsx`, `components/site/booking-itinerary-client.tsx`, `app/design-trip/preview/page.tsx`, `convex/bookings.ts`, and `convex/lib/trip.ts`.

- [ ] **PLAN-01 — P0:** Remove names, email, phone, and special requests from preview URLs. Use a protected server-side draft or an appropriate session-based flow instead.
- [ ] **PLAN-02 — P1:** Validate dates, traveler counts, package capacity, class, selected vehicle, hotel/day relationships, and room selections in backend functions, including requests with explicit IDs.
- [ ] **PLAN-03 — P1:** Preserve trip drafts and provide resume/edit behavior without exposing personal data.
- [ ] **PLAN-04 — P1:** Verify preview prices, selections, and saved-booking details stay consistent, including incomplete or generated itinerary days.
- [ ] **PLAN-05 — P2:** Ask for destination, dates, travelers, and budget before collecting contact information near booking.
- [ ] **PLAN-06 — P2:** Add a clearer timeline, expandable day details, hotel/vehicle comparison dialogs, upgrade-price differences, and a mobile booking summary/action.
- [ ] **PLAN-07 — P2:** Improve unavailable-trip suggestions, loading states, retry behavior, and recovery after failed booking creation.

**Acceptance:** Editing and resuming a draft preserves valid selections. Preview-to-booking conversion uses server-validated data and a consistent total. Failed submissions remain recoverable.

## 7. Module M04: Pricing, quotations, and booking snapshots

**Priority:** P1; settle business rules before payment work.

**Current implementation:** Package base price plus hotel/vehicle differences. There is no quotation lifecycle or immutable agreed-price snapshot.

**Source:** `convex/lib/trip.ts` (`calculateBookingTotal`), `convex/bookings.ts`, `components/site/booking-itinerary-client.tsx`, and `convex/schema.ts`.

- [ ] **PRICE-01 — P1:** Decide whether base pricing is per person or per group. The original UI/specification described per-person pricing, while the calculation uses one base price without multiplying by traveler count. The refreshed cards say “Starting from,” but the underlying business rule remains unresolved.
- [ ] **PRICE-02 — P1:** Define adult/child rates, room occupancy and quantity, nights versus trip days, and included transport before revising calculations.
- [ ] **PRICE-03 — P1:** Use one authoritative server calculation and provide an itemized breakdown for rooms, transport, upgrades, discounts, and applicable fees.
- [ ] **PRICE-04 — P1:** Store agreed itinerary, selections, price components, currency, and total as a booking/quote snapshot so later catalog changes do not silently change an accepted trip.
- [ ] **PRICE-05 — P1:** Add versioned quotations with expiry and acceptance. Proposed quote states: `draft`, `sent`, `accepted`, `expired`, and `declined`.
- [ ] **PRICE-06 — P2:** Add controlled discount rules, seasonal rates, and documented rounding rules.

**Possible data additions:** `quotes`, `quoteVersions`, and booking snapshot/price-breakdown fields.

**Acceptance:** Meaningful pricing tests cover group size, children, room occupancy, nights, upgrades, discounts, and rounding. Existing accepted prices survive edits to packages and supplier rates.

## 8. Module M05: Bookings and operations

**Priority:** P1.

**Current implementation:** Pending requests, admin confirmation/cancellation, status/destination filters, and customization/media information.

**Source:** `components/admin/bookings-manager.tsx`, `convex/bookings.ts`, and `convex/schema.ts`.

- [ ] **BOOK-01 — P1:** Add a dedicated booking detail workspace with traveler details, agreed itinerary, price breakdown, assignments, and status history.
- [ ] **BOOK-02 — P1:** Enforce allowed status transitions, resource checks before confirmation, and rules for edits after confirmation.
- [ ] **BOOK-03 — P1:** Preserve bookings when packages or inventory are retired. Package deletion currently removes package/itinerary records without a booking snapshot or an explicit referenced-booking guard.
- [ ] **BOOK-04 — P1:** Add staff assignment, internal notes, customer change requests, and cancellation reasons.
- [ ] **BOOK-05 — P1:** Prevent duplicate booking requests from repeated submissions or retries.
- [ ] **BOOK-06 — P2:** Add customer/date/reference search, pagination, upcoming departures, and permission-controlled exports.

**Proposed booking extension:** Keep quotes and payment states separate from trip state. Consider adding `completed` to the booking lifecycle when completion handling exists; do not silently change existing status values.

**Acceptance:** A confirmed booking has a preserved agreement and valid resource allocations. Every state change records who changed it and when. Retries do not create duplicate bookings.

## 9. Module M06: Packages and itinerary administration

**Priority:** P1/P2.

**Current implementation:** Package CRUD/activation, default vehicles, day editing, route endpoints, places/images, and hotel assignments.

**Source:** `components/admin/package-editor.tsx`, `components/admin/packages-manager.tsx`, `components/admin/itinerary-builder.tsx`, `convex/packages.ts`, and `convex/itinerary.ts`.

- [ ] **PKG-01 — P1:** Validate unique slugs, positive prices/durations, traveler limits, and referenced inventory on the server.
- [ ] **PKG-02 — P1:** Add a publish-readiness check for required days, routes, overnight locations, hotel mappings, and imagery.
- [ ] **PKG-03 — P1:** Separate reusable day templates from customer-specific travel dates.
- [ ] **PKG-04 — P1:** Prefer archiving used packages; define deletion behavior for referenced records.
- [ ] **PKG-05 — P2:** Add duplicate-package/day actions, day reordering, draft/published content, and change history.
- [ ] **PKG-06 — P2:** Improve the builder with day summaries, structured place selection, image previews, and clear save/error feedback.

**Acceptance:** Published packages satisfy required configuration rules. Staff can build and reorder a route without breaking bookings or linked hotel assignments.

## 10. Module M07: Hotels, room inventory, and availability

**Priority:** P1/P2.

**Current implementation:** Hotel details, images, room rates/capacities, amenities, and default itinerary assignments. Room types are entered using `Type|Price|Capacity` text.

**Source:** `components/admin/hotels-manager.tsx`, `convex/hotels.ts`, `convex/lib/trip.ts`, and `convex/schema.ts`.

- [ ] **HOTEL-01 — P1:** Add date-based room inventory/reservations and prevent overlapping allocations from exceeding available rooms.
- [ ] **HOTEL-02 — P1:** Calculate room quantity from occupancy rules and group composition; validate room capacity and location suitability.
- [ ] **HOTEL-03 — P1:** Define temporary holds, expiry, release on cancellation, and confirmation behavior.
- [ ] **HOTEL-04 — P2:** Replace pipe-delimited room input with structured room rows and add/edit/remove controls.
- [ ] **HOTEL-05 — P2:** Add seasonal rates, blackout dates, supplier contacts, and property archive controls.

**Possible data additions:** room inventory, rate periods, and reservations/holds.

**Acceptance:** Two competing requests cannot reserve the same last available room. Cancellation releases inventory. Staff can manage room types without entering a custom text syntax.

## 11. Module M08: Vehicles, guides, and dispatch

**Priority:** P1 for availability; P3 for staff/partner portals.

**Current implementation:** Vehicle details, daily rates, images, capacity, and a boolean `isAvailable` field.

**Source:** `components/admin/vehicles-manager.tsx`, `convex/vehicles.ts`, `convex/lib/trip.ts` (`getVehicleChoices`), and `convex/schema.ts`.

- [ ] **VEH-01 — P1:** Respect `isAvailable` when presenting or accepting vehicle selections. Current choices filter on capacity only.
- [ ] **VEH-02 — P1:** Add date-based reservations, conflict checks, and maintenance/blackout periods.
- [ ] **VEH-03 — P1:** Validate explicit vehicle IDs and changes against capacity, availability, dates, and booking state.
- [ ] **VEH-04 — P2:** Add operational assignment details and dispatch views for upcoming trips.
- [ ] **VEH-05 — P3:** Add driver/guide accounts limited to assigned journeys, required contact details, and trip-progress updates.

**Possible data additions:** vehicle reservations, drivers/guides, assignments, and maintenance periods.

**Acceptance:** Unavailable, undersized, or conflicting vehicles cannot be booked. A staff member sees only journeys assigned to them unless their role permits broader access.

## 12. Module M09: Customer accounts and self-service

**Priority:** P1/P2; depends on M01 and booking ownership.

**Current implementation:** No customer account table, login, or customer dashboard.

- [ ] **CUST-01 — P1:** Add customer identity/profile records and ownership links for drafts and bookings.
- [ ] **CUST-02 — P1:** Add a dashboard with saved trips, booking history, statuses, and booking details.
- [ ] **CUST-03 — P1:** Add change/cancellation requests with clear eligibility and staff review.
- [ ] **CUST-04 — P2:** Add wishlists, downloadable documents, preferences, and notification settings.
- [ ] **CUST-05 — P2:** If guest booking remains, define secure retrieval and a verified process to claim earlier guest bookings.

**Possible data additions:** users/customers, trip drafts, saved packages, and change requests.

**Acceptance:** Account linking does not rely on an unverified email match. A customer can safely resume a draft and view only their own bookings and documents.

## 13. Module M10: Enquiries, notifications, and documents

**Priority:** P1/P2.

**Current implementation:** Contact form writes to `contactMessages`; there is no staff enquiry inbox, notification delivery pipeline, or document-generation flow.

**Source:** `components/site/contact-form.tsx`, `convex/contacts.ts`, and `convex/schema.ts`.

- [ ] **COMMS-01 — P1:** Add an enquiry inbox with assignment, open/resolved status, notes, and permission-controlled replies.
- [ ] **COMMS-02 — P1:** Validate and rate-limit public contact/booking submissions.
- [ ] **COMMS-03 — P2:** Send booking acknowledgements and status-change notices through configured delivery providers.
- [ ] **COMMS-04 — P2:** Generate downloadable itinerary, quotation, booking confirmation, and later invoice documents from preserved booking data.
- [ ] **COMMS-05 — P2:** Add notification consent/preferences, retry handling, duplicate prevention, and delivery records.

**Possible data additions:** enquiry status/assignment fields, notification jobs, delivery records, and document metadata.

**Acceptance:** Retrying a job does not send duplicate messages. Documents reflect the agreed trip. Delivery failures are visible to authorized staff.

## 14. Module M11: Payments, invoices, and finance

**Priority:** P2; depends on M01, M04, M05, and reliable reservations.

**Current implementation:** No payment integration. Dashboard booking value sums all booking statuses and does not represent cash received.

- [ ] **PAY-01 — P2:** Choose a provider based on the actual business account, supported market, settlement needs, and provider requirements at implementation time.
- [ ] **PAY-02 — P2:** Add deposits/balances, payment records, invoices, receipts, and finance permissions.
- [ ] **PAY-03 — P2:** Verify provider callbacks/webhooks and process retries idempotently; never mark a payment paid solely from a browser redirect.
- [ ] **PAY-04 — P2:** Define cancellation/refund terms and implement auditable refund/reconciliation flows.
- [ ] **PAY-05 — P2:** Report booking value, confirmed value, collected payments, outstanding balances, and refunds separately.

**Possible data additions:** payments, invoices, refunds, webhook-event records, and reconciliation entries.

**Acceptance:** Duplicate callbacks do not duplicate payments/refunds. Staff can trace each collected amount to a verified transaction and the appropriate booking.

## 15. Module M12: Admin experience and reporting

**Priority:** P2 after critical backend fixes.

**Current implementation:** Refreshed admin shell and dashboard, recent bookings, total booking value, active package count, and pending count. Pending count currently reads the full booking list in the client.

**Source:** `app/admin.css`, `components/admin/admin-dashboard-client.tsx`, `components/admin/admin-shell-header.tsx`, `components/admin/admin-sidebar.tsx`, and `convex/admin.ts`.

- [ ] **ADMIN-01 — P2:** Continue usability checks across package, hotel, vehicle, itinerary, and booking screens; the login has received specific browser validation.
- [ ] **ADMIN-02 — P2:** Add useful exception views for pending requests, upcoming departures, missing assignments, and incomplete packages.
- [ ] **ADMIN-03 — P2:** Replace full-list client counting with a protected summary query; add pagination/index-based filtering as data grows.
- [ ] **ADMIN-04 — P2:** Add functional search and notifications only when their backing workflows exist.
- [ ] **ADMIN-05 — P2:** Provide consistent save states, validation, empty states, error recovery, and deliberate confirmation for destructive actions.
- [ ] **ADMIN-06 — P2:** Scope navigation and available actions by permissions, while retaining server enforcement.

**Acceptance:** Metrics have clear definitions and no sample counts. Common staff tasks work on mobile. Errors are actionable and destructive operations are deliberate.

## 16. Module M13: Files, demo tooling, performance, and maintenance

**Priority:** P0 for exposed maintenance/upload operations; P2 for efficiency.

**Source:** `convex/files.ts`, `convex/seed.ts`, `components/shared/bootstrap-data.tsx`, `convex/site.ts`, `convex/schema.ts`, and `TRIP_PLANNER.md`.

- [ ] **OPS-01 — P0:** Restrict `seedDemoData` and especially `resetData` to internal/operator-only use. The reset mutation remains public and can delete all application tables. Removing its dashboard button did not secure it.
- [ ] **OPS-02 — P0:** Protect upload URL generation, validate allowed file types/sizes, establish ownership, and limit access to non-public booking documents.
- [ ] **OPS-03 — P1:** Separate demo initialization from normal public page visits and define explicit development/production data setup.
- [ ] **OPS-04 — P1:** Plan data migrations for authentication, ownership, snapshots, and reservations; retain important existing records.
- [ ] **OPS-05 — P2:** Replace repeated full-table collection/filtering with appropriate indexes, pagination, and focused queries.
- [ ] **OPS-06 — P2:** Add image/file lifecycle cleanup, failure logging, deployment checks, and recovery procedures appropriate to the business.
- [ ] **OPS-07 — P2:** Update original documentation and add an environment-variable example containing names/placeholders only.
- [ ] **OPS-08 — P2:** Establish meaningful tests around authorization, pricing, reservations, status transitions, duplicate prevention, and booking preservation.

**Acceptance:** Public clients cannot seed/reset data or upload unrestricted files. Database changes have a migration path. Important booking records remain recoverable and traceable.

## 17. Module M14: Later product expansion

**Priority:** P3; do not treat these as current capabilities.

- [ ] **EXP-01:** AI-assisted recommendations grounded in real package data, available inventory, and authoritative server prices.
- [ ] **EXP-02:** English/Urdu language support with suitable typography and right-to-left layouts where needed.
- [ ] **EXP-03:** Supplier portals with ownership-scoped inventory, rates, and assignments.
- [ ] **EXP-04:** Multi-agency support if the product will serve independent travel agencies. Decide this early if it is a near-term goal: agency ownership affects every business record and permission check.
- [ ] **EXP-05:** Mobile application after the core booking workflows and shared APIs are stable.
- [ ] **EXP-06:** Maps, travel information, and verified reviews with suitable external data sources and maintenance workflows.

**Acceptance:** New recommendation or partner features cannot bypass pricing, ownership, inventory, or confirmation rules.

## 18. Decisions needed before dependent implementation

| Decision | Why it matters | Related modules |
| --- | --- | --- |
| One agency or multiple independent agencies? | Determines ownership, tenancy, and staff boundaries | M01, M05, M14 |
| Per-person or per-group price? | Determines quote totals and what the UI promises | M03, M04, M11 |
| Child rates and room/vehicle inclusion rules? | Determines capacity, quantities, and price components | M04, M07, M08 |
| Guest bookings, accounts, or both? | Determines draft storage, ownership, and secure retrieval | M01, M03, M09 |
| Who approves quotes, confirms trips, and issues refunds? | Determines permissions and state transitions | M01, M05, M11 |
| When are resources held, confirmed, and released? | Determines availability and conflict prevention | M05, M07, M08 |
| What are the real contact details and booking terms? | Determines trustworthy public content and documents | M02, M10, M11 |

Ask only for decisions that block the requested implementation. Continue independent work when possible; do not assume an unresolved business rule has already been approved.

## 19. Suggested delivery sequence

1. **Foundation:** Backend authentication/permissions, booking ownership, protected uploads and maintenance tools; decide agency model and pricing basis.
2. **Booking correctness:** Authoritative pricing, validation, snapshots, safe deletion/archive behavior, inventory reservations, and valid status transitions.
3. **Customer journey:** Full package discovery, secure resumable drafts, customer accounts, booking tracking, and a more useful itinerary experience.
4. **Operations:** Booking detail workspace, assignments, enquiry inbox, documents, and reliable notifications.
5. **Finance:** Payments, invoices, deposits/refunds, and accurate financial reporting.
6. **Expansion:** Partner/driver portals, localization, grounded AI recommendations, and mobile app if needed.

## 20. Handoff checklist for future work

- Read the requested module and its dependencies; distinguish completed UI work from unresolved backend issues.
- Inspect current source and repository instructions before editing. Preserve unrelated user changes.
- Confirm whether a task concerns local code, the connected Convex deployment, or both. A successful local build does not prove that remote functions were deployed.
- Do not request or print secrets in ordinary source files or documentation; use the available private credential flow when access is missing.
- Record business-rule choices next to the relevant task when the user settles them.
- Run checks appropriate to the actual change. Use browser validation for requested visual/browser work and meaningful backend tests for business rules.
- Check off work only when implemented and verified, stating any verification limits or deployment work that remains.
- Keep this roadmap current as modules are completed; do not repeat resolved issues as outstanding findings.

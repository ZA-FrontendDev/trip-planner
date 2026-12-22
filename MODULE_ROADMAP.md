# Fixes and Features to Implement

**Start with Module 1, then continue in order.** Each checkbox is a specific task we can implement. Checked tasks are implemented locally; unchecked tasks are planned.

## Module 1 — Login and the Three Roles

Implemented locally. Deployment is pending: see [Module 1 deployment instructions](MODULE1_DEPLOYMENT.md).

- **Super Admin (you):** Manage the whole system, accounts, packages, bookings, assignments, and payments.
- **Driver:** View assigned trips and update their trip progress and availability.
- **Hotel:** Manage their own hotel information, rooms, rates, availability, and assigned stays.

Travelers use the public website as guests; no customer account role is planned.

- [x] Fix: Protect admin data and actions in the backend, not just the admin pages.
- [x] Fix: Prevent public users from resetting demo data or uploading unrestricted files.
- [x] Fix: Improve password storage and sessions; stop accepting old sessions after password changes or account deactivation.
- [x] Add: Let the Super Admin create, edit, and deactivate Driver and Hotel accounts.
- [x] Fix: Replace the existing Editor role with Driver and Hotel permissions while preserving your Super Admin account.
- [x] Fix: Drivers can access only their assigned trips; Hotels can access only their own property and assigned stays.
- [x] Add: Change-password and forgot-password flows.

## Module 2 — Correct Trip Pricing

- [ ] Fix: Decide whether package prices are per person or per group, then make all totals follow that rule.
- [ ] Fix: Calculate adult/child charges, room quantities, nights, and vehicle costs correctly.
- [ ] Add: Show a price breakdown and the extra cost of each hotel, room, or vehicle upgrade.
- [ ] Fix: Keep the agreed price and itinerary unchanged when the Super Admin later edits the original package.

## Module 3 — Hotel and Vehicle Availability

- [ ] Fix: Hide unavailable vehicles and reject vehicles that cannot fit the group.
- [ ] Add: Date-based hotel room and vehicle availability calendars.
- [ ] Fix: Prevent the same room or vehicle from being reserved beyond its availability.
- [ ] Add: Release reservations when a booking is cancelled; support maintenance and blocked dates.
- [ ] Improve: Replace hotel room text entry with separate room-name, price, and capacity fields.

## Module 4 — Booking Management

- [ ] Add: A booking detail page with traveler information, itinerary, price breakdown, and assigned resources.
- [ ] Add: Let the Super Admin assign drivers and hotels to bookings, record notes, and view cancellation reasons and status history.
- [ ] Fix: Check availability before confirming; prevent duplicate bookings from repeated clicks.
- [ ] Add: Search bookings by customer, date, destination, status, and booking reference.
- [ ] Fix: Preserve existing bookings when their original packages or hotels are archived.

## Module 5 — Packages and Itinerary Builder

- [ ] Fix: Require valid prices, unique package links, complete itinerary days, and hotel assignments before publishing.
- [ ] Add: Draft, publish, and archive controls for packages.
- [ ] Add: Duplicate packages, copy days, and reorder itinerary days.
- [ ] Improve: Make route stops, overnight stays, places, and images easier to edit.

## Module 6 — Driver and Hotel Dashboards

- [ ] Add: A Driver dashboard showing assigned trips, travel dates, route, pickup details, and necessary traveler contact information.
- [ ] Add: Let drivers update availability and mark assigned trips as started or completed.
- [ ] Add: A Hotel dashboard for its own rooms, rates, availability, assigned stays, and check-in/check-out dates.
- [ ] Add: Let hotels confirm assigned stays and update check-in/check-out status.
- [ ] Fix: Hide unrelated bookings, other hotels, payments, and Super Admin controls from Driver and Hotel accounts.

## Module 7 — Trip Planner Improvements

- [ ] Fix: Stop putting customer names, phone numbers, and email addresses in preview links.
- [ ] Add: Save a trip draft and continue planning later.
- [ ] Improve: Ask for destination, dates, travelers, and budget before contact details.
- [ ] Improve: Add a clearer itinerary timeline and hotel/vehicle comparison options.
- [ ] Fix: Keep preview selections and prices consistent with the final saved booking; show useful retry messages when a request fails.

## Module 8 — Public Package Browsing

- [ ] Add: A full packages page with destination, budget, duration, departure-city, and travel-class filters.
- [ ] Add: Package detail pages showing itinerary, inclusions, exclusions, photos, pricing, and booking terms.
- [ ] Fix: Replace sample contact details and unsupported claims with real business information.
- [ ] Improve: Use accurate destination photos and check mobile layouts, keyboard access, and page-sharing information.

## Module 9 — Enquiries, Notifications, and Documents

- [ ] Add: A Super Admin inbox for contact messages with open/resolved status.
- [ ] Add: Booking acknowledgements and confirmation/cancellation notifications.
- [ ] Add: Assignment notifications for drivers and hotels.
- [ ] Add: Downloadable itinerary, quotation, and booking-confirmation documents.
- [ ] Fix: Prevent spam submissions and duplicate notification messages.

## Module 10 — Payments and Finance

- [ ] Add: Quotations that customers can accept before payment.
- [ ] Add: Online payments, deposits, and remaining-balance tracking using the chosen payment provider.
- [ ] Add: Invoices, receipts, and refunds managed by the Super Admin.
- [ ] Fix: Verify payments on the server and prevent duplicate payment records.
- [ ] Add: Separate reports for booking value, collected payments, outstanding balances, and refunds.

## Module 11 — Admin Dashboard Improvements

- [ ] Add: Upcoming departures, missing hotel/vehicle assignments, and incomplete-package alerts.
- [ ] Improve: Add working search, pagination, and consistent save/error feedback across admin screens.
- [ ] Fix: Load dashboard totals efficiently instead of downloading all bookings to count them.

## Module 12 — Optional Features for Later

- [ ] Add: English/Urdu support and verified customer reviews.
- [ ] Add: AI trip recommendations based on actual packages, availability, and prices.

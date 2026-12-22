/// <reference types="vite/client" />
import { describe, expect, test } from "vitest";
import { convexTest } from "convex-test";
import { createHash } from "node:crypto";
import schema from "../convex/schema";
import { api, internal } from "../convex/_generated/api";
import { passwordHash, verifyPassword } from "../convex/lib/passwords";
import { digest } from "../convex/lib/access";
import { seedDemoData, resetData } from "../convex/seed";

const modules = import.meta.glob("../convex/**/*.ts");
const ownerPassword = "owner-password-for-tests";
const nextPassword = "new-password-for-tests";

async function fixture(legacy = false) {
  const t = convexTest(schema, modules);
  const ownerToken = "1".repeat(64),
    driverToken = "2".repeat(64),
    hotelToken = "3".repeat(64);
  const ids = await t.run(async (ctx) => {
    const hotel = await ctx.db.insert("hotels", {
      name: "Assigned hotel",
      location: "Hunza",
      stars: 4,
      pricePerNight: 100,
      images: [],
      amenities: [],
      roomTypes: [],
      isVerified: true,
    });
    const otherHotel = await ctx.db.insert("hotels", {
      name: "Other hotel",
      location: "Skardu",
      stars: 3,
      pricePerNight: 90,
      images: [],
      amenities: [],
      roomTypes: [],
      isVerified: true,
    });
    const owner = await ctx.db.insert("admins", {
      username: "admin",
      name: "Owner",
      email: "owner@example.test",
      role: "superadmin",
      isActive: true,
      passwordHash: legacy
        ? createHash("sha256").update(ownerPassword).digest("hex")
        : passwordHash(ownerPassword),
    });
    const driver = await ctx.db.insert("admins", {
      username: "driver",
      name: "Driver",
      email: "driver@example.test",
      role: "driver",
      isActive: true,
      passwordHash: passwordHash("driver-test-password"),
    });
    const hotelAccount = await ctx.db.insert("admins", {
      username: "hotel",
      name: "Hotel",
      email: "hotel@example.test",
      role: "hotel",
      hotelId: hotel,
      isActive: true,
      passwordHash: passwordHash("hotel-test-password"),
    });
    for (const [adminId, token] of [
      [owner, ownerToken],
      [driver, driverToken],
      [hotelAccount, hotelToken],
    ] as const)
      await ctx.db.insert("adminSessions", {
        adminId,
        tokenHash: await digest(token),
        version: 0,
        expiresAt: Date.now() + 3600000,
      });
    return { owner, driver, hotelAccount, hotel, otherHotel };
  });
  return { t, ...ids, ownerToken, driverToken, hotelToken };
}

describe("credentials and sessions", () => {
  test("migrates an existing owner password without changing it; hashes are not login credentials", async () => {
    const { t, owner } = await fixture(true);
    const login = await t.action(api.authActions.login, {
      username: " ADMIN ",
      password: ownerPassword,
    });
    expect(login?.account.role).toBe("superadmin");
    const stored = await t.run((ctx) => ctx.db.get(owner));
    expect(stored?.passwordHash).toMatch(/^scrypt\$/);
    expect(verifyPassword(ownerPassword, stored!.passwordHash!)).toBe(true);
    expect(
      await t.action(api.authActions.login, {
        username: "admin",
        password: stored!.passwordHash!,
      }),
    ).toBeNull();
    expect(await t.run((ctx) => ctx.db.query("admins").collect())).toHaveLength(
      3,
    );
  });
  test("logout revokes the current session", async () => {
    const { t, ownerToken } = await fixture();
    await t.mutation(api.adminAuth.logout, { sessionToken: ownerToken });
    await expect(
      t.query(api.adminAuth.me, { sessionToken: ownerToken }),
    ).rejects.toThrow("UNAUTHENTICATED");
  });
  test("password changes revoke every previous session and reject the old password", async () => {
    const { t, ownerToken } = await fixture();
    const second = await t.action(api.authActions.login, {
      username: "admin",
      password: ownerPassword,
    });
    await expect(
      t.action(api.authActions.changePassword, {
        sessionToken: ownerToken,
        currentPassword: "wrong",
        newPassword: nextPassword,
      }),
    ).rejects.toThrow("Current password");
    await t.action(api.authActions.changePassword, {
      sessionToken: ownerToken,
      currentPassword: ownerPassword,
      newPassword: nextPassword,
    });
    for (const sessionToken of [ownerToken, second!.sessionToken])
      await expect(t.query(api.adminAuth.me, { sessionToken })).rejects.toThrow(
        "UNAUTHENTICATED",
      );
    expect(
      await t.action(api.authActions.login, {
        username: "admin",
        password: ownerPassword,
      }),
    ).toBeNull();
    expect(
      (
        await t.action(api.authActions.login, {
          username: "admin",
          password: nextPassword,
        })
      )?.account.username,
    ).toBe("admin");
  });
  test("expired sessions cannot access the workspace", async () => {
    const { t, ownerToken } = await fixture();
    await t.run(async (ctx) => {
      for (const row of await ctx.db.query("adminSessions").collect())
        await ctx.db.patch(row._id, { expiresAt: 0 });
    });
    await expect(
      t.query(api.admin.getDashboardData, { sessionToken: ownerToken }),
    ).rejects.toThrow("UNAUTHENTICATED");
  });
  test("login throttling is persisted and no default owner is created", async () => {
    const t = convexTest(schema, modules);
    for (let i = 0; i < 10; i++)
      expect(
        await t.action(api.authActions.login, {
          username: "missing",
          password: ownerPassword,
        }),
      ).toBeNull();
    await expect(
      t.action(api.authActions.login, {
        username: "missing",
        password: ownerPassword,
      }),
    ).rejects.toThrow("Too many attempts");
    expect(await t.run((ctx) => ctx.db.query("admins").collect())).toHaveLength(
      0,
    );
  });
});

describe("role boundaries and account management", () => {
  test("anonymous, Driver, and Hotel callers cannot read protected lists or upload", async () => {
    const { t, driverToken, hotelToken } = await fixture();
    for (const sessionToken of ["", driverToken, hotelToken]) {
      await expect(
        t.query(api.accounts.list, { sessionToken }),
      ).rejects.toThrow();
      await expect(
        t.query(api.bookings.listAdmin, { sessionToken }),
      ).rejects.toThrow();
      await expect(
        t.query(api.packages.listAdmin, { sessionToken }),
      ).rejects.toThrow();
      await expect(
        t.query(api.hotels.listAdmin, { sessionToken }),
      ).rejects.toThrow();
      await expect(
        t.mutation(api.files.generateUploadUrl, { sessionToken }),
      ).rejects.toThrow();
    }
  });
  test("only the owner can create accounts; hotel accounts require a real hotel", async () => {
    const { t, ownerToken, driverToken, hotel } = await fixture();
    const fields = {
      username: "new-driver",
      name: "New driver",
      email: "new@example.test",
      password: nextPassword,
      role: "driver" as const,
    };
    await expect(
      t.action(api.authActions.createAccount, {
        ...fields,
        sessionToken: driverToken,
      }),
    ).rejects.toThrow("FORBIDDEN");
    await t.action(api.authActions.createAccount, {
      ...fields,
      sessionToken: ownerToken,
    });
    await expect(
      t.action(api.authActions.createAccount, {
        ...fields,
        sessionToken: ownerToken,
      }),
    ).rejects.toThrow("already in use");
    await expect(
      t.action(api.authActions.createAccount, {
        ...fields,
        username: "new-hotel",
        role: "hotel",
        sessionToken: ownerToken,
      }),
    ).rejects.toThrow("existing hotel");
    await t.action(api.authActions.createAccount, {
      ...fields,
      username: "new-hotel",
      role: "hotel",
      hotelId: hotel,
      sessionToken: ownerToken,
    });
    const records = await t.query(api.accounts.list, {
      sessionToken: ownerToken,
    });
    expect(
      records.some((r) => "passwordHash" in r || "sessionVersion" in r),
    ).toBe(false);
  });
  test("Driver and Hotel accounts cannot change another hotel's data", async () => {
    const { t, hotel, driverToken, hotelToken } = await fixture();
    for (const sessionToken of ["", driverToken, hotelToken])
      await expect(
        t.mutation(api.hotels.save, {
          sessionToken,
          hotelId: hotel,
          name: "Tampered",
          location: "Hunza",
          stars: 5,
          pricePerNight: 1,
          isVerified: true,
          images: [],
          amenities: [],
          roomTypes: [],
        }),
      ).rejects.toThrow();
    expect((await t.run((ctx) => ctx.db.get(hotel)))?.name).toBe(
      "Assigned hotel",
    );
  });
  test("new accounts must use strong passwords", async () => {
    const { t, ownerToken } = await fixture();
    await expect(
      t.action(api.authActions.createAccount, {
        sessionToken: ownerToken,
        username: "weak",
        name: "Weak",
        email: "weak@example.test",
        role: "driver",
        password: "short",
      }),
    ).rejects.toThrow("12 and 128");
  });
  test("changing roles or deactivating an account invalidates its sessions; owner cannot be demoted", async () => {
    const { t, owner, driver, ownerToken, driverToken, hotel } =
      await fixture();
    const fields = {
      name: "Changed",
      email: "changed@example.test",
      role: "hotel" as const,
      hotelId: hotel,
      isActive: true,
    };
    await t.mutation(api.accounts.update, {
      sessionToken: ownerToken,
      adminId: driver,
      ...fields,
    });
    await expect(
      t.query(api.adminAuth.me, { sessionToken: driverToken }),
    ).rejects.toThrow("UNAUTHENTICATED");
    const login = await t.action(api.authActions.login, {
      username: "driver",
      password: "driver-test-password",
    });
    expect(login?.account.role).toBe("hotel");
    await t.mutation(api.accounts.update, {
      sessionToken: ownerToken,
      adminId: driver,
      ...fields,
      isActive: false,
    });
    await expect(
      t.query(api.adminAuth.me, { sessionToken: login!.sessionToken }),
    ).rejects.toThrow("UNAUTHENTICATED");
    expect(
      await t.action(api.authActions.login, {
        username: "driver",
        password: "driver-test-password",
      }),
    ).toBeNull();
    await expect(
      t.mutation(api.accounts.update, {
        sessionToken: ownerToken,
        adminId: owner,
        ...fields,
      }),
    ).rejects.toThrow("owner account");
  });
  test("legacy editors have no access and migration disables them", async () => {
    const { t } = await fixture();
    const id = await t.run((ctx) =>
      ctx.db.insert("admins", {
        username: "old-editor",
        name: "Old",
        email: "old@example.test",
        role: "editor",
        isActive: true,
        passwordHash: passwordHash(nextPassword),
      }),
    );
    expect(
      await t.action(api.authActions.login, {
        username: "old-editor",
        password: nextPassword,
      }),
    ).toBeNull();
    await t.mutation(internal.adminRecovery.migrateLegacyRoles, {});
    expect(await t.run((ctx) => ctx.db.get(id))).toMatchObject({
      role: "driver",
      isActive: false,
    });
  });
});

describe("password recovery", () => {
  test("operator recovery accepts salted hashes, preserves the owner, and revokes existing access", async () => {
    const { t, owner, ownerToken } = await fixture();
    await expect(
      t.mutation(internal.adminRecovery.resetPassword, {
        username: "admin",
        passwordHash: createHash("sha256").update(nextPassword).digest("hex"),
      }),
    ).rejects.toThrow("scrypt");
    await t.mutation(internal.adminRecovery.resetPassword, {
      username: "admin",
      passwordHash: passwordHash(nextPassword),
    });
    await expect(
      t.query(api.adminAuth.me, { sessionToken: ownerToken }),
    ).rejects.toThrow("UNAUTHENTICATED");
    expect((await t.run((ctx) => ctx.db.get(owner)))?.role).toBe("superadmin");
    expect(
      (
        await t.action(api.authActions.login, {
          username: "admin",
          password: nextPassword,
        })
      )?.account._id,
    ).toBe(owner);
  });
  test("requests do not reveal account existence and duplicate requests are merged", async () => {
    const { t } = await fixture();
    expect(
      await t.mutation(api.adminAuth.requestRecovery, { username: "driver" }),
    ).toBeNull();
    expect(
      await t.mutation(api.adminAuth.requestRecovery, { username: "unknown" }),
    ).toBeNull();
    await t.mutation(api.adminAuth.requestRecovery, { username: "driver" });
    expect(
      await t.run((ctx) => ctx.db.query("recoveryRequests").collect()),
    ).toHaveLength(1);
  });
  test("reset tokens are owner-issued, expire, revoke sessions, and can only be used once", async () => {
    const { t, driver, ownerToken, driverToken } = await fixture();
    await expect(
      t.action(api.authActions.issueRecovery, {
        sessionToken: driverToken,
        adminId: driver,
      }),
    ).rejects.toThrow("FORBIDDEN");
    const old = await t.action(api.authActions.issueRecovery, {
      sessionToken: ownerToken,
      adminId: driver,
    });
    const token = await t.action(api.authActions.issueRecovery, {
      sessionToken: ownerToken,
      adminId: driver,
    });
    await expect(
      t.action(api.authActions.finishRecovery, {
        token: old,
        newPassword: nextPassword,
      }),
    ).rejects.toThrow("invalid or expired");
    await t.action(api.authActions.finishRecovery, {
      token,
      newPassword: nextPassword,
    });
    await expect(
      t.query(api.adminAuth.me, { sessionToken: driverToken }),
    ).rejects.toThrow("UNAUTHENTICATED");
    await expect(
      t.action(api.authActions.finishRecovery, {
        token,
        newPassword: nextPassword,
      }),
    ).rejects.toThrow("invalid or expired");
    const expired = await t.action(api.authActions.issueRecovery, {
      sessionToken: ownerToken,
      adminId: driver,
    });
    await t.run(async (ctx) => {
      for (const r of await ctx.db.query("passwordResets").collect())
        await ctx.db.patch(r._id, { expiresAt: 0 });
    });
    await expect(
      t.action(api.authActions.finishRecovery, {
        token: expired,
        newPassword: nextPassword,
      }),
    ).rejects.toThrow("invalid or expired");
  });
});

describe("guest and assignment isolation", () => {
  test("unpublished packages are excluded from public discovery", async () => {
    const { t } = await fixture();
    const id = await t.run((ctx) =>
      ctx.db.insert("packages", {
        title: "Draft",
        slug: "draft",
        destination: "Hunza",
        departureCity: "Islamabad",
        durationDays: 2,
        basePrice: 100,
        maxPersons: 4,
        travelClass: "economy",
        coverImage: "",
        isActive: false,
        createdAt: Date.now(),
      }),
    );
    expect(await t.query(api.packages.listFeatured, {})).toEqual([]);
    expect(await t.query(api.packages.getBySlug, { slug: "draft" })).toBeNull();
    await expect(
      t.query(api.packages.getById, { sessionToken: "", packageId: id }),
    ).rejects.toThrow();
  });
  test("uploads require the owner and reject unsupported or oversized files", async () => {
    const { t, ownerToken } = await fixture();
    const svg = await t.run((ctx) =>
      ctx.storage.store(new Blob(["<svg></svg>"], { type: "image/svg+xml" })),
    );
    expect(
      await t.mutation(api.files.finalizeUpload, {
        sessionToken: ownerToken,
        storageId: svg,
      }),
    ).toBeNull();
    expect(await t.run((ctx) => ctx.storage.get(svg))).toBeNull();
    const oversized = await t.run((ctx) =>
      ctx.storage.store(
        new Blob([new Uint8Array(10 * 1024 * 1024 + 1)], { type: "image/png" }),
      ),
    );
    expect(
      await t.mutation(api.files.finalizeUpload, {
        sessionToken: ownerToken,
        storageId: oversized,
      }),
    ).toBeNull();
    const image = await t.run((ctx) =>
      ctx.storage.store(new Blob(["test-image"], { type: "image/png" })),
    );
    expect(
      await t.mutation(api.files.finalizeUpload, {
        sessionToken: ownerToken,
        storageId: image,
      }),
    ).toBeTruthy();
  });
  test("guest IDs alone do not grant access; owners can recover legacy bookings", async () => {
    const { t, ownerToken, driverToken } = await fixture();
    await t.mutation(internal.seed.seedDemoData, {});
    const pkg = (await t.query(api.packages.listFeatured, {}))[0];
    const token = "9".repeat(64);
    const id = await t.mutation(api.bookings.create, {
      guestToken: token,
      packageId: pkg._id,
      customerName: "Guest",
      customerEmail: "guest@example.test",
      customerPhone: "123",
      departureCity: pkg.departureCity,
      destination: pkg.destination,
      startDate: "2027-06-01",
      endDate: "2027-06-07",
      adults: 2,
      children: 0,
      roomType: "Standard",
      travelClass: pkg.travelClass,
      vehicleType: "",
      specialRequests: "",
    });
    await expect(
      t.query(api.bookings.getItinerary, { bookingId: id }),
    ).rejects.toThrow("Booking access");
    await expect(
      t.query(api.bookings.getItinerary, {
        bookingId: id,
        guestToken: "8".repeat(64),
      }),
    ).rejects.toThrow();
    await expect(
      t.query(api.bookings.getItinerary, {
        bookingId: id,
        sessionToken: driverToken,
      }),
    ).rejects.toThrow("FORBIDDEN");
    const visible = await t.query(api.bookings.getItinerary, {
      bookingId: id,
      guestToken: token,
    });
    expect(visible?.customerName).toBe("Guest");
    expect(visible).not.toHaveProperty("guestAccessHash");
    const next = await t.action(api.authActions.issueBookingAccess, {
      sessionToken: ownerToken,
      bookingId: id,
    });
    await expect(
      t.query(api.bookings.getItinerary, { bookingId: id, guestToken: token }),
    ).rejects.toThrow();
    expect(
      (
        await t.query(api.bookings.getItinerary, {
          bookingId: id,
          guestToken: next,
        })
      )?.customerName,
    ).toBe("Guest");
    await t.mutation(api.bookings.updateStatus, {
      bookingId: id,
      status: "confirmed",
      sessionToken: ownerToken,
    });
    await expect(
      t.mutation(api.bookings.changeVehicle, {
        bookingId: id,
        vehicleId: visible!.vehicle!._id,
        guestToken: next,
      }),
    ).rejects.toThrow("Contact support");
  });
  test("Drivers see assigned trips only; Hotels see their stays without other properties or financial data", async () => {
    const { t, driver, driverToken, hotelToken, hotel, otherHotel } =
      await fixture();
    const ids = await t.run(async (ctx) => {
      const packageId = await ctx.db.insert("packages", {
        title: "Private route",
        slug: "private",
        destination: "Hunza",
        departureCity: "Islamabad",
        durationDays: 2,
        basePrice: 100,
        maxPersons: 4,
        travelClass: "economy",
        coverImage: "",
        isActive: true,
        createdAt: Date.now(),
      });
      const one = await ctx.db.insert("itineraryDays", {
        packageId,
        dayNumber: 1,
        date: "",
        title: "One",
        description: "",
        overnightLocation: "Hunza",
        placesCovered: [],
      });
      const two = await ctx.db.insert("itineraryDays", {
        packageId,
        dayNumber: 2,
        date: "",
        title: "Two",
        description: "",
        overnightLocation: "Skardu",
        placesCovered: [],
      });
      await ctx.db.insert("itineraryHotels", {
        itineraryDayId: one,
        hotelId: hotel,
        roomType: "Standard",
        quantity: 1,
      });
      await ctx.db.insert("itineraryHotels", {
        itineraryDayId: two,
        hotelId: otherHotel,
        roomType: "Private room",
        quantity: 1,
      });
      const fields = {
        packageId,
        customerName: "Assigned guest",
        customerEmail: "private@example.test",
        customerPhone: "123",
        departureCity: "Islamabad",
        startDate: "2027-06-01",
        endDate: "2027-06-02",
        adults: 2,
        children: 0,
        roomType: "Standard",
        travelClass: "economy",
        specialRequests: "Private request",
        totalPrice: 100,
        status: "pending" as const,
        createdAt: Date.now(),
        hotelOverrides: [],
      };
      const assigned = await ctx.db.insert("bookings", {
        ...fields,
        driverId: driver,
      });
      await ctx.db.insert("bookings", {
        ...fields,
        customerName: "Unassigned guest",
        hotelOverrides: [
          { dayId: one, hotelId: otherHotel, roomType: "Private room" },
        ],
      });
      return { assigned };
    });
    const driverView = await t.query(api.partnerAccess.assignedRecords, {
      sessionToken: driverToken,
    });
    expect(driverView.trips.map((b) => b.id)).toEqual([ids.assigned]);
    expect(driverView.trips[0]).not.toHaveProperty("totalPrice");
    const hotelView = await t.query(api.partnerAccess.assignedRecords, {
      sessionToken: hotelToken,
    });
    expect(hotelView.hotel?._id).toBe(hotel);
    expect(hotelView.stays).toHaveLength(1);
    expect(hotelView.stays[0].days).toEqual([{ day: 1, roomType: "Standard" }]);
    expect(hotelView.stays[0]).not.toHaveProperty("totalPrice");
    expect(hotelView.stays[0]).not.toHaveProperty("customerEmail");
  });
  test("seeding and destructive reset are internal-only; seeding preserves the owner", async () => {
    expect(seedDemoData.isInternal).toBe(true);
    expect(resetData.isInternal).toBe(true);
    const { t, owner } = await fixture();
    const before = await t.run((ctx) => ctx.db.get(owner));
    await t.mutation(internal.seed.seedDemoData, {});
    expect(await t.run((ctx) => ctx.db.get(owner))).toEqual(before);
  });
});

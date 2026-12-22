/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import { anyApi } from "convex/server";
import type * as accounts from "../accounts.js";
import type * as admin from "../admin.js";
import type * as adminAuth from "../adminAuth.js";
import type * as adminRecovery from "../adminRecovery.js";
import type * as authActions from "../authActions.js";
import type * as bookings from "../bookings.js";
import type * as contacts from "../contacts.js";
import type * as files from "../files.js";
import type * as hotels from "../hotels.js";
import type * as itinerary from "../itinerary.js";
import type * as lib_access from "../lib/access.js";
import type * as lib_passwords from "../lib/passwords.js";
import type * as lib_place_images from "../lib/place_images.js";
import type * as lib_trip from "../lib/trip.js";
import type * as packages from "../packages.js";
import type * as partnerAccess from "../partnerAccess.js";
import type * as seed from "../seed.js";
import type * as site from "../site.js";
import type * as vehicles from "../vehicles.js";

const fullApi: ApiFromModules<{
  accounts: typeof accounts;
  admin: typeof admin;
  adminAuth: typeof adminAuth;
  adminRecovery: typeof adminRecovery;
  authActions: typeof authActions;
  bookings: typeof bookings;
  contacts: typeof contacts;
  files: typeof files;
  hotels: typeof hotels;
  itinerary: typeof itinerary;
  "lib/access": typeof lib_access;
  "lib/passwords": typeof lib_passwords;
  "lib/place_images": typeof lib_place_images;
  "lib/trip": typeof lib_trip;
  packages: typeof packages;
  partnerAccess: typeof partnerAccess;
  seed: typeof seed;
  site: typeof site;
  vehicles: typeof vehicles;
}> = anyApi as any;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
> = anyApi as any;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
> = anyApi as any;

// Presentation layer mock data ONLY.
// Pure data + tiny pure helpers: no Supabase, no Next.js imports.
// Later this file gets replaced by real application-layer queries.

export type MockBookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

export type MockUserRole = "renter" | "owner";

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: MockUserRole;
  initials: string;
}

export type GearCategory = "Cameras" | "Audio" | "Drones" | "Lighting" | "Camping";

export const gearCategories: GearCategory[] = [
  "Cameras",
  "Audio",
  "Drones",
  "Lighting",
  "Camping",
];

export interface MockItem {
  id: string;
  title: string;
  category: GearCategory;
  location: string;
  dailyRateCents: number;
  description: string;
  condition: string;
  specs: string[];
  emoji: string;
  imageClass: string;
  ownerId: string;
  rating: number;
  reviewCount: number;
}

export interface MockBooking {
  id: string;
  itemId: string;
  renterId: string;
  renterName: string;
  startDate: string;
  endDate: string;
  totalPriceCents: number;
  status: MockBookingStatus;
}

export interface MockDateRange {
  startDate: string;
  endDate: string;
}

export const MOCK_RENTER_ID = "user-demo-renter";
export const MOCK_OWNER_ID = "user-demo-owner";

export const mockUsers: MockUser[] = [
  {
    id: MOCK_RENTER_ID,
    name: "Alex Rivera",
    email: "alex@rentflow.dev",
    role: "renter",
    initials: "AR",
  },
  {
    id: MOCK_OWNER_ID,
    name: "Jordan Blake",
    email: "jordan@rentflow.dev",
    role: "owner",
    initials: "JB",
  },
];

// Fixed calendar dates keep the mock data deterministic, which lets every page
// prerender statically under `cacheComponents`. Swap for real DB queries later.
function booking(
  id: string,
  itemId: string,
  renterId: string,
  renterName: string,
  startDate: string,
  endDate: string,
  dailyRateCents: number,
  status: MockBookingStatus,
): MockBooking {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  const days = Math.round((end - start) / (24 * 60 * 60 * 1000)) + 1;
  return {
    id,
    itemId,
    renterId,
    renterName,
    startDate,
    endDate,
    totalPriceCents: dailyRateCents * days,
    status,
  };
}

// Items. `item-sony-a7` at 2500 cents/day matches the existing demo + tests.
export const mockItems: MockItem[] = [
  {
    id: "item-sony-a7",
    title: "Sony A7 III Mirrorless Camera",
    category: "Cameras",
    location: "Brooklyn, NY",
    dailyRateCents: 2500,
    description:
      "Full-frame workhorse for photo and video. Comes ready to shoot with two batteries, a charger, and a 64GB SD card. Perfect for weekend trips and client shoots.",
    condition: "Like new",
    specs: [
      "24.2MP full-frame sensor",
      "4K 30p video recording",
      "2x batteries + dual charger",
      "64GB SD card included",
      "Sony FE 28-70mm kit lens",
    ],
    emoji: "📷",
    imageClass: "from-slate-700 via-slate-800 to-slate-900",
    ownerId: MOCK_OWNER_ID,
    rating: 4.9,
    reviewCount: 32,
  },
  {
    id: "item-canon-r6",
    title: "Canon EOS R6 + 24-105mm Lens",
    category: "Cameras",
    location: "Austin, TX",
    dailyRateCents: 3200,
    description:
      "Canon's hybrid mirrorless body with image stabilization that saves handheld video. Includes the versatile 24-105mm f/4 lens and a rugged hard case.",
    condition: "Excellent",
    specs: [
      "20MP full-frame sensor",
      "8-stop in-body stabilization",
      "4K 60p video recording",
      "24-105mm f/4L lens",
      "Hard case + 2 batteries",
    ],
    emoji: "📸",
    imageClass: "from-indigo-600 via-indigo-800 to-slate-900",
    ownerId: MOCK_OWNER_ID,
    rating: 4.8,
    reviewCount: 21,
  },
  {
    id: "item-rode-ntg5",
    title: "Rode NTG5 Shotgun Mic Kit",
    category: "Audio",
    location: "Los Angeles, CA",
    dailyRateCents: 1800,
    description:
      "Broadcast-quality shotgun mic with boom pole, shock mount, windshields, and XLR cables. Everything you need for location sound in one case.",
    condition: "Excellent",
    specs: [
      "Rode NTG5 microphone",
      "3m boom pole",
      "Lyre shock mount",
      "Furry + foam windshields",
      "2x 10ft XLR cables",
    ],
    emoji: "🎙️",
    imageClass: "from-teal-600 via-teal-800 to-slate-900",
    ownerId: MOCK_OWNER_ID,
    rating: 4.7,
    reviewCount: 14,
  },
  {
    id: "item-zoom-h6",
    title: "Zoom H6 Field Recorder",
    category: "Audio",
    location: "Seattle, WA",
    dailyRateCents: 1500,
    description:
      "Six-track portable recorder with interchangeable capsules. Ships with the XY and shotgun capsules, SD card, and a padded pouch.",
    condition: "Good",
    specs: [
      "6-track simultaneous recording",
      "XY + shotgun capsules",
      "32GB SD card included",
      "USB audio interface mode",
    ],
    emoji: "🎚️",
    imageClass: "from-cyan-700 via-slate-800 to-slate-900",
    ownerId: MOCK_OWNER_ID,
    rating: 4.6,
    reviewCount: 9,
  },
  {
    id: "item-dji-mavic-3",
    title: "DJI Mavic 3 Pro Drone",
    category: "Drones",
    location: "Miami, FL",
    dailyRateCents: 4500,
    description:
      "Triple-camera folding drone with 43-minute flight time. Includes three batteries, ND filter set, and a controller with a built-in screen.",
    condition: "Like new",
    specs: [
      "4/3 Hasselblad main camera",
      "43 min max flight time",
      "3x intelligent batteries",
      "ND filter set included",
      "RC controller with screen",
    ],
    emoji: "🚁",
    imageClass: "from-sky-700 via-slate-800 to-slate-900",
    ownerId: MOCK_OWNER_ID,
    rating: 4.9,
    reviewCount: 40,
  },
  {
    id: "item-aputure-300d",
    title: "Aputure 300D II Lighting Kit",
    category: "Lighting",
    location: "Chicago, IL",
    dailyRateCents: 2200,
    description:
      "Daylight 350W COB light with softbox, reflector, and heavy-duty stand. Strong enough to light a full interview setup outdoors.",
    condition: "Excellent",
    specs: [
      "Aputure LS 300D II light",
      "2x light stands",
      "Softbox + reflector dishes",
      "Wireless remote control",
    ],
    emoji: "💡",
    imageClass: "from-amber-500 via-orange-700 to-slate-900",
    ownerId: MOCK_OWNER_ID,
    rating: 4.8,
    reviewCount: 18,
  },
  {
    id: "item-godox-sl60",
    title: "Godox SL60 Studio Lights (2x)",
    category: "Lighting",
    location: "Denver, CO",
    dailyRateCents: 1600,
    description:
      "Pair of quiet 60W bi-color LED panels with barn doors, remotes, and stands. Great for streaming and product shoots.",
    condition: "Good",
    specs: [
      "2x Godox SL60W IIs",
      "Bi-color 5600K/3200K",
      "Barn doors + stands",
      "Remote triggers included",
    ],
    emoji: "🔆",
    imageClass: "from-yellow-500 via-amber-700 to-slate-900",
    ownerId: MOCK_OWNER_ID,
    rating: 4.5,
    reviewCount: 7,
  },
  {
    id: "item-coleman-tent",
    title: "Coleman 4-Person Tent Kit",
    category: "Camping",
    location: "Portland, OR",
    dailyRateCents: 900,
    description:
      "Weatherproof dome tent with sleeping pads, lantern, and a camp stove. Everything a car-camping weekend needs, packed in two duffels.",
    condition: "Good",
    specs: [
      "4-person dome tent",
      "2x sleeping pads",
      "LED lantern + camp stove",
      "Packed in 2 duffel bags",
    ],
    emoji: "⛺",
    imageClass: "from-emerald-600 via-emerald-800 to-slate-900",
    ownerId: MOCK_OWNER_ID,
    rating: 4.7,
    reviewCount: 26,
  },
  {
    id: "item-yeti-cooler",
    title: "Yeti Tundra 45 Cooler",
    category: "Camping",
    location: "Nashville, TN",
    dailyRateCents: 1100,
    description:
      "Rugged rotomolded cooler that keeps ice for days. Comes with a dry goods basket and a bottle opener you'll never lose.",
    condition: "Excellent",
    specs: [
      "37L capacity",
      "Bear-resistant construction",
      "Dry goods basket",
      "Built-in bottle opener",
    ],
    emoji: "🧊",
    imageClass: "from-blue-600 via-blue-800 to-slate-900",
    ownerId: MOCK_OWNER_ID,
    rating: 4.8,
    reviewCount: 11,
  },
];

// Bookings across all four statuses, for both the renter and owner dashboards.
export const mockBookings: MockBooking[] = [
  // Renter (Alex Rivera) bookings - populates every tab of My Bookings.
  booking("bk-1001", "item-sony-a7", MOCK_RENTER_ID, "Alex Rivera", "2025-12-05", "2025-12-08", 2500, "pending"),
  booking("bk-1004", "item-canon-r6", MOCK_RENTER_ID, "Alex Rivera", "2025-12-12", "2025-12-16", 3200, "confirmed"),
  booking("bk-1010", "item-canon-r6", MOCK_RENTER_ID, "Alex Rivera", "2025-11-20", "2025-11-22", 3200, "cancelled"),
  booking("bk-1005", "item-dji-mavic-3", MOCK_RENTER_ID, "Alex Rivera", "2025-11-05", "2025-11-08", 4500, "completed"),
  booking("bk-1011", "item-zoom-h6", MOCK_RENTER_ID, "Alex Rivera", "2025-10-24", "2025-10-26", 1500, "completed"),
  // Other renters requesting / holding the owner's gear.
  booking("bk-1002", "item-sony-a7", "user-maya", "Maya Chen", "2025-12-01", "2025-12-04", 2500, "confirmed"),
  booking("bk-1003", "item-sony-a7", "user-sam", "Sam Okafor", "2025-12-13", "2025-12-15", 2500, "cancelled"),
  booking("bk-1006", "item-rode-ntg5", "user-jonas", "Jonas Reyes", "2025-12-03", "2025-12-05", 1800, "pending"),
  booking("bk-1007", "item-aputure-300d", "user-priya", "Priya Nair", "2025-12-06", "2025-12-08", 2200, "confirmed"),
  booking("bk-1008", "item-coleman-tent", "user-sam", "Sam Okafor", "2025-11-14", "2025-11-17", 900, "completed"),
  booking("bk-1009", "item-yeti-cooler", "user-dana", "Dana Kim", "2025-12-10", "2025-12-11", 1100, "pending"),
];

export function getMockItem(itemId: string): MockItem | undefined {
  return mockItems.find((item) => item.id === itemId);
}

export function getMockUser(userId: string): MockUser | undefined {
  return mockUsers.find((user) => user.id === userId);
}

export function getBookingsForRenter(renterId: string): MockBooking[] {
  return mockBookings.filter((b) => b.renterId === renterId);
}

export function getBookingsForOwner(ownerId: string): MockBooking[] {
  const ownedIds = new Set(
    mockItems.filter((item) => item.ownerId === ownerId).map((item) => item.id),
  );
  return mockBookings.filter((b) => ownedIds.has(b.itemId));
}

// Non-cancelled bookings block dates (mirrors the domain overlap rule).
export function getBusyRangesForItem(itemId: string): MockDateRange[] {
  return mockBookings
    .filter((b) => b.itemId === itemId && b.status !== "cancelled")
    .map((b) => ({ startDate: b.startDate, endDate: b.endDate }));
}

import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import { tmpdir } from "os";
import path from "path";
import { shreejiMaster } from "@/lib/master";

export type CustomerRecord = {
  id: number;
  customerCode: string;
  name: string;
  email: string;
  mobile: string;
  passwordHash: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  masterId: number;
  createdAt: string;
};

export type PublicCustomer = Omit<CustomerRecord, "passwordHash">;

export type BuyOrderRecord = {
  id: number;
  customerId: number | null;
  customerCode: string;
  masterId: number;
  name: string;
  mobile: string;
  vehicleNo?: string;
  vehicleClass: string;
  vehicleType?: string;
  quantity: number;
  bank: "Bajaj";
  unitCost: number;
  amount: number;
  address: string;
  city: string;
  state: string;
  pincode: string;
  status: "requested" | "paid" | "new" | "processing" | "done" | "cancelled";
  paymentStatus: "pending" | "paid" | "verified";
  paymentRef?: string;
  backendOrderId?: string;
  createdAt: string;
  orderCode?: string;
  dob?: string;
  pan?: string;
  barcode?: string;
  holderAdded?: boolean;
  deliveryOption?: "delivery" | "takeaway";
  locationCode?: string;
  latitude?: string;
  longitude?: string;
  carPhotoFile?: string;
};

export type PublicOrder = Omit<BuyOrderRecord, "pan" | "dob" | "carPhotoFile">;

type StoreShape = {
  nextCustomerId: number;
  nextOrderId: number;
  customers: CustomerRecord[];
  orders: BuyOrderRecord[];
};

const DATA_DIR = process.env.VERCEL
  ? path.join(tmpdir(), "shreeji-data")
  : path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "shreeji-store.json");

function emptyStore(): StoreShape {
  return {
    nextCustomerId: 1,
    nextOrderId: 1,
    customers: [],
    orders: [],
  };
}

async function readStore(): Promise<StoreShape> {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    return { ...emptyStore(), ...(JSON.parse(raw) as StoreShape) };
  } catch {
    return emptyStore();
  }
}

async function writeStore(store: StoreShape): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

export function publicCustomer(customer: CustomerRecord): PublicCustomer {
  const rest = { ...customer };
  delete (rest as Partial<CustomerRecord>).passwordHash;
  return rest;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const next = scryptSync(password, salt, 64);
  const current = Buffer.from(hash, "hex");
  return current.length === next.length && timingSafeEqual(current, next);
}

export async function createCustomer(input: {
  name: string;
  email: string;
  mobile: string;
  password: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}): Promise<PublicCustomer> {
  const store = await readStore();
  const email = input.email.trim().toLowerCase();
  const mobile = input.mobile.replace(/\D/g, "");
  if (store.customers.some((row) => row.email === email || row.mobile === mobile)) {
    throw new Error("An account with this email or mobile number already exists.");
  }

  const id = store.nextCustomerId;
  const customer: CustomerRecord = {
    id,
    customerCode: `SF${String(id).padStart(6, "0")}`,
    name: input.name.trim(),
    email,
    mobile,
    passwordHash: hashPassword(input.password),
    address: input.address.trim(),
    city: input.city.trim(),
    state: input.state.trim(),
    pincode: input.pincode.trim(),
    masterId: shreejiMaster.id,
    createdAt: new Date().toISOString(),
  };
  store.customers.push(customer);
  store.nextCustomerId += 1;
  await writeStore(store);
  return publicCustomer(customer);
}

export async function findCustomerByLogin(
  identifier: string,
): Promise<CustomerRecord | null> {
  const store = await readStore();
  const value = identifier.trim().toLowerCase();
  const digits = identifier.replace(/\D/g, "");
  return (
    store.customers.find(
      (row) => row.email === value || (digits.length === 10 && row.mobile === digits),
    ) || null
  );
}

export async function findCustomerById(id: number): Promise<PublicCustomer | null> {
  const store = await readStore();
  const customer = store.customers.find((row) => row.id === id);
  return customer ? publicCustomer(customer) : null;
}

export async function createBuyOrder(input: {
  customerId: number | null;
  customerCode: string;
  name: string;
  mobile: string;
  vehicleClass: string;
  quantity: number;
  unitCost: number;
  amount: number;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentRef: string;
  backendOrderId?: string;
}): Promise<BuyOrderRecord> {
  const store = await readStore();
  const order: BuyOrderRecord = {
    id: store.nextOrderId,
    customerId: input.customerId,
    customerCode: input.customerCode,
    masterId: shreejiMaster.id,
    name: input.name,
    mobile: input.mobile.replace(/\D/g, ""),
    vehicleClass: input.vehicleClass,
    quantity: input.quantity,
    bank: "Bajaj",
    unitCost: input.unitCost,
    amount: input.amount,
    address: input.address.trim(),
    city: input.city.trim(),
    state: input.state.trim(),
    pincode: input.pincode.trim(),
    status: "paid",
    paymentStatus: "paid",
    paymentRef: input.paymentRef,
    backendOrderId: input.backendOrderId,
    createdAt: new Date().toISOString(),
  };
  store.orders.push(order);
  store.nextOrderId += 1;
  await writeStore(store);
  return order;
}

function makeOrderCode(): string {
  return `SF${Date.now().toString(36).toUpperCase()}${randomBytes(2).toString("hex").toUpperCase()}`;
}

export function publicOrder(order: BuyOrderRecord): PublicOrder {
  const rest = { ...order };
  delete rest.pan;
  delete rest.dob;
  delete rest.carPhotoFile;
  return rest;
}

export async function createDirectOrder(input: {
  name: string;
  mobile: string;
  dob: string;
  pan: string;
  vehicleNumber: string;
  vehicleType: "private" | "commercial";
  address: string;
  pincode: string;
  barcode: string;
  holderAdded: boolean;
  deliveryOption: "delivery" | "takeaway";
  locationCode: string;
  latitude: string;
  longitude: string;
  paymentRef: string;
  amount: number;
  carPhoto?: { bytes: Buffer; extension: string } | null;
}): Promise<BuyOrderRecord> {
  const store = await readStore();
  const orderCode = makeOrderCode();
  let carPhotoFile: string | undefined;
  if (input.carPhoto) {
    const photoDir = path.join(DATA_DIR, "order-photos");
    await mkdir(photoDir, { recursive: true });
    carPhotoFile = `${orderCode}.${input.carPhoto.extension}`;
    await writeFile(path.join(photoDir, carPhotoFile), input.carPhoto.bytes);
  }

  const order: BuyOrderRecord = {
    id: store.nextOrderId,
    customerId: null,
    customerCode: orderCode,
    masterId: shreejiMaster.id,
    name: input.name.trim(),
    mobile: input.mobile.replace(/\D/g, ""),
    vehicleNo: input.vehicleNumber.replace(/[\s-]/g, "").toUpperCase(),
    vehicleClass: input.vehicleType === "commercial" ? "commercial" : "private",
    vehicleType: input.vehicleType,
    quantity: 1,
    bank: "Bajaj",
    unitCost: input.amount - (input.holderAdded ? 80 : 0),
    amount: input.amount,
    address: input.address.trim(),
    city: "",
    state: "",
    pincode: input.pincode.trim(),
    status: "new",
    paymentStatus: input.paymentRef ? "paid" : "pending",
    paymentRef: input.paymentRef || undefined,
    createdAt: new Date().toISOString(),
    orderCode,
    dob: input.dob,
    pan: input.pan.toUpperCase(),
    barcode: input.barcode.trim(),
    holderAdded: input.holderAdded,
    deliveryOption: input.deliveryOption,
    locationCode: input.locationCode,
    latitude: input.latitude,
    longitude: input.longitude,
    carPhotoFile,
  };
  store.orders.push(order);
  store.nextOrderId += 1;
  await writeStore(store);
  return order;
}

export async function trackBuyOrder(
  orderCode: string,
  mobile: string,
): Promise<PublicOrder | null> {
  const store = await readStore();
  const code = orderCode.trim().toUpperCase();
  const digits = mobile.replace(/\D/g, "");
  const order = store.orders.find(
    (row) =>
      (row.orderCode || row.customerCode).toUpperCase() === code &&
      row.mobile === digits,
  );
  return order ? publicOrder(order) : null;
}

export async function listBuyOrders(filter?: {
  customerId?: number;
}): Promise<BuyOrderRecord[]> {
  const store = await readStore();
  const rows = filter?.customerId
    ? store.orders.filter((row) => row.customerId === filter.customerId)
    : store.orders;
  for (const row of rows) {
    if (!row.quantity) row.quantity = 1;
    if (!row.bank) row.bank = "Bajaj";
    if (row.unitCost == null) row.unitCost = 0;
    if (row.amount == null) row.amount = 0;
    if (!row.paymentStatus) row.paymentStatus = row.status === "paid" ? "paid" : "pending";
  }
  return [...rows].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function signCustomerSession(customerId: number): string {
  const secret = process.env.SECRET_KEY || "shreeji-customer-session";
  const payload = String(customerId);
  const signature = createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${signature}`;
}

export function readCustomerSession(value: string | undefined): number | null {
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  const secret = process.env.SECRET_KEY || "shreeji-customer-session";
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  const id = Number(payload);
  return Number.isFinite(id) ? id : null;
}

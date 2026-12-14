import process from 'node:process';
import { Redis } from '@upstash/redis';
import { ORDER_PREFIX } from '../../src/config/reply.js';
import type { StoredOrder, StoredEnquiry, PaymentField } from '../../src/lib/order.js';

// Upstash Redis via Vercel Storage. Whichever env var names Vercel assigns are accepted; with none
// set the store is "not configured": forms still email through, they just don't reach the dashboard.
const CREDENTIAL_CANDIDATES: [string, string][] = [
  ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
  ['KV_REST_API_URL', 'KV_REST_API_TOKEN'],
  ['STORAGE_REST_API_URL', 'STORAGE_REST_API_TOKEN'],
  ['STORAGE_KV_REST_API_URL', 'STORAGE_KV_REST_API_TOKEN'],
  ['UPSTASH_REDIS_KV_REST_API_URL', 'UPSTASH_REDIS_KV_REST_API_TOKEN']
];

let cached: Redis | null | undefined;
export const getRedis = () => {
  if (cached !== undefined) return cached;
  for (const [urlKey, tokenKey] of CREDENTIAL_CANDIDATES) {
    const url = process.env[urlKey];
    const token = process.env[tokenKey];
    if (url && token) return (cached = new Redis({ url, token }));
  }
  return (cached = null);
};
export const isStoreConfigured = () => getRedis() !== null;

// One hash per type, namespaced by the order prefix so several sites can share one database.
const ORDERS = `${ORDER_PREFIX.toLowerCase()}:orders`;
const ENQUIRIES = `${ORDER_PREFIX.toLowerCase()}:enquiries`;

const parse = <T>(v: unknown): T => (typeof v === 'string' ? JSON.parse(v) : v) as T;
const newestFirst = <T extends { createdAt: string }>(a: T, b: T) => Date.parse(b.createdAt) - Date.parse(a.createdAt);

const listAll = async <T extends { createdAt: string }>(key: string) => {
  const redis = getRedis();
  if (!redis) return [] as T[];
  const all = await redis.hgetall<Record<string, unknown>>(key);
  return all ? Object.values(all).map((v) => parse<T>(v)).sort(newestFirst) : [];
};
const getOne = async <T>(key: string, id: string) => {
  const redis = getRedis();
  if (!redis) return null;
  const raw = await redis.hget(key, id);
  return raw ? parse<T>(raw) : null;
};
const put = async (key: string, id: string, value: object) => {
  const redis = getRedis();
  if (!redis) return false;
  await redis.hset(key, { [id]: JSON.stringify(value) });
  return true;
};
const remove = async (key: string, id: string) => {
  const redis = getRedis();
  if (redis) await redis.hdel(key, id);
};

// ---------------------------------------------------------------- orders
export const saveOrder = (o: StoredOrder) => put(ORDERS, o.orderNumber, o);
export const listOrders = () => listAll<StoredOrder>(ORDERS);
export const getOrder = (id: string) => getOne<StoredOrder>(ORDERS, id);
export const deleteOrder = (id: string) => remove(ORDERS, id);

export const markOrderSent = async (id: string, details: { methodId: string; fields: PaymentField[] }) => {
  const o = await getOrder(id);
  if (!o) return;
  await saveOrder({ ...o, status: o.status === 'payment-confirmed' ? o.status : 'payment-sent', paymentDetails: { ...details, sentAt: new Date().toISOString() } });
};
export const markPaymentConfirmed = async (id: string) => {
  const o = await getOrder(id);
  if (o) await saveOrder({ ...o, status: 'payment-confirmed', paymentConfirmedAt: new Date().toISOString() });
};

// ---------------------------------------------------------------- enquiries
export const saveEnquiry = (e: StoredEnquiry) => put(ENQUIRIES, e.id, e);
export const listEnquiries = () => listAll<StoredEnquiry>(ENQUIRIES);
export const getEnquiry = (id: string) => getOne<StoredEnquiry>(ENQUIRIES, id);
export const deleteEnquiry = (id: string) => remove(ENQUIRIES, id);
export const markEnquiryReplied = async (id: string) => {
  const e = await getEnquiry(id);
  if (e) await saveEnquiry({ ...e, status: 'replied', repliedAt: new Date().toISOString() });
};

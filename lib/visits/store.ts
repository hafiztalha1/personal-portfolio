import "server-only"

/*
 * Where visits and tracked links are kept: Upstash Redis over its REST API
 * (KV_REST_API_URL and KV_REST_API_TOKEN, which Vercel's Upstash integration
 * sets). Without them the data lives in this server's memory, which is fine
 * on a local run but lost on every Vercel cold start.
 */

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN

const connected = Boolean(url && token)
export const isStoreConnected = () => connected

type Command = (string | number)[]

async function runRedis(commands: Command[]): Promise<unknown[]> {
  const response = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  })
  if (!response.ok) throw new Error(`Visit storage failed (${response.status}).`)
  const results = (await response.json()) as { result?: unknown; error?: string }[]
  return results.map((item) => item.result ?? null)
}

// The memory fallback: plain values with an expiry, and sorted indexes. Kept on
// globalThis so the API routes and the portal pages share it during `next dev`.
const shared = globalThis as typeof globalThis & { visitMemory?: Map<string, { value: string; expires: number }>; visitIndexes?: Map<string, Map<string, number>> }
const memory = (shared.visitMemory ??= new Map())
const indexes = (shared.visitIndexes ??= new Map())

function readMemory(key: string) {
  const item = memory.get(key)
  if (item && item.expires && item.expires < Date.now()) memory.delete(key)
  return memory.get(key)?.value ?? null
}

export async function readJson<T>(key: string): Promise<T | null> {
  const [value] = connected ? await runRedis([["GET", key]]) : [readMemory(key)]
  return typeof value === "string" ? (JSON.parse(value) as T) : null
}

export async function readJsonMany<T>(keys: string[]): Promise<(T | null)[]> {
  if (keys.length === 0) return []
  const [values] = connected ? await runRedis([["MGET", ...keys]]) : [keys.map(readMemory)]
  return (values as (string | null)[]).map((value) => (typeof value === "string" ? (JSON.parse(value) as T) : null))
}

export async function writeJson(key: string, value: unknown, ttlSeconds: number) {
  const text = JSON.stringify(value)
  if (connected) await runRedis([["SET", key, text, "EX", ttlSeconds]])
  else memory.set(key, { value: text, expires: Date.now() + ttlSeconds * 1000 })
}

export async function deleteKey(key: string) {
  if (connected) await runRedis([["DEL", key]])
  else memory.delete(key)
}

/** Adds or moves a member in a sorted index (score = a time in ms). */
export async function addToIndex(index: string, member: string, score: number) {
  if (connected) await runRedis([["ZADD", index, score, member]])
  else indexes.set(index, (indexes.get(index) ?? new Map()).set(member, score))
}

export async function removeFromIndex(index: string, member: string) {
  if (connected) await runRedis([["ZREM", index, member]])
  else indexes.get(index)?.delete(member)
}

/** The newest members of an index, newest first. */
export async function readIndex(index: string, limit: number): Promise<string[]> {
  if (connected) return ((await runRedis([["ZREVRANGE", index, 0, limit - 1]]))[0] as string[] | null) ?? []
  return [...(indexes.get(index) ?? new Map<string, number>()).entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([member]) => member)
}

/** Adds one to a counter that expires after `ttlSeconds`. */
export async function increment(key: string, ttlSeconds: number) {
  if (connected) {
    await runRedis([["INCR", key], ["EXPIRE", key, ttlSeconds]])
    return
  }
  memory.set(key, { value: String(Number(readMemory(key) ?? 0) + 1), expires: Date.now() + ttlSeconds * 1000 })
}

export async function readNumber(key: string) {
  const [value] = connected ? await runRedis([["GET", key]]) : [readMemory(key)]
  return Number(value ?? 0)
}

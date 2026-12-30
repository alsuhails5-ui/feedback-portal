import { Redis } from "@upstash/redis";
import { promises as fs } from "node:fs";
import path from "node:path";

export type Feedback = {
  id: string;
  name: string;
  message: string;
  rating: number;
  createdAt: string;
  updatedAt?: string;
};

const KEY = "feedback-portal:entries";
const sample: Feedback = {
  id: "sample-muid-feedback",
  name: "alsuhails@mulearn",
  message: "This is my sample feedback for the Feedback Portal. The interface is simple and easy to use!",
  rating: 5,
  createdAt: "2026-01-01T10:00:00.000Z"
};

function redisClient() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? new Redis({ url, token }) : null;
}

async function readLocal(): Promise<Feedback[]> {
  const file = path.join(process.cwd(), "data", "feedback.json");
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as Feedback[];
  } catch {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify([sample], null, 2));
    return [{ ...sample }];
  }
}

async function writeLocal(entries: Feedback[]) {
  const file = path.join(process.cwd(), "data", "feedback.json");
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(entries, null, 2));
}

export async function getFeedback(): Promise<Feedback[]> {
  const redis = redisClient();
  if (redis) {
    const entries = await redis.get<Feedback[]>(KEY);
    if (!entries) {
      await redis.set(KEY, [sample]);
      return [{ ...sample }];
    }
    return entries;
  }
  if (process.env.VERCEL) throw new Error("DATABASE_NOT_CONFIGURED");
  return readLocal();
}

export async function saveFeedback(entries: Feedback[]) {
  const redis = redisClient();
  if (redis) {
    await redis.set(KEY, entries);
    return;
  }
  if (process.env.VERCEL) throw new Error("DATABASE_NOT_CONFIGURED");
  await writeLocal(entries);
}

export function validateInput(input: unknown): { name: string; message: string; rating: number } | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  if (typeof value.name !== "string" || typeof value.message !== "string") return null;
  const name = value.name.trim();
  const message = value.message.trim();
  const rating = Number(value.rating);
  if (name.length < 2 || name.length > 40) return null;
  if (message.length < 5 || message.length > 500) return null;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return null;
  return { name, message, rating };
}
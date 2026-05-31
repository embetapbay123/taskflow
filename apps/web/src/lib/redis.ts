import { createClient, type RedisClientType } from "redis";

let redisClient: RedisClientType | null = null;
let redisConnectPromise: Promise<RedisClientType> | null = null;

const getRedisUrl = () => process.env.REDIS_URL?.trim();

export function isRedisConfigured() {
  return Boolean(getRedisUrl());
}

export async function getRedisClient() {
  const redisUrl = getRedisUrl();

  if (!redisUrl) {
    return null;
  }

  if (redisClient?.isOpen) {
    return redisClient;
  }

  if (!redisConnectPromise) {
    redisClient = createClient({
      url: redisUrl,
      socket: {
        reconnectStrategy: false
      }
    });

    redisConnectPromise = redisClient.connect().then(() => redisClient as RedisClientType);
  }

  try {
    return await redisConnectPromise;
  } catch (error) {
    redisConnectPromise = null;
    redisClient = null;
    throw error;
  }
}

export async function getRedisHealth() {
  if (!isRedisConfigured()) {
    return {
      configured: false,
      status: "disabled"
    };
  }

  try {
    const client = await getRedisClient();

    if (!client) {
      return {
        configured: true,
        status: "unavailable"
      };
    }

    const pong = await client.ping();

    return {
      configured: true,
      status: pong === "PONG" ? "ok" : "degraded"
    };
  } catch {
    return {
      configured: true,
      status: "unreachable"
    };
  }
}

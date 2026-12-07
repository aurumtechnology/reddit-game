import type { Store } from '../shared/game';

/** The slice of the Devvit Redis client that Primordial uses. */
export interface DevvitRedisLike {
  get(key: string): Promise<string | undefined | null>;
  set(key: string, value: string): Promise<unknown>;
  hGetAll(key: string): Promise<Record<string, string>>;
  hSet(key: string, fieldValues: Record<string, string>): Promise<unknown>;
}

export class RedisStore implements Store {
  constructor(private readonly redis: DevvitRedisLike) {}

  async get(key: string) {
    return (await this.redis.get(key)) ?? null;
  }
  async set(key: string, value: string) {
    await this.redis.set(key, value);
  }
  async hGetAll(key: string) {
    return (await this.redis.hGetAll(key)) ?? {};
  }
  async hSet(key: string, field: string, value: string) {
    await this.redis.hSet(key, { [field]: value });
  }
}

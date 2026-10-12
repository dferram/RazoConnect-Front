jest.mock('redis', () => ({ createClient: jest.fn() }));

const redis = require('redis');
const clientModule = jest.requireActual('../../config/redisClient');

describe('Redis security', () => {
  const originalEnvironment = process.env.NODE_ENV;
  let client;

  beforeEach(() => {
    process.env.NODE_ENV = 'production';
    client = {
      on: jest.fn((event, handler) => {
        if (event === 'ready') handler();
      }),
      connect: jest.fn().mockResolvedValue(undefined),
      quit: jest.fn().mockResolvedValue(undefined),
      exists: jest.fn(),
      setEx: jest.fn().mockResolvedValue('OK'),
    };
    redis.createClient.mockReturnValue(client);
  });

  afterEach(async () => {
    await clientModule.closeRedisConnection();
    clientModule.flushLocalCache();
    process.env.NODE_ENV = originalEnvironment;
    jest.clearAllMocks();
  });

  test('verifies the remote server TLS certificate', async () => {
    await clientModule.initRedisClient();
    expect(redis.createClient).toHaveBeenCalledWith(expect.objectContaining({
      socket: expect.objectContaining({ tls: true, rejectUnauthorized: true }),
    }));
  });

  test('observes revocation by another instance after an earlier negative lookup', async () => {
    client.exists.mockResolvedValueOnce(0).mockResolvedValueOnce(1);

    expect(await clientModule.isTokenBlacklisted('token-1')).toBe(false);
    expect(await clientModule.isTokenBlacklisted('token-1')).toBe(true);
    expect(client.exists).toHaveBeenCalledTimes(2);
    expect(client.exists).toHaveBeenLastCalledWith('blacklist:token-1');
  });

  test('keeps caching positive revocations', async () => {
    client.exists.mockResolvedValue(1);

    expect(await clientModule.isTokenBlacklisted('token-2')).toBe(true);
    expect(await clientModule.isTokenBlacklisted('token-2')).toBe(true);
    expect(client.exists).toHaveBeenCalledTimes(1);
  });
});

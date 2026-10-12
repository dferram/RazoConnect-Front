const { validateEnvironmentVariables } = jest.requireActual('../../../utils/secretsValidator');

describe('Required refresh token secret', () => {
  const originalSecret = process.env.JWT_REFRESH_SECRET;

  afterEach(() => {
    process.env.JWT_REFRESH_SECRET = originalSecret;
  });

  test.each([undefined, '', '   '])('rejects missing or blank secrets (%s)', value => {
    if (value === undefined) delete process.env.JWT_REFRESH_SECRET;
    else process.env.JWT_REFRESH_SECRET = value;

    const result = validateEnvironmentVariables();
    expect(result.valid).toBe(false);
    expect(result.missing).toContain('JWT_REFRESH_SECRET');
  });

  test('accepts a configured refresh secret', () => {
    process.env.JWT_REFRESH_SECRET = 'Zx9!e6Tq4Lw8Rv2Mn7By5Cf1Hd3Ks0Pa';
    expect(validateEnvironmentVariables().missing).not.toContain('JWT_REFRESH_SECRET');
  });
});

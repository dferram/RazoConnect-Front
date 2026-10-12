const express = require('express');
const request = require('supertest');
const db = require('../../../db');
const healthRoutes = require('../../../routes/health');

const app = express();
app.use('/health', healthRoutes);

beforeEach(() => jest.clearAllMocks());

describe('Health probes', () => {
  test.each(['/health', '/health/ready'])('%s uses the pool-managed query', async url => {
    db.query.mockResolvedValueOnce({ rows: [{ '?column?': 1 }] });

    await request(app).get(url).expect(200);

    expect(db.query).toHaveBeenCalledWith('SELECT 1');
    expect(db.pool.connect).not.toHaveBeenCalled();
  });

  test.each(['/health', '/health/ready'])('%s fails closed without leaking connection details', async url => {
    db.query.mockRejectedValueOnce(new Error('private-database-host:5432'));

    const response = await request(app).get(url).expect(503);

    expect(JSON.stringify(response.body)).not.toContain('private-database-host');
    expect(db.pool.connect).not.toHaveBeenCalled();
  });

  test.each(['/health/live', '/health/simple'])('%s does not depend on the database', async url => {
    await request(app).get(url).expect(200);
    expect(db.query).not.toHaveBeenCalled();
  });
});

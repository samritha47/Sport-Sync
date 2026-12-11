import request from 'supertest';
import app from '../app.js';

describe('SportSync API', () => {
  test('health endpoint responds', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  test('unknown route returns JSON 404', async () => {
    const response = await request(app).get('/api/not-a-route');
    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/Route not found/);
  });
});

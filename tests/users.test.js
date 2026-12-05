const request = require('supertest');
const app = require('../app');
const pool = require('../db');

describe('POST /users Integration Test', () => {
  beforeAll(async () => {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(100) NOT NULL
      );
    `);
  });

  // Clean up test data after each test
  afterEach(async () => {
    await pool.query('DELETE FROM users;');
  });

  // Close database connection after tests finish
  afterAll(async () => {
    await pool.end();
  });

  it('should register a new user and store them in the PostgreSQL database', async () => {
    const newUser = {
      name: 'Ali Khan',
      email: 'ali.khan@example.com',
      password: 'SecurePassword123',
    };

    // Send POST request to /users
    const response = await request(app)
      .post('/users')
      .send(newUser)
      .expect(201);

    // Check API response
    expect(response.body).toHaveProperty('id');
    expect(response.body.name).toBe(newUser.name);
    expect(response.body.email).toBe(newUser.email);

    // Verify directly in PostgreSQL database (No Mocking)
    const dbResult = await pool.query('SELECT * FROM users WHERE email = $1', [newUser.email]);
    expect(dbResult.rows.length).toBe(1);
    expect(dbResult.rows[0].name).toBe(newUser.name);
    expect(dbResult.rows[0].email).toBe(newUser.email);
  });
});

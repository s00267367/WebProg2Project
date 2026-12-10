import { connectDB, disconnectDB } from '../src/config/database';
import dotenv from 'dotenv';
import request from 'supertest';
import { app } from '../src/app';

dotenv.config();

export let testToken: string;

beforeAll(async () => {
  await connectDB();

  const user = {
    email: `s00267367@atu.ie`,
    password: 'booper',
  };

  const res = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: user.email, password: user.password });

  testToken = res.body.token;
});

afterAll(async () => {
  await disconnectDB();
});



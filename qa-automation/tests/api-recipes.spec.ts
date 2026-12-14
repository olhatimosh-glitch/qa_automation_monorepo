import { test, expect } from '@playwright/test';
import { DEFAULT_USER } from '../data/test-user';
import type {
  LoginResponseBody,
  ErrorResponseBody,
  NewRecipePayload,
  CreateRecipeResponseBody,
  RecipesListResponseBody,
} from '../types/api';

test.use({
  baseURL: 'http://localhost:4040/api/',
});

const newRecipe: NewRecipePayload = {
  title: `Борщ${Date.now()}`,
  description:
    'Класичний український суп на основі буряка з овочами та мʼясом.',
  category: 'Dinner',
  area: 'Ukraine',
  time: '60 minutes',
  calories: 320,
  instructions:
    '1. Наріжте овочі. 2. Обсмажте буряк і моркву. 3. Варіть у бульйоні 40 хвилин.',
  ingredients: [
    {
      id: '640c2dd963a319ea671e383b',
      measure: '300 g',
    },
  ],
};

test(
  'GET /recipes returns list of recipes',
  async ({ request }) => {
    const response = await request.get('recipes');

    expect(response.status()).toBe(200);

    const body: RecipesListResponseBody =
      await response.json();

    expect(Array.isArray(body.data.data)).toBeTruthy();

    expect(
      body.data.data.length,
    ).toBeGreaterThan(0);
  },
);

test(
  'POST /auth/login with wrong password fails',
  async ({ request }) => {
    const response = await request.post('auth/login', {
      data: {
        ...DEFAULT_USER,
        password: 'wrong-password',
      },
    });

    expect(response.status()).toBe(401);

    const body: ErrorResponseBody =
      await response.json();

    expect(body.message).toBeDefined();
  },
);

test(
  'POST /recipes creates a recipe and it is retrievable',
  async ({ request }, testInfo) => {
    const uniqueUser = {
      name: 'Api Tester',
      email:
        `api-${testInfo.workerIndex}-` +
        `${Date.now()}@test.com`,
      password: 'Test1234!',
    };

    const registerResponse = await request.post(
      'auth/register',
      {
        data: uniqueUser,
      },
    );

    expect(registerResponse.status()).toBe(201);

    const loginResponse = await request.post(
      'auth/login',
      {
        data: {
          email: uniqueUser.email,
          password: uniqueUser.password,
        },
      },
    );

    expect(loginResponse.status()).toBe(200);

    const loginBody: LoginResponseBody =
      await loginResponse.json();

    const accessToken =
      loginBody.data.accessToken;

    const createResponse = await request.post(
      'recipes',
      {
        data: newRecipe,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    expect(createResponse.status()).toBe(201);

    const createBody: CreateRecipeResponseBody =
      await createResponse.json();

    expect(createBody.data).toMatchObject({
      title: newRecipe.title,
      description: newRecipe.description,
      category: newRecipe.category,
    });

    const getResponse = await request.get(
      `recipes/${createBody.data.id}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    expect(getResponse.status()).toBe(200);
  },
);

test(
  'POST /recipes without token fails',
  async ({ request }) => {
    const response = await request.post('recipes', {
      data: newRecipe,
    });

    expect(response.status()).toBe(401);
  },
);

test(
  'GET nonexistent recipe returns 404',
  async ({ request }) => {
    const response = await request.get(
      'recipes/000000000000000000000000',
    );

    expect(response.status()).toBe(404);
  },
);
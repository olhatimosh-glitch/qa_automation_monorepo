import { test, expect } from '@playwright/test';
import type {
  RecipeData,
  RecipesListResponseBody,
} from '../types/api';

const mockRecipes: RecipeData[] = Array.from(
  { length: 12 },
  (_, index) => ({
    id: index + 1,
    title: `Mock recipe ${index + 1}`,
    description: `Mock description ${index + 1}`,
    category: 'Dinner',
    owner_id: 1,
    area: 'Ukraine',
    time: '30 min',
    calories: 300,
    instructions: 'Prepare the ingredients and cook.',
    thumb: null,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ingredients: [],
  }),
);

const mockResponse: RecipesListResponseBody = {
  status: 200,
  message: 'Successfully found recipes!',
  data: {
    data: mockRecipes,
    page: 1,
    perPage: 12,
    totalItems: 24,
    totalPages: 2,
    hasNextPage: true,
    hasPreviousPage: false,
  },
};

test(
  'показує дві сторінки для підміненої відповіді',
  async ({ page }) => {
    await page.route(
      (url) => url.pathname === '/api/recipes',
      async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockResponse),
        });
      },
    );

    await page.goto('/');

    await expect(page.getByRole('article')).toHaveCount(12);

    await expect(
      page.getByRole('button', {
        name: '1',
        exact: true,
      }),
    ).toBeVisible();

    await expect(
      page.getByRole('button', {
        name: '2',
        exact: true,
      }),
    ).toBeVisible();

    await expect(
      page.getByRole('button', {
        name: '3',
        exact: true,
      }),
    ).toHaveCount(0);
  },
);
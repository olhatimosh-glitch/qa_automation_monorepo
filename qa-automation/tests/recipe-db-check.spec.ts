import { expect } from '@playwright/test';
import mysql from 'mysql2/promise';
import path from 'node:path';
import { test } from '../fixtures';
import { createDbConnection } from '../db/db-client';
import { RecipeCategory } from '../types/enums';
import { uniqueRecipeTitle } from './helpers/unique-data';

interface RecipeRow extends mysql.RowDataPacket {
  title: string;
  category: string;
}

let connection: mysql.Connection;

test.beforeAll(async () => {
  connection = await createDbConnection();
});

test.afterAll(async () => {
  await connection.end();
});

test(
  'рецепт, створений через інтерфейс, зберігається в базі з правильною категорією',
  async ({ addRecipePage }, testInfo) => {
    const recipeTitle = uniqueRecipeTitle(
      testInfo.workerIndex,
    );

    await addRecipePage.uploadPhoto(
      path.join(
        __dirname,
        '..',
        'data',
        'test-photo.png',
      ),
    );

    await addRecipePage.fillTitle(recipeTitle);

    await addRecipePage.fillDescription(
      'Рецепт для перевірки запису в базу',
    );

    await addRecipePage.fillCookingTime('20');
    await addRecipePage.fillCalories('150');

    await addRecipePage.selectCategory(
      RecipeCategory.Dessert,
    );

    await addRecipePage.selectIngredient('Egg');
    await addRecipePage.fillIngredientAmount('50 g');
    await addRecipePage.addIngredient();

    await addRecipePage.fillInstructions(
      'Змішати й охолодити',
    );

    await addRecipePage.submit();

    await expect(
      addRecipePage.successToast,
    ).toBeVisible();

    const [rows] =
      await connection.execute<RecipeRow[]>(
        `SELECT title, category
         FROM recipes
         WHERE title = ?`,
        [recipeTitle],
      );

    expect(rows).toHaveLength(1);
    expect(rows[0].title).toBe(recipeTitle);
    expect(rows[0].category).toBe(
      RecipeCategory.Dessert,
    );
  },
);
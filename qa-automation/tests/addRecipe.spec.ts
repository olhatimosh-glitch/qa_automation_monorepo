import { resolve } from 'node:path';
import { expect } from '@playwright/test';
import { test } from '../fixtures';
import { RecipeCategory } from '../types/enums';
import type { RecipeFixture } from '../types/fixtures';
import { uniqueRecipeTitle } from './helpers/unique-data';

const RECIPE_DETAILS_PATH_PREFIX = '/recipes/';
const REQUIRED_FIELD_MESSAGE = 'Required';
const EXPECTED_INGREDIENT_ROW_COUNT = 1;

const TEST_PHOTO_PATH = resolve(
  __dirname,
  '..',
  'data',
  'test-photo.png',
);

const testRecipe: Omit<RecipeFixture, 'title'> = {
  description:
    'A recipe created by an automated Playwright test.',
  time: '30',
  calories: '350',
  category: RecipeCategory.Soup,
  ingredientName: 'Egg',
  ingredientAmount: '2 pcs',
  instructions:
    'Mix the ingredients and cook until ready.',
};

test.describe('Додавання рецепта', () => {
  test(
    'успішно створює рецепт з усіма полями',
    async ({ addRecipePage }, testInfo) => {
      await addRecipePage.uploadPhoto(TEST_PHOTO_PATH);

      await addRecipePage.fillTitle(
        uniqueRecipeTitle(testInfo.workerIndex),
      );

      await addRecipePage.fillDescription(
        testRecipe.description,
      );

      await addRecipePage.fillCookingTime(
        testRecipe.time,
      );

      await addRecipePage.fillCalories(
        testRecipe.calories,
      );

      await addRecipePage.selectCategory(
        testRecipe.category,
      );

      await addRecipePage.selectIngredient(
        testRecipe.ingredientName,
      );

      await addRecipePage.fillIngredientAmount(
        testRecipe.ingredientAmount,
      );

      await addRecipePage.addIngredient();

      await expect(
        addRecipePage.ingredientRows,
      ).toHaveCount(EXPECTED_INGREDIENT_ROW_COUNT);

      await addRecipePage.fillInstructions(
        testRecipe.instructions,
      );

      await addRecipePage.submit();

      await expect(
        addRecipePage.successToast,
      ).toBeVisible();

      await expect(addRecipePage.page).toHaveURL((url) =>
        url.pathname.startsWith(
          RECIPE_DETAILS_PATH_PREFIX,
        ),
      );
    },
  );

  test(
    'порожня форма показує повідомлення обовʼязкових полів',
    async ({ addRecipePage }) => {
      await addRecipePage.submit();

      const errorMessages =
        await addRecipePage.getErrorMessagesTexts();

      expect(errorMessages.length).toBeGreaterThan(0);

      expect(errorMessages).toContain(
        REQUIRED_FIELD_MESSAGE,
      );
    },
  );
});
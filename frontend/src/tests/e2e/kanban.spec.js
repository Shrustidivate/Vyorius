import { test, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturesDir = path.join(__dirname, '..', 'fixtures');

const waitForSync = async (page) => {
  await page.waitForSelector('[data-testid="loading-indicator"]', { state: 'detached' });
};

const createTask = async (page, { title, description, priority, category }) => {
  await page.getByTestId('task-title').fill(title);
  await page.getByTestId('task-description').fill(description);
  await page.getByTestId('task-priority').selectOption(priority);
  await page.getByTestId('task-category').selectOption(category);
  await page.getByTestId('task-submit').click();
};

test.beforeEach(async ({ request, page }) => {
  await request.post('http://localhost:4000/reset');
  await page.goto('/');
  await waitForSync(page);
});

test('user can create and delete a task', async ({ page }) => {
  await createTask(page, {
    title: 'Wire up sockets',
    description: 'Confirm updates fan out',
    priority: 'High',
    category: 'Feature',
  });

  const card = page.locator('[data-testid="task-card"]', { hasText: 'Wire up sockets' });
  await expect(card).toBeVisible();

  await card.getByRole('button', { name: 'Delete' }).click();
  await expect(card).toHaveCount(0);
});

test('drag and drop moves a task and updates progress', async ({ page }) => {
  await createTask(page, {
    title: 'Drag me',
    description: 'Move between columns',
    priority: 'Medium',
    category: 'Enhancement',
  });

  const card = page.locator('[data-testid="task-card"]', { hasText: 'Drag me' });
  const target = page.getByTestId('column-done');

  await card.dragTo(target);
  await expect(target.getByText('Drag me')).toBeVisible();

  const chart = page.getByTestId('progress-chart');
  await expect(chart).toContainText('100%');
});

test('attachments validate and display', async ({ page }) => {
  const invalidPath = path.join(fixturesDir, 'sample.txt');
  await page.getByTestId('task-attachments').setInputFiles(invalidPath);
  await expect(page.getByTestId('task-error')).toContainText('Only images and PDF files are supported');

  const validPath = path.join(fixturesDir, 'sample.svg');
  await page.getByTestId('task-attachments').setInputFiles(validPath);

  await createTask(page, {
    title: 'Upload assets',
    description: 'Include SVG proof',
    priority: 'Low',
    category: 'Bug',
  });

  const card = page.locator('[data-testid="task-card"]', { hasText: 'Upload assets' });
  await expect(card.locator('img')).toHaveCount(1);
});

test('updates sync between two clients', async ({ browser }) => {
  const pageA = await browser.newPage();
  const pageB = await browser.newPage();

  await pageA.goto('/');
  await pageB.goto('/');
  await waitForSync(pageA);
  await waitForSync(pageB);

  await createTask(pageA, {
    title: 'Realtime card',
    description: 'Visible in both tabs',
    priority: 'High',
    category: 'Feature',
  });

  const cardInB = pageB.locator('[data-testid="task-card"]', { hasText: 'Realtime card' });
  await expect(cardInB).toBeVisible();

  await pageA.close();
  await pageB.close();
});

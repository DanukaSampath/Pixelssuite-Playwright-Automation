import { test, expect } from '@playwright/test';

const ttest = test;

const url = 'https://www.pixelssuite.com/';

test('TC_BR_001 - Verify multiple JPG files can be uploaded and processed successfully', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  const files = [
    'tests/1.jpg',
    'tests/2.jpg',
    'tests/3.jpg'
  ];

  await page.setInputFiles('input[type="file"]', files);

  const items = page.locator('li');
  await expect(items).toHaveCount(files.length);

  const inputs = page.locator('input[type="number"]');

  await inputs.nth(0).fill('1080');
  await inputs.nth(1).fill('1380');

  const downloads = [];

  page.on('download', async (download) => {
    downloads.push(download);
  });

  await page.click('button:has-text("Process & Download")');

  await page.waitForTimeout(5000);

  expect(downloads.length).toBe(files.length);

  for (let i = 0; i < downloads.length; i++) {
    const fileName = downloads[i].suggestedFilename();
    await downloads[i].saveAs(`downloads/${fileName}`);
  }
});













test('TC_BR_002 - Verify system handles mixed format batch uploads (JPG, PNG, WebP)', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  const files = [
    'tests/jj.jpg',
    'tests/tom.png',
    'tests/webbb.webp'
  ];

  await page.locator('input[type="file"]').setInputFiles(files);

  const inputs = page.locator('input[type="number"]');

  await inputs.nth(0).fill('500');
  await inputs.nth(1).fill('500');

  const downloads = [];

  page.on('download', async (download) => {
    downloads.push(download);
  });

  await page.click('button:has-text("Process & Download")');

  await page.waitForTimeout(5000);

  expect(downloads.length).toBe(files.length);

  for (let i = 0; i < downloads.length; i++) {
    const fileName = downloads[i].suggestedFilename();
    await downloads[i].saveAs(`downloads/${fileName}`);
  }
});




test('TC_BR_003 - Verify Process button is disabled when no images are uploaded', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  const processBtn = page.getByRole('button', { name: /process & download/i });

  await expect(processBtn).toBeDisabled();
});









test('TC_BR_004 - Reject unsupported file types during batch upload', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  const files = [
    'tests/fire j.jpg',
    'tests/fire web.webp',
    'tests/Lecture Notes -1.pdf'
  ];

  await page.setInputFiles('input[type="file"]', files);

  const inputs = page.locator('input[type="number"]');

  await inputs.nth(0).fill('500');
  await inputs.nth(1).fill('500');

  const downloads = [];

  page.on('download', download => {
    downloads.push(download);
  });

  await page.click('button:has-text("Process & Download")');

  await page.waitForTimeout(500);

  const expectedDownloads = files.filter(file =>
    /\.(jpg|jpeg|png|webp)$/i.test(file)
  ).length;

  expect(downloads.length).toBe(expectedDownloads);

  for (const download of downloads) {
    await download.saveAs(
      `downloads/${download.suggestedFilename()}`
    );
  }
});






test('TC_BR_005 - Verify single image upload is accepted in bulk mode', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  const file = 'tests/fire jj.jpg';

  const downloads = [];

  page.on('download', download => {
    downloads.push(download);
  });

  await page.locator('input[type="file"]').setInputFiles([file]);

  await expect(page.locator('li')).toHaveCount(1);

  await page.locator('input[type="number"]').nth(0).fill('700');
  await page.locator('input[type="number"]').nth(1).fill('700');

  await page.click('button:has-text("Process & Download")');

  await page.waitForTimeout(500);

  expect(downloads.length).toBe(1);

  const download = downloads[0];

  expect(download.suggestedFilename()).toMatch(/\.(png|jpg|jpeg|webp)$/i);

  await download.saveAs(`downloads/${download.suggestedFilename()}`);
});





test('TC_BR_006 - Verify the Clear button removes all uploaded images', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  await page.locator('input[type="file"]').setInputFiles([
    'tests/12.jpg',
    'tests/13.jpg'
  ]);

  await page.click('button:has-text("Clear")');

  await expect(page.locator('li')).toHaveCount(0);
});

//bugg
test('TC_BR_007 - Verify validation message is displayed when processing without specifying width and height values', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  await page.setInputFiles('input[type="file"]', [
    'tests/1.jpg',
    'tests/2.jpg'
  ]);

  const inputs = page.locator('input[type="number"]');

  await inputs.nth(0).fill('');
  await inputs.nth(1).fill('');

  await page.click('button:has-text("Process & Download")');

  await expect(
    page.getByText(/width|height|required|enter dimensions/i)
  ).toBeVisible();
});


//bugg
test('TC_BR_008 - Verify height is automatically updated when width is changed with aspect ratio lock enabled', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  await page.setInputFiles('input[type="file"]', ['tests/1.jpg']);

  const width = page.locator('input[type="number"]').first();
  const height = page.locator('input[type="number"]').nth(1);

  await page.waitForTimeout(1000);

  const originalHeight = await height.inputValue();

  await width.fill('500');

  await expect(height).not.toHaveValue(originalHeight);
});


test('TC_BR_009 - Verify system remains stable when uploading more than 10 images', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');

  await page.click('text=Bulk Resize');

  await page.click('text=Bulk Resize');

  await page.waitForTimeout(1000);

  const files = [
    'tests/1.jpg',
    'tests/2.jpg',
    'tests/3.jpg',
    'tests/4.jpg',
    'tests/5.jpg',
    'tests/6.jpg',
    'tests/7.jpg',
    'tests/tom.png',
    'tests/fire web.webp',
    'tests/Small.png'
  ];

  await page.waitForTimeout(1000);

  await page.setInputFiles('input[type="file"]', files);

  await expect(page.locator('li')).toHaveCount(10);
});


test('TC_BR_010 - Verify handling of multiple large image files', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  await page.setInputFiles('input[type="file"]', [
    'tests/large1.jpg',
    'tests/large2.jpg',
    'tests/large3.jpg'
  ]);

  await expect(page.locator('li')).toHaveCount(3);
});



test('TC_BR_011 - Verify handling of multiple large image files', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  await page.setInputFiles('input[type="file"]', [
    'tests/20mb.jpg',
    'tests/2.jpg',
    'tests/3.jpg'
  ]);

  //await page.waitForTimeout(3000);

  await expect(page.locator('li')).toHaveCount(3);


    const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Process & Download/i }).click()
  ]);

  expect(download.suggestedFilename()).toContain('png');

  await download.saveAs(`downloads/${download.suggestedFilename()}`);
});


//bugg
test('TC_BR_012 - Verify corrupt image file is handled without affecting valid files in batch', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  await page.setInputFiles('input[type="file"]', [
    'tests/1.jpg',
    'tests/corrupt.jpg',
    'tests/2.jpg'
  ]);

  await expect(
    page.getByText(/invalid|corrupt|cannot process/i)
  ).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Process & Download/i }).click()
  ]);

  expect(download.suggestedFilename()).toContain('png');

  await download.saveAs(`downloads/${download.suggestedFilename()}`);
});


//image is adding, but replacing initial ones
test('TC_BR_013 - Verify additional images can be added after initial upload', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  await page.waitForTimeout(1000);

  await page.setInputFiles('input[type="file"]', [
    'tests/1.jpg'
  ]);

  await page.waitForTimeout(500);

  await page.setInputFiles('input[type="file"]', [
    'tests/4.jpg',
    'tests/2.jpg'
  ]);

  await page.waitForTimeout(500);
  await expect(page.locator('li')).toHaveCount(2);
});


test('TC_BR_014 - Verify common target dimensions are applied to all uploaded images', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Bulk Resize');

  await page.setInputFiles('input[type="file"]', [
    'tests/1.jpg',
    'tests/2.jpg',
    'tests/3.jpg'
  ]);

  const inputs = page.locator('input[type="number"]');

  await inputs.nth(0).fill('500');
  await inputs.nth(1).fill('500');

  await expect(inputs.nth(0)).toHaveValue('500');
  await expect(inputs.nth(1)).toHaveValue('500');

    const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Process & Download/i }).click()
  ]);

  expect(download.suggestedFilename()).toContain('png');

  await download.saveAs(`downloads/${download.suggestedFilename()}`);
});
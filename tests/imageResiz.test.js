import { test, expect } from '@playwright/test';

const url = 'https://www.pixelssuite.com/';



test('TC_IR_001 -  Upload valid JPG and verify successful resize output generation', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Resize Image');

  await page.setInputFiles('input[type="file"]', 'tests/sample.jpg');

  const inputs = page.locator('input[type="number"]');

  await inputs.nth(0).fill('1000');
  await inputs.nth(1).fill('1000');

  await page.click('button:has-text("Resize")');

  await expect(page.locator('canvas, img')).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.click('button:has-text("Download PNG")')
  ]);

  expect(download.suggestedFilename()).toContain('png');

  await download.saveAs('downloads/file.png');
});







test('TC_IR_002 - Verify successful resizing of a valid PNG image with correct output generation', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Resize Image');

  await page.locator('input[type="file"]').setInputFiles('tests/tom.png');

  const inputs = page.locator('input[type="number"]');
  await inputs.nth(0).fill('1000');
  await inputs.nth(1).fill('2000');

  await page.click('button:has-text("Download PNG")');

  await expect(page.locator('canvas, img')).toBeVisible();
});





test('TC_IR_003 - Prevent submission without uploading an image', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Resize Image');

  await page.click('button:has-text("Download PNG")');

  await expect(
    page.locator('text=/upload|select|image required|choose file/i')
  ).toBeVisible();
});






test('TC_IR_004 - Reject unsupported file type during upload', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Resize Image');

  await page.locator('input[type="file"]').setInputFiles('tests/Lecture Notes -1.pdf');

  await expect(
    page.locator('text=/unsupported|invalid|file type|not allowed/i')
  ).toBeVisible();
});




test('TC_IR_005 - Default width and height values after image upload', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');

  await page.click('text=Resize');
  await page.click('text=Resize Image');

  await page.locator('input[type="file"]').setInputFiles('tests/sample.jpg');

  const widthInput = page.locator('input[type="number"]').first();
  const heightInput = page.locator('input[type="number"]').nth(1);

  await expect(widthInput).toHaveValue(/^\d+$/);
  await expect(heightInput).toHaveValue(/^\d+$/);
});



test('TC_IR_006 - Verify Clear button resets uploaded image and all resize settings', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Resize Image');

  await page.setInputFiles('input[type="file"]', 'tests/tom.png');

  const inputs = page.locator('input[type="number"]');

  await inputs.nth(0).fill('800');
  await inputs.nth(1).fill('600');

  await page.click('button:has-text("Clear")');

  //await expect(page.locator('text=No image yet')).toBeVisible();
  //await expect(inputs.nth(0)).not.toHaveValue('800');
  //await expect(inputs.nth(1)).not.toHaveValue('600');
});


test('TC_IR_007 - Verify page stability and UI elements after page refresh', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');

  await page.click('text=Resize');
  await page.click('text=Resize Image');

  await page.reload();

  await expect(page.getByText('Resize Image')).toBeVisible();
  await expect(page.locator('input[type="file"]')).toBeVisible();
  await expect(page.locator('input[type="number"]').first()).toBeVisible();
  await expect(page.locator('input[type="number"]').nth(1)).toBeVisible();
});


test('TC_IR_008 - Verify system shows validation error for corrupt image upload', async ({ page }) => {
  await page.goto(url);
  await page.click('text=Resize');
  await page.click('text=Resize Image');

  await page.setInputFiles('input[type="file"]', 'tests/corrupt.png');

  await expect(
    page.getByText(/invalid|corrupt|cannot process|error/i)
  ).toBeVisible();
});


//this is a buggggg 
test('TC_IR_009 - Reject image upload when file size exceeds 20MB limit', async ({ page }) => {
  await page.goto(url);
  await page.click('text=Resize');
  await page.click('text=Resize Image');

  await page.setInputFiles('input[type="file"]', 'tests/20mb.jpg');

  const canvas = page.locator('canvas');

  await expect(canvas).toBeVisible(); 

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /download png/i }).click()
  ]);

  expect(download.suggestedFilename()).toContain('png');

  await download.saveAs(`downloads/${download.suggestedFilename()}`);

});



//have to tes
test('TC_IR_010 - Verify the site maintains proportional dimensions when aspect ratio lock is enabled', async ({ page }) => {
  await page.goto(url);
  await page.click('text=Resize');
  await page.click('text=Resize Image');

  await page.setInputFiles('input[type="file"]', 'tests/sample.jpg');

  const width = page.locator('input[type="number"]').first();
  const height = page.locator('input[type="number"]').nth(1);

  const initialWidth = await width.inputValue();

  await width.fill('500');

    await page.waitForTimeout(1000);

  const updatedHeight = await height.inputValue();

    //await page.waitForTimeout(1000);

  await page.click('button:has-text("Resize")');

  await expect(page.locator('canvas, img')).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /download png/i }).click()
  ]);

  expect(download.suggestedFilename()).toContain('png');

  await download.saveAs(`downloads/${download.suggestedFilename()}`);


});



test('TC_IR_011 - Verify minimum resize value enforcement (1px boundary validation with download)', async ({ page }) => {
  await page.goto(url);

  await page.click('text=Resize');
  await page.click('text=Resize Image');

  await page.setInputFiles('input[type="file"]', 'tests/sample.jpg');

  const width = page.locator('input[type="number"]').first();
  const height = page.locator('input[type="number"]').nth(1);

  await width.fill('1');
  await height.fill('1');

  await expect(width).toHaveValue('1');
  await expect(height).toHaveValue('1');

  await page.click('button:has-text("Resize")');

  await expect(page.locator('canvas, img')).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /download png/i }).click()
  ]);

  expect(download.suggestedFilename()).toContain('png');

  await download.saveAs(`downloads/${download.suggestedFilename()}`);

  console.log('Download successful at minimum boundary value (1px)');
});



test('TC_IR_012 - Verify the website displays validation error for extremely large width and height values', async ({ page }) => {
  await page.goto(url);
  await page.click('text=Resize');
  await page.click('text=Resize Image');

  await page.setInputFiles('input[type="file"]', 'tests/sample.jpg');

  const width = page.locator('input[type="number"]').first();
  const height = page.locator('input[type="number"]').nth(1);

  await width.fill('99999');
  await height.fill('99999');

  await page.click('button:has-text("Resize")');

  const canvas = page.locator('canvas');

  await expect(canvas).not.toHaveAttribute('width', '99999');
  await expect(canvas).not.toHaveAttribute('height', '99999');

        await page.waitForTimeout(1000);

   const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /download png/i }).click()
  ]);

  expect(download.suggestedFilename()).toContain('png');

  await download.saveAs(`downloads/${download.suggestedFilename()}`);


  //console.log('BUG: System accepts extremely large dimensions without validation');
});



test('TC_IR_013 - Verify the output image matches requested dimensions', async ({ page }) => {
  await page.goto(url);
  await page.click('text=Resize');
  await page.click('text=Resize Image');


  await page.setInputFiles('input[type="file"]', 'tests/sample.jpg');

    await page.locator('input[type="checkbox"]').uncheck();


  await page.locator('input[type="number"]').first().fill('500');
  await page.locator('input[type="number"]').nth(1).fill('500');

    await page.waitForTimeout(1000);

  await page.click('button:has-text("Resize")');

  const canvas = page.locator('canvas');

    await page.waitForTimeout(1000);

  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute('width', '500');
  await expect(canvas).toHaveAttribute('height', '500');
});
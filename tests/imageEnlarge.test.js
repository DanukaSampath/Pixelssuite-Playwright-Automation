import { test, expect } from '@playwright/test';

test('TC_IE_001 - Verify that a valid JPG image can be uploaded successfully and preview is displayed', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');

  await page.click('text=Resize');
  await page.click('text=Image Enlarger');

  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles('tests/sample.jpg');

  await expect(page.locator('text=Preview')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
});



test('TC_IE_002 - Verify system behavior when no image is uploaded before processing', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');

  await page.click('text=Resize');
  await page.click('text=Image Enlarger');

  const uploadButton = page.locator('input[type="file"]');

  await expect(uploadButton).toBeVisible();
});


test('TC_IE_003 - Verify that an uploaded image can be enlarged successfully using the default scale value of 200%', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');

  await page.click('text=Resize');
  await page.click('text=Image Enlarger');

 await page.locator('input[type="file"]').setInputFiles('tests/tom.png');

const scaleSlider = page.locator('input[type="range"]');

await expect(scaleSlider).toBeVisible();
await expect(scaleSlider).toHaveValue('200');


const [download] = await Promise.all([
  page.waitForEvent('download', { timeout: 10000 }),
  page.getByRole('button', { name: /download png/i }).click()
]);

await download.saveAs(`downloads/${download.suggestedFilename()}`);
})


test('TC_IE_004 - Verify that an uploaded image can be enlarged successfully using a scale value of 400%', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');

  await page.click('text=Resize');
  await page.click('text=Image Enlarger');

  await page.locator('input[type="file"]').setInputFiles('tests/tom.png');

  const scaleSlider = page.locator('input[type="range"]');

  await expect(scaleSlider).toBeVisible();

  await scaleSlider.fill('400');
  await expect(scaleSlider).toHaveValue('400');

  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 10000 }),
    page.getByRole('button', { name: /download png/i }).click()
  ]);

  await download.saveAs(`downloads/${download.suggestedFilename()}`);
});



test('TC_IE_005 -Verify that an uploaded image can be enlarged successfully using the maximum supported scale value', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');

  await page.click('text=Resize');
  await page.click('text=Image Enlarger');

  await page.locator('input[type="file"]').setInputFiles('tests/tom.png');

  const scaleSlider = page.locator('input[type="range"]');

  await expect(scaleSlider).toBeVisible();

  await scaleSlider.fill('800');
  await expect(scaleSlider).toHaveValue('800');

  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 10000 }),
    page.getByRole('button', { name: /download png/i }).click()
  ]);

  await download.saveAs(`downloads/${download.suggestedFilename()}`);
});



//this one for the bug report
test('TC_IE_006 - Verify validation behavior when an unsupported file type is uploaded', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');

  await page.click('text=Resize');
  await page.click('text=Image Enlarger');

  await page.locator('input[type="file"]').setInputFiles(
    'tests/Lecture Notes -1.pdf'
  );

  await expect(
    page.getByText(/unsupported|invalid|file type|only jpg|only png/i)
  ).toBeVisible();
});




test('TC_IE_007 - Verify that the Clear function removes the uploaded image and resets the Image Enlarger state', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');
  await page.click('text=Resize');
  await page.click('text=Image Enlarger');

  await page.locator('input[type="file"]').setInputFiles('tests/sample.jpg');

  await expect(page.getByText(/preview/i)).toBeVisible();

    await page.waitForTimeout(1000); // slow step


  await page.click('button:has-text("Clear")');

    await page.waitForTimeout(1000); // slow step


  await expect(page.getByText(/no image yet/i)).toBeVisible();

  const canvas = page.locator('canvas');

    await page.waitForTimeout(1000); // slow step


  await expect(canvas).toHaveCount(1);

    await page.waitForTimeout(1000); // slow step


  await expect(canvas).toHaveAttribute('width', '0');
  await expect(canvas).toHaveAttribute('height', '0');
});


test('TC_IE_008 - Verify that a small image can be enlarged successfully using a high scale factor', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');
  await page.click('text=Resize');
  await page.click('text=Image Enlarger');

  await page.locator('input[type="file"]').setInputFiles('tests/small.png');

  const scaleSlider = page.locator('input[type="range"]');
  await scaleSlider.fill('600'); 

  await expect(scaleSlider).toHaveValue('600');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.click('button:has-text("Download PNG")')
  ]);

    expect(download.suggestedFilename()).toContain('png');


    await download.saveAs('downloads/file.png');

});


test('TC_IE_009 - Verify that drag-and-drop image upload functionality works correctly', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');

  await page.click('text=Resize');
  await page.click('text=Image Enlarger');

  const filePath = 'tests/enlarged (4).jpg';

  const dropZone = page.locator('.drop-zone');

  const buffer = await require('fs').promises.readFile(filePath);

  await dropZone.dispatchEvent('drop', {
    dataTransfer: {
      files: [
        new File([buffer], '3.jpg', {
          type: 'image/jpeg',
        }),
      ],
    },
  });

  await expect(page.getByText(/preview/i)).toBeVisible();
});


test('TC_IE_010 - Verify validation behavior when an image larger than the maximum supported file size is uploaded', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');
  await page.click('text=Resize');
  await page.click('text=Image Enlarger');

  const largeFilePath = 'tests/20mb.jpg';

  await page.setInputFiles('input[type="file"]', largeFilePath);

  const errorMessage = page.getByText(
    /max.*20mb|too large|file size exceeds|limit/i
  );

  await expect(errorMessage).toBeVisible();

  const downloadBtn = page.getByRole('button', { name: /download png/i });

  await expect(downloadBtn).not.toBeVisible();

  await expect(page.getByText(/preview/i)).not.toBeVisible();
});


test('TC_IE_011 - Verify that the scale control restricts invalid values outside the supported range', async ({ page }) => {
  await page.goto('https://www.pixelssuite.com/');
  await page.click('text=Resize');
  await page.click('text=Image Enlarger');

  await page.locator('input[type="file"]').setInputFiles('tests/sample.jpg');

  const scaleInput = page.locator('input[type="range"]');

  await scaleInput.fill('200');
  await expect(scaleInput).toHaveValue('200');

  await scaleInput.fill('abc');
  const value1 = await scaleInput.inputValue();
  expect(isNaN(Number(value1)) || value1 === '').toBeTruthy();

  await scaleInput.fill('0');
  const value2 = await scaleInput.inputValue();
  expect(value2 !== '0').toBeTruthy();
});

import { readFile } from 'node:fs/promises';
import { strFromU8, unzipSync } from 'fflate';
import { extractText, getDocumentProxy } from 'unpdf';
import { test, expect } from './resume-page';

const mustHave = [
  'Abhiyant Singh',
  'Senior QA Automation Engineer',
  'abhiyantsingh007@gmail.com',
  'SculptSoft',
  'Airopay',
  'OneClick IT Consultancy',
  'Chenoa Information Services',
  'Selenium',
  'Appium',
  'Playwright',
  'REST Assured',
];
const phoneNumber = /\+?\d(?:[\s-]?\d){9,}/;

test('the PDF downloads, has the right text and reads in order', async ({ resume, page }) => {
  await resume.open();
  const [download] = await Promise.all([page.waitForEvent('download'), resume.pdfLink.click()]);
  expect(download.suggestedFilename()).toBe('Abhiyant-Singh-QA-Resume.pdf');

  const pdf = await getDocumentProxy(new Uint8Array(await readFile(await download.path())));
  const { text, totalPages } = await extractText(pdf, { mergePages: true });
  expect(totalPages).toBe(2);
  for (const words of mustHave) expect(text).toContain(words);
  expect(text, 'no phone number in the file').not.toMatch(phoneNumber);

  // Screen readers and text tools read the text layer from top to bottom.
  const order = ['Abhiyant Singh', 'Summary', 'Experience', 'SculptSoft', 'Airopay', 'OneClick', 'Chenoa', 'Education'];
  const positions = order.map(words => text.indexOf(words));
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
});

test('the Word file downloads and has the right text', async ({ resume, page }) => {
  await resume.open();
  const [download] = await Promise.all([page.waitForEvent('download'), resume.wordLink.click()]);
  expect(download.suggestedFilename()).toBe('Abhiyant-Singh-QA-Resume.docx');

  const parts = unzipSync(new Uint8Array(await readFile(await download.path())));
  const text = strFromU8(parts['word/document.xml']).replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '');
  for (const words of mustHave) expect(text).toContain(words);
  expect(text, 'no phone number in the file').not.toMatch(phoneNumber);
});

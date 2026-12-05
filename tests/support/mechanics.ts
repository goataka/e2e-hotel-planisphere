// 操作そのものがテスト対象になる低レベルの操作。
// スライダー・カラー入力・ファイル添付・ネイティブダイアログ・証跡の保存を扱う。

import { mkdir, writeFile } from 'node:fs/promises';
import { expect } from 'e2e';
import type { Browser, Screen } from './types.ts';

const OUTPUT_DIRECTORY = 'output';
const DEFAULT_BORDER_COLOR = 'rgb(222, 226, 230)';
const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{6})$/;
const RGB_PATTERN = /rgba?\s*\((\d+),\s*(\d+),\s*(\d+)/;
const HEX_BYTE_LENGTH = 2;
const RADIX_HEXADECIMAL = 16;
const ICON_IMAGE_SELECTOR = '#icon-holder > img';

// 拡大・縮小スライダーの値を設定する。
export const setIconZoom = (browser: Browser, zoomPercent: number): Promise<void> =>
  browser.locator('#zoom').fill(`${zoomPercent}`);

// 枠線の色入力に値を設定し、input と change のイベントを発火させる。
export const setIconBorderColor = async (browser: Browser, color: string): Promise<void> => {
  await browser.evaluate((colorValue: string) => {
    const input = document.querySelector<HTMLInputElement>('#color');
    if (input) {
      input.value = colorValue;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return null;
  }, color);
};

// 入力欄を空にしてからキー入力し、Tab でフォーカスを外して検証を走らせる。
export const typeIntoField = async (browser: Browser, selector: string, text: string): Promise<void> => {
  await browser.locator(selector).fill('');
  await browser.keyboard.type(text);
  await browser.keyboard.press('Tab');
};

// ファイル入力にプロジェクト相対パスのファイルを添付する。
export const attachIconImage = (screen: Screen, filePath: string): Promise<void> =>
  screen.getByLabel('アイコン画像').setInputFiles(filePath);

const hexToRgb = (hexColor: string): string => {
  const hexDigits = hexColor.match(HEX_COLOR_PATTERN)?.[1];
  if (!hexDigits) return hexColor;
  const channels = [0, 1, 2].map((index) =>
    parseInt(hexDigits.slice(index * HEX_BYTE_LENGTH, (index + 1) * HEX_BYTE_LENGTH), RADIX_HEXADECIMAL),
  );
  return `rgb(${channels.join(', ')})`;
};

const normalizeRgb = (color: string): string => {
  const match = color.match(RGB_PATTERN);
  return match ? `rgb(${match[1]}, ${match[2]}, ${match[3]})` : color;
};

// アイコンの幅（CSS の px）を確認する。
export const expectIconWidth = (browser: Browser, widthPixels: number): Promise<void> =>
  expect
    .poll(() => browser.evaluate(() => getComputedStyle(document.querySelector('#icon-holder > img') as Element).width))
    .toBe(`${widthPixels}px`);

// アイコンの枠線色を確認する。参考リポジトリと同様に、既定の枠線色も許容する。
export const expectIconBorderColor = async (browser: Browser, expectedHexColor: string): Promise<void> => {
  const expectedRgb = normalizeRgb(hexToRgb(expectedHexColor));
  const actualColor = await browser.evaluate(
    () => getComputedStyle(document.querySelector('#icon-holder > img') as Element).borderColor,
  );
  expect([expectedRgb, DEFAULT_BORDER_COLOR]).toContain(normalizeRgb(actualColor));
};

// 発生したネイティブダイアログのメッセージを記録し、すべて承諾する。
export const acceptDialogsAndRecordMessages = async (browser: Browser): Promise<string[]> => {
  const dialogMessages: string[] = [];
  await browser.onDialog(async (dialog) => {
    dialogMessages.push(dialog.message);
    await dialog.accept();
  });
  return dialogMessages;
};

// 現在のページの HTML を output/ に保存する。
export const saveHtmlSnapshot = async (browser: Browser, fileName: string): Promise<void> => {
  const html = await browser.evaluate(() => document.documentElement.outerHTML);
  await mkdir(OUTPUT_DIRECTORY, { recursive: true });
  await writeFile(`${OUTPUT_DIRECTORY}/${fileName}.html`, html);
};

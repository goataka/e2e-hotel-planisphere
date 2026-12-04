// 宿泊予約の日付計算。ブラウザと同じローカル時刻を基準にする。

const TWO_DIGIT_LENGTH = 2;
const PAD_CHARACTER = '0';

export const dateAfterDays = (days: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

// 入力欄の形式（例：2026/12/05）。
export const toSlashFormat = (date: Date): string => {
  const year = `${date.getFullYear()}`;
  const month = `${date.getMonth() + 1}`.padStart(TWO_DIGIT_LENGTH, PAD_CHARACTER);
  const day = `${date.getDate()}`.padStart(TWO_DIGIT_LENGTH, PAD_CHARACTER);
  return `${year}/${month}/${day}`;
};

// 表示形式（例：2026年12月5日）。
export const toJapaneseFormat = (date: Date): string =>
  `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;

// 入力欄へ入れる日付（今日からの日数）。
export const slashDateAfterDays = (days: number): string => toSlashFormat(dateAfterDays(days));

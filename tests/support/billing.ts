// 宿泊料金の期待値計算。参考リポジトリの confirm.ts の料金ルールを移植する。

const SUNDAY = 0;
const FRIDAY = 5;
const SATURDAY = 6;

const ONE_NIGHT_WEEKDAY_YEN = 7_000;
const ONE_NIGHT_WEEKEND_YEN = 8_750;
const TWO_NIGHT_WEEKDAY_YEN = 92_000;
const TWO_NIGHT_FRIDAY_OR_SUNDAY_YEN = 102_000;
const TWO_NIGHT_SATURDAY_YEN = 112_000;

const YEN_LOCALE = 'en-US';

export const formatYen = (amount: number): string => amount.toLocaleString(YEN_LOCALE);

// 1泊の料金（土日は割高）。
export const oneNightTotalBillYen = (stayStart: Date): number => {
  const weekday = stayStart.getDay();
  const isWeekend = weekday === SATURDAY || weekday === SUNDAY;
  return isWeekend ? ONE_NIGHT_WEEKEND_YEN : ONE_NIGHT_WEEKDAY_YEN;
};

// 2泊の料金（土曜は最も高く、金曜と日曜はその次）。
export const twoNightTotalBillYen = (stayStart: Date): number => {
  const weekday = stayStart.getDay();
  if (weekday === SATURDAY) return TWO_NIGHT_SATURDAY_YEN;
  if (weekday === FRIDAY || weekday === SUNDAY) return TWO_NIGHT_FRIDAY_OR_SUNDAY_YEN;
  return TWO_NIGHT_WEEKDAY_YEN;
};

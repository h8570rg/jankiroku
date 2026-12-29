import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

dayjs.tz.setDefault("Asia/Tokyo");

/**
 * 対局日の表示。今年なら `M/D`、それ以外は `YYYY/M/D`。
 * サーバー（UTC）とブラウザで日付がずれないよう、日本時間に固定する。
 */
export function formatMatchDate(createdAt: string) {
  const date = dayjs(createdAt).tz();
  return date.format(date.year() === dayjs().tz().year() ? "M/D" : "YYYY/M/D");
}

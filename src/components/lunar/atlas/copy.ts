import type { Bi } from "@/lib/lunar/atlas/types";

export type View = "th" | "en" | "both";

const bi = (th: string, en: string): Bi => ({ th, en });

export function plain(t: Bi, view: View): string {
  if (view === "both") return `${t.th} / ${t.en}`;
  return t[view];
}

export const UI = {
  kicker: bi("แผนที่จิตจันทรา", "Lunar Mind Atlas"),
  title: bi("ห้องที่ตอบด้วยโลก ไม่ใช่ด้วยคะแนน", "A room that answers with a world, not a score"),
  lede: bi(
    "หัวใจ จิตใจ จิตวิญญาณ จิตตานุภาพ สี่ชั้นที่มีแกนกลางชื่อ Luna ถือไว้ด้วยกัน ทุกคำตอบเปลี่ยนห้องนี้ และไม่มีตัวเลขให้ใครตัดสิน",
    "Heart, mind, soul and spirit: four layers held by one core called Luna. Every answer changes this room, and there is no number for anyone to judge.",
  ),
  arriveSit: bi(
    "วันนี้นั่งอยู่กับอะไร เลือกกี่อย่างก็ได้ หรือไม่เลือกเลย",
    "What are you sitting with today? Pick several, or none.",
  ),
  arriveTide: bi("น้ำในใจตอนนี้อยู่ตรงไหน", "Where is the tide in you right now?"),
  tide: {
    high: bi("ขึ้นสูง", "High"),
    shore: bi("พอดีฝั่ง", "At the shore"),
    low: bi("ลงต่ำ", "Low"),
    unknown: bi("ไม่แน่ใจ", "Not sure"),
  },
  tideHint: {
    high: bi("พุ่ง ตั้งหลักยาก", "racing, hard to settle"),
    shore: bi("คิดและรู้สึกได้พร้อมกัน", "thinking and feeling at once"),
    low: bi("หนัก ชา อยู่ไกล", "heavy, numb, far away"),
    unknown: bi("ไม่ต้องรู้ก็ได้", "you don't have to know"),
  },
  begin: bi("เริ่มนั่ง", "Begin"),
  needTide: bi("เลือกระดับน้ำหนึ่งอย่างก่อนเริ่ม", "Choose one tide to begin"),
  private: bi(
    "ไม่มีคะแนน ไม่มีการวินิจฉัย ทุกอย่างอยู่ในเครื่องนี้เท่านั้น",
    "No score, no diagnosis. Everything stays on this device.",
  ),
  skip: bi("ข้าม", "Skip"),
  lantern: bi("ตะเกียง", "Lantern"),
  rest: bi("พัก", "Rest"),
  door: bi("ประตูคน", "Human door"),
  newVisit: bi("เริ่มการมาครั้งใหม่", "Start a new visit"),
  place: bi("วางไว้บนแผนที่", "Place it on the map"),
  cancel: bi("ยกเลิก", "Cancel"),
  wordsNote: bi("หนึ่งบรรทัด อยู่ในเครื่องนี้เท่านั้น", "One line, kept on this device only"),
  path: {
    regulate: bi("ประคอง", "Regulate"),
    relate: bi("อยู่ด้วย", "Relate"),
    reason: bi("คลี่", "Reason"),
    meaning: bi("ความหมาย", "Meaning"),
  },
  layers: {
    heart: bi("หัวใจ", "Heart"),
    mind: bi("จิตใจ", "Mind"),
    soul: bi("จิตวิญญาณ", "Soul"),
    spirit: bi("จิตตานุภาพ", "Spirit"),
    guard: bi("ผู้เฝ้าประตู", "Guard"),
  },
  channel: {
    heart: bi("ทะเลในหน้าต่าง และโคม", "The sea in the window, the lamp"),
    mind: bi("หมอก และถาดสองใบบนโต๊ะ", "The fog, two trays on the desk"),
    soul: bi("ดาว รอยทอง ต้นไม้ หลุมและเงา", "Stars, gold seams, the plant, holes and shadows"),
    spirit: bi("ดวงจันทร์", "The moon"),
  },
  star: bi("ดาวดวงนี้", "This star"),
  thisPlace: bi("ที่นี่บนแผนที่", "This place on the map"),
  close: bi("ปิด", "Close"),
  call: bi("โทรได้เลย ไม่ต้องตอบคำถามก่อน", "Call now. No questions first."),
  back: bi("กลับเข้าห้อง", "Back to the room"),
  doorAria: bi("ประตูคนจริง เปิดได้ทุกเมื่อ", "The human door, open any time"),
  roomAria: bi("ห้องจำลองที่สะท้อนสี่ชั้นของใจ", "A model room that mirrors four layers"),
  view: { th: bi("ไทย", "ไทย"), en: bi("EN", "EN"), both: bi("ไทย + EN", "TH + EN") },
  viewLabel: bi("ภาษาที่แสดง", "Display language"),
  reset: bi("ล้างห้องนี้", "Clear this room"),
  resetAsk: bi("ล้างทุกรอยบนแผนที่ในเครื่องนี้?", "Clear every mark on this device?"),
  resetYes: bi("ล้าง", "Clear"),
  resetNo: bi("เก็บไว้", "Keep"),
};

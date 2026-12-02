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
  reset: bi("ลบห้องนี้ออกจากเครื่อง", "Delete this room from this device"),
  resetAsk: bi(
    "ลบทุกรอย หลุม และเงาในเครื่องนี้? ย้อนกลับไม่ได้ ถ้าอยากเก็บไว้ ส่งออกก่อนได้",
    "Delete every mark, hole and shadow on this device? This can't be undone. Export first if you want to keep them.",
  ),
  resetYes: bi("ลบ", "Delete"),
  resetNo: bi("เก็บไว้", "Keep"),
  saved: bi("บันทึกในเบราว์เซอร์นี้แล้ว", "Saved in this browser"),
  saveFailed: bi(
    "บันทึกไม่สำเร็จ เบราว์เซอร์ไม่ยอมให้เก็บ (โหมดส่วนตัว พื้นที่เต็ม หรือปิดการเก็บข้อมูล) ถ้าปิดหน้านี้ รอยวันนี้จะหาย ส่งออกเก็บไว้ได้",
    "Not saved. This browser won't store it (private mode, full storage, or storage turned off). If you close this page, today's marks will be gone. You can export them.",
  ),
  cleared: bi("ลบห้องนี้ออกจากเครื่องแล้ว", "This room has been deleted from this device."),
  clearFailed: bi(
    "ลบจากเครื่องไม่สำเร็จ เบราว์เซอร์ไม่ยอมให้แก้ที่เก็บข้อมูล",
    "Could not delete from this device: the browser would not change its storage.",
  ),
  privacy: bi(
    "คำที่คุณเขียนในห้องนี้เก็บในเบราว์เซอร์นี้เท่านั้น (localStorage) ตัวห้องไม่ส่งคำของคุณไปที่ไหน",
    "What you write in this room stays in this browser only (localStorage). The room itself sends your words nowhere.",
  ),
  // Filled from what this page really loaded, so the line stays true on any host.
  loads: bi("หน้านี้โหลดไฟล์จาก {hosts}", "This page also loads files from {hosts}."),
  scripts: bi(
    "สคริปต์จาก {hosts} ทำงานอยู่บนหน้านี้ และอ่านสิ่งที่อยู่บนหน้านี้ได้",
    "A script from {hosts} runs on this page and can read what is on it.",
  ),
  exportBtn: bi("ส่งออกเป็นไฟล์", "Export to a file"),
  importBtn: bi("นำเข้าจากไฟล์", "Import from a file"),
  importAsk: bi(
    "ไฟล์นี้มี {marks} รอย และหลุมหรือเงา {places} แห่ง นำเข้าแทนที่ห้องในเครื่องนี้ไหม",
    "This file holds {marks} marks and {places} holes or shadows. Import it, replacing the room on this device?",
  ),
  importYes: bi("นำเข้า", "Import"),
  importNo: bi("ยกเลิก", "Cancel"),
  importBad: bi(
    "ไฟล์นี้อ่านไม่ได้ หรือไม่ใช่ห้อง Atlas ห้องเดิมยังอยู่ครบ",
    "This file can't be read, or isn't an Atlas room. Your room is unchanged.",
  ),
  imported: bi(
    "นำเข้าแล้ว ระดับน้ำและทางที่อยากไปต่อจะถามใหม่ตอนนี้",
    "Imported. The tide, and where you'd like to go, will be asked again now.",
  ),
};

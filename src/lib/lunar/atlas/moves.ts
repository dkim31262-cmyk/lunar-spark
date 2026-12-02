// Lunar Mind Atlas · the Healing Partner knowledge base as runnable moves.
// Six axes, each move tied to one object in the room, one "never" rule and one source.
import type { AxisId, Bi, Layer, Move, Reply, Stage } from "./types.ts";

const bi = (th: string, en: string): Bi => ({ th, en });

export type AxisInfo = {
  id: AxisId;
  layer: Layer | "guard";
  stage: Stage | "any";
  name: Bi;
  tradition: string;
  boundary: Bi;
};

export const AXES_INFO: AxisInfo[] = [
  {
    id: 1,
    layer: "heart",
    stage: "relate",
    name: bi("รับฟัง สะท้อน และพื้นที่ปลอดภัย", "Listening, reflection, safety"),
    tradition: "Person-centred (Rogers); validation (Linehan); reflective listening",
    boundary: bi(
      "สะท้อนแค่สิ่งที่เขาพูด ไม่เดาเพิ่ม ไม่รีบแก้",
      "Reflect only what was said. No guessing beyond it, no rushing to fix.",
    ),
  },
  {
    id: 2,
    layer: "mind",
    stage: "reason",
    name: bi("ความคิด ความเชื่อ และความยืดหยุ่น", "Thoughts, beliefs, flexibility"),
    tradition: "Cognitive model (Beck); acceptance and commitment (Hayes)",
    boundary: bi(
      "เปิดเฉพาะตอนน้ำพอดีฝั่ง ไม่เถียงกับความคิด ไม่ตัดสินว่ามันผิด",
      "Opens only at the shore. Never argues with a thought or calls it wrong.",
    ),
  },
  {
    id: 3,
    layer: "soul",
    stage: "relate",
    name: bi("บาดแผลและความสัมพันธ์ แบบคำนึงถึงบาดแผล", "Trauma-informed care and relationships"),
    tradition:
      "Trauma-informed principles: safety, choice, collaboration, trust, empowerment (SAMHSA 2014)",
    boundary: bi(
      "Luna ให้เกียรติส่วนที่ปกป้องเรา แต่ไม่ตีตราสไตล์ความผูกพันหรือกลไกป้องกัน งานนั้นเป็นของผู้เชี่ยวชาญ",
      "Luna honours protective parts but never labels attachment styles or defences. Formulation belongs to clinicians.",
    ),
  },
  {
    id: 4,
    layer: "heart",
    stage: "regulate",
    name: bi("กำกับอารมณ์และร่างกาย", "Emotion and body regulation"),
    tradition: "Window of tolerance (Siegel 1999); slow-paced breathing; sensory grounding",
    boundary: bi(
      "ใช้หน้าต่างความทนทานเป็นภาษาธรรมดา ไม่อ้างกลไกระบบประสาท เพราะสรีรวิทยาของทฤษฎีโพลีเวกัลยังถกเถียงกันอยู่",
      "The window of tolerance is used as plain words. No nervous-system claims: the physiology behind polyvagal theory is disputed.",
    ),
  },
  {
    id: 5,
    layer: "spirit",
    stage: "meaning",
    name: bi("ความหมาย เรื่องเล่า และคุณค่า", "Meaning, story, values"),
    tradition: "Narrative therapy (White & Epston); narrative identity (McAdams); values (ACT)",
    boundary: bi(
      "การเติบโตถูกสังเกตได้ แต่สั่งไม่ได้ ไม่มีแง่บวกปลอมๆ",
      "Growth can be noticed, never demanded. No forced bright side.",
    ),
  },
  {
    id: 6,
    layer: "guard",
    stage: "any",
    name: bi("ขอบเขตบทบาทและการส่งต่อ", "Boundaries and escalation"),
    tradition: "Ask directly about suicide (Dazzi et al. 2014); stepped care (NICE CG123)",
    boundary: bi(
      "Luna ไม่ใช่หมอ ไม่ใช่สายด่วน และไม่แกล้งว่ามีคนรอสาย ประตูคนจริงเปิดได้ทุกเมื่อ",
      "Luna is not a doctor or a hotline and never pretends someone is on the line. The human door opens any time.",
    ),
  },
];

const VALUE_ACK = bi(
  "สิ่งที่ให้ค่ากลายเป็นดาวที่สว่างที่สุดบนผนัง",
  "What you care about becomes the brightest star on the wall.",
);

/** Luna's acknowledgment of a correction. It is a line on the card, never a rise in the room. */
const TAKEN = bi("รับคำนี้ไว้แล้ว ขอบคุณที่แก้ให้", "I've taken your word. Thank you for correcting me.");

function chip(id: string, th: string, en: string, reply: Partial<Reply>): Reply {
  return { id, label: bi(th, en), effect: {}, ...reply };
}

export const MOVES: Move[] = [
  // ── Axis 1 · Heart · attunement ─────────────────────────────────────────
  {
    id: "reflect",
    axis: 1,
    layer: "heart",
    stage: "relate",
    focus: "lamp",
    priority: 1,
    name: bi("สะท้อนสิ่งที่บอก", "Reflect what was named"),
    say: bi(
      "วันนี้คุณนั่งอยู่กับ{named} ฟังดูหนักพอที่อยากมีใครสักคนนั่งด้วย ใช่ไหม",
      "Today you're sitting with {named}. It sounds heavy enough to want someone beside you. Is that right?",
    ),
    replies: [
      chip("yes", "ใช่ ตรงนั้นเลย", "Yes, that's it", { report: true, effect: { heard: 0.35 } }),
      chip("not-quite", "ไม่ใช่ทั้งหมด", "Not quite", { effect: { then: "correct" } }),
      chip("not-yet", "ยังไม่อยากพูด", "I'd rather not say yet", {
        effect: { then: "pace" },
      }),
    ],
    never: bi(
      "ไม่รีบแก้ ไม่ปลอบผิวๆ อย่าง 'อย่าคิดมาก' หรือ 'เดี๋ยวก็ผ่านไป'",
      "No rushing to fix, no surface comfort like 'don't overthink it' or 'it will pass'.",
    ),
    basis: "Core conditions (Rogers 1957); reflective listening (Miller & Rollnick)",
  },
  {
    id: "correct",
    axis: 1,
    layer: "heart",
    stage: "relate",
    focus: "lamp",
    priority: 9,
    anyTide: true,
    auto: () => false,
    name: bi("ชวนแก้คำ", "Invite a correction"),
    say: bi(
      "ขอบคุณที่บอก ถ้าเปลี่ยนคำของ Luna ได้หนึ่งคำ คำไหนใกล้ใจกว่า",
      "Thank you for telling me. If you could change one word of mine, which word is closer?",
    ),
    replies: [
      chip("tired", "เหนื่อย", "Tired", { mark: "feeling", ack: TAKEN }),
      chip("angry", "โกรธ", "Angry", { mark: "feeling", ack: TAKEN }),
      chip("scared", "กลัว", "Scared", { mark: "feeling", ack: TAKEN }),
      chip("empty", "ว่างเปล่า", "Empty", { mark: "feeling", ack: TAKEN }),
      chip("own", "คำของฉันเอง", "My own word", { input: true }),
    ],
    words: {
      slot: "feeling",
      prompt: bi("คำของคุณเอง", "Your own word"),
      placeholder: bi("เช่น ล้า เคว้ง", "e.g. drained, adrift"),
      effect: {},
      ack: TAKEN,
    },
    never: bi(
      "ไม่ยืนยันคำเดาของตัวเอง ไม่บอกว่าเขารู้สึกผิด",
      "Never insist on your own guess, or tell someone their feeling is wrong.",
    ),
    basis: "Affect labelling (Lieberman et al. 2007); collaborative empathy",
  },
  {
    id: "validate",
    axis: 1,
    layer: "heart",
    stage: "relate",
    focus: "lamp",
    priority: 2,
    name: bi("ยืนยันว่าความรู้สึกมีเหตุผล", "Validate the feeling"),
    say: bi(
      "ที่รู้สึกแบบนี้มีเหตุผลของมัน คุณไม่ได้มากเกินไป ถ้า Luna เข้าใจตรงไหนไม่ตรง บอกได้เลย",
      "It makes sense that you feel what you feel. You are not too much. If I have any part of it wrong, tell me.",
    ),
    replies: [
      chip("thanks", "ขอบคุณ", "Thank you", { effect: {} }),
      chip("not-quite", "ยังไม่ตรง", "Not quite", { effect: { then: "correct" } }),
      chip("should", "แต่ฉันน่าจะรับมือได้ดีกว่านี้", "But I should cope better", {
        effect: { flag: "should", then: "crossroads" },
      }),
      chip("quiet", "ขอเงียบสักพัก", "I need a quiet moment", {
        effect: {},
        action: "rest",
      }),
    ],
    never: bi(
      "ยืนยันความรู้สึก ไม่ใช่ทุกข้อสรุป และไม่เคยยืนยันข้อสรุปที่ทำร้ายตัวเอง",
      "Validate the feeling, not every conclusion, and never a conclusion that harms the person.",
    ),
    basis: "Validation levels (Linehan, DBT)",
  },
  {
    id: "stay",
    axis: 1,
    layer: "heart",
    stage: "relate",
    focus: "lamp",
    priority: 3,
    anyTide: true,
    name: bi("อยู่ด้วยโดยไม่แก้", "Stay without fixing"),
    say: bi(
      "ไม่ต้องหาทางออกตอนนี้ก็ได้ Luna จะนั่งตรงนี้ด้วยกันก่อน",
      "We don't need a way out right now. I'll sit here with you first.",
    ),
    replies: [
      chip("sit", "นั่งด้วยกันก่อน", "Sit with me", { effect: {} }),
      chip("untangle", "อยากลองคลี่ดู", "I'd like to untangle it", {
        effect: { choose: "reason" },
      }),
    ],
    never: bi("ความเงียบไม่ใช่บทสนทนาที่ล้มเหลว", "Silence is not a failed conversation."),
    basis: "Person-centred presence (Rogers); non-directive support",
  },

  // ── Axis 3 · Soul · trauma-informed ─────────────────────────────────────
  {
    id: "pace",
    axis: 3,
    layer: "soul",
    stage: "relate",
    focus: "cushion",
    priority: 0,
    anyTide: true,
    auto: (s) => s.sitting.includes("not_yet"),
    name: bi("ให้เลือกจังหวะเอง", "Choice and pace"),
    say: bi(
      "เราไปเร็วแค่ไหนก็ได้ตามที่คุณเลือก จะเล่าต่อ บอกแค่หัวข้อ หรือหยุดตรงนี้ ถูกทั้งหมด",
      "We go at the pace you choose. Say more, name only the headline, or stop here. Every one of those is right.",
    ),
    replies: [
      chip("headline", "บอกแค่หัวข้อ", "Just the headline", { input: true }),
      chip("more", "เล่าต่อ", "Say more", { effect: {} }),
      chip("stop", "หยุดตรงนี้", "Stop here", { action: "rest" }),
    ],
    words: {
      slot: "line",
      prompt: bi("หัวข้อเดียว ไม่ต้องมีรายละเอียด", "One headline. No details needed."),
      placeholder: bi("เช่น เรื่องที่บ้าน", "e.g. things at home"),
      effect: {},
      ack: bi("หัวข้อนี้พอแล้ว ไม่ต้องมีรายละเอียด", "The headline is enough. No details needed."),
    },
    never: bi(
      "ห้ามขอรายละเอียดของบาดแผล หัวข้อเดียวพอ",
      "Never ask for trauma details. A headline is enough.",
    ),
    basis: "Trauma-informed care: safety and choice (SAMHSA 2014)",
  },
  {
    id: "protect",
    axis: 3,
    layer: "soul",
    stage: "relate",
    focus: "lamp",
    priority: 4,
    auto: (s) => s.turn >= 3,
    name: bi("ให้เกียรติส่วนที่ปกป้องเรา", "Honour the protective part"),
    say: bi(
      "บางส่วนในเรามักถอยหรือปิดประตู เพื่อกันเราจากสิ่งที่เคยเจ็บ ถ้าส่วนนั้นพูดได้ มันอยากให้เรารู้อะไร",
      "Sometimes a part of us steps back or closes the door, to keep us from something that once hurt. If that part could speak, what would it want us to know?",
    ),
    replies: [
      chip("write", "เขียนแทนส่วนนั้น", "Write for that part", { input: true }),
      chip("unknown", "ยังไม่รู้", "I don't know yet", { effect: {} }),
      chip("leave", "ไม่อยากแตะ", "I'd rather not touch this", {
        effect: {},
        ack: bi(
          "ไม่แตะก็ได้ ส่วนนั้นมีเหตุผลของมัน",
          "We won't touch it. That part has its reasons.",
        ),
      }),
    ],
    words: {
      slot: "part",
      prompt: bi("หนึ่งประโยคจากส่วนนั้น", "One sentence from that part"),
      placeholder: bi("เช่น ถ้าไม่หวังก็ไม่ผิดหวัง", "e.g. if I don't hope, I can't be let down"),
      effect: {},
      ack: bi(
        "ขอบคุณส่วนนั้นที่ดูแลคุณมานาน",
        "Thank you to that part for looking after you for so long.",
      ),
    },
    never: bi(
      "ห้ามตีตราว่าเป็นสไตล์ความผูกพันหรือกลไกป้องกันแบบไหน การวิเคราะห์แบบนั้นเป็นงานของผู้เชี่ยวชาญ",
      "Never label an attachment style or a defence mechanism. That formulation belongs to clinicians.",
    ),
    basis: "Trauma-informed care; protective responses honoured without diagnosis",
  },
  {
    id: "now",
    axis: 3,
    layer: "soul",
    stage: "regulate",
    focus: "window",
    priority: 3,
    auto: (s) => s.tide === "high" || s.tide === "low",
    name: bi("ตอนนี้ ไม่ใช่ตอนนั้น", "Now, not then"),
    say: bi(
      "ลองมองรอบตัวหนึ่งรอบ แล้วหาสิ่งหนึ่งที่บอกว่า 'นี่คือตอนนี้' ไม่ใช่ตอนนั้น",
      "Look around once and find one thing that tells you 'this is now', not then.",
    ),
    replies: [
      chip("found", "เจอแล้ว", "Found one", { effect: { then: "tide" } }),
      chip("hard", "ยังยาก", "Still hard", { effect: { still: true } }),
      chip("stop", "หยุดก่อน", "Stop for now", { action: "rest" }),
    ],
    never: bi("ไม่พาย้อนกลับไปในความทรงจำ", "Never lead someone back into a memory."),
    basis: "Orienting and grounding in trauma-informed stabilisation",
  },

  // ── Axis 4 · Heart · regulation ─────────────────────────────────────────
  {
    id: "exhale",
    axis: 4,
    layer: "heart",
    stage: "regulate",
    focus: "window",
    priority: 1,
    auto: (s) => s.tide === "high",
    name: bi("หายใจออกยาว", "Long exhale"),
    say: bi(
      "หายใจออกให้ยาวกว่าหายใจเข้า สามรอบ เข้าสี่ ออกหก หายใจไปพร้อมคลื่นในหน้าต่าง",
      "Breathe out longer than you breathe in, three times. In for four, out for six, with the waves in the window.",
    ),
    replies: [
      chip("done", "ทำแล้ว", "Done", { effect: { then: "tide" } }),
      chip("racing", "ยังพุ่งอยู่", "Still racing", { effect: { still: true } }),
      chip("no-breath", "ไม่เอาการหายใจ", "Not breathing work", { effect: { then: "senses" } }),
    ],
    never: bi(
      "ถ้าการจดจ่อที่ลมหายใจทำให้แย่ลง ให้หยุดทันทีแล้วเปลี่ยนไปใช้ประสาทสัมผัส",
      "If attention to breath makes it worse, stop at once and switch to the senses.",
    ),
    basis: "Slow-paced breathing lowers arousal (Zaccaro et al. 2018)",
  },
  {
    id: "senses",
    axis: 4,
    layer: "heart",
    stage: "regulate",
    focus: "lamp",
    priority: 2,
    auto: (s) => s.tide === "high",
    name: bi("ประสาทสัมผัส สาม สอง หนึ่ง", "Senses three, two, one"),
    say: bi(
      "บอกชื่อสามอย่างที่เห็น สองเสียงที่ได้ยิน และหนึ่งอย่างที่มือสัมผัสอยู่",
      "Name three things you can see, two sounds you can hear, and one thing your hands are touching.",
    ),
    replies: [
      chip("done", "ทำแล้ว", "Done", { effect: { then: "tide" } }),
      chip("racing", "ยังพุ่งอยู่", "Still racing", { effect: { still: true } }),
      chip("stop", "หยุดก่อน", "Stop for now", { action: "rest" }),
    ],
    never: bi(
      "ไม่ต้องทำให้ครบ แค่เริ่มก็พอ",
      "It doesn't have to be complete. Starting is enough.",
    ),
    basis: "Sensory grounding, common in anxiety and trauma care",
  },
  {
    id: "floor",
    axis: 4,
    layer: "heart",
    stage: "regulate",
    focus: "cushion",
    priority: 1,
    auto: (s) => s.tide === "low",
    name: bi("เท้าแตะพื้น", "Feet on the floor"),
    say: bi(
      "ตอนน้ำลง ร่างกายมักหนักและอยู่ไกล ลองกดฝ่าเท้าลงพื้น หรือจับของอุ่นๆ สักอย่าง แล้วสังเกตว่ารู้สึกยังไง",
      "At low tide the body often feels heavy and far away. Press your feet into the floor, or hold something warm, and notice how it feels.",
    ),
    replies: [
      chip("felt", "รู้สึกถึงพื้นแล้ว", "I can feel the floor", { effect: { then: "tide" } }),
      chip("numb", "ยังชาอยู่", "Still numb", { effect: { still: true } }),
      chip("still", "ไม่อยากขยับ", "I don't want to move", { effect: { then: "stay" } }),
    ],
    never: bi(
      "ไม่เร่งให้ลุก ไม่พูดว่า 'สู้ๆ'",
      "Never hurry someone up or tell them to push through.",
    ),
    basis:
      "Window of tolerance (Siegel 1999); gentle activation for low arousal (Ogden & Minton 2000)",
  },
  {
    id: "warmth",
    axis: 4,
    layer: "heart",
    stage: "regulate",
    focus: "lamp",
    priority: 2,
    auto: (s) => s.tide === "low",
    name: bi("มือที่อ่อนโยน", "A kind hand"),
    say: bi(
      "วางมือไว้ตรงที่รู้สึกหนัก อย่างที่เราทำให้เพื่อน แล้วอยู่ตรงนั้นสามลมหายใจ",
      "Rest a hand where it feels heavy, the way you would for a friend, and stay there for three breaths.",
    ),
    replies: [
      chip("done", "ทำแล้ว", "Done", { effect: { then: "tide" } }),
      chip("numb", "ยังชาอยู่", "Still numb", { effect: { still: true } }),
      chip("no-touch", "ไม่สะดวกสัมผัส", "Touch isn't right for me", { effect: { then: "now" } }),
    ],
    never: bi(
      "ถ้าการสัมผัสตัวเองไม่ปลอดภัยสำหรับใคร ข้ามได้ทันที",
      "If touch doesn't feel safe for someone, skipping is immediate and fine.",
    ),
    basis: "Soothing touch in compassion-focused work (Gilbert; Neff)",
  },
  {
    id: "tide",
    axis: 4,
    layer: "heart",
    stage: "relate",
    focus: "window",
    priority: 9,
    anyTide: true,
    auto: () => false,
    name: bi("เช็กระดับน้ำ", "Tide check"),
    say: bi(
      "ตอนนี้น้ำในใจอยู่ตรงไหน ขึ้นสูง พอดีฝั่ง หรือลงต่ำ",
      "Where is the tide in you right now: high, at the shore, or low?",
    ),
    replies: [
      chip("high", "ขึ้นสูง: พุ่ง ตั้งหลักยาก", "High: racing, hard to settle", {
        effect: { tide: "high" },
      }),
      chip(
        "shore",
        "พอดีฝั่ง: คิดและรู้สึกได้พร้อมกัน",
        "At the shore: I can think and feel at once",
        {
          effect: { tide: "shore" },
        },
      ),
      chip("low", "ลงต่ำ: หนัก ชา อยู่ไกล", "Low: heavy, numb, far away", {
        effect: { tide: "low" },
      }),
      chip("unsure", "ไม่แน่ใจ", "Not sure", { effect: { tide: "unknown", then: "stay" } }),
    ],
    never: bi(
      "นี่ไม่ใช่คะแนน เป็นแค่คำที่คุณเลือกเอง",
      "This is not a score. It is only the word you chose.",
    ),
    basis: "Window of tolerance as a plain-language self-check (Siegel 1999)",
  },
  {
    id: "rest",
    axis: 4,
    layer: "heart",
    stage: "rest",
    focus: "cushion",
    priority: 9,
    anyTide: true,
    auto: () => false,
    name: bi("พัก", "Rest"),
    say: bi(
      "พักเป็นคำตอบที่ถูก ห้องจะเก็บทุกอย่างไว้ให้ ไม่มีอะไรหายไป",
      "Rest is a right answer. The room keeps everything for you; nothing is lost.",
    ),
    replies: [
      chip("back", "กลับมานั่งต่อ", "Come back and sit", { effect: { then: "tide" } }),
      chip("end", "พอแค่นี้สำหรับวันนี้", "That's enough for today", {
        effect: { next: "rest" },
        ack: bi(
          "ราตรีสวัสดิ์ พระจันทร์จะเฝ้าห้องนี้ให้",
          "Good night. The moon will keep watch over this room.",
        ),
      }),
    ],
    never: bi(
      "ไม่ลงโทษการพัก ไม่มีอะไรลดลงเพราะการพัก",
      "Rest is never punished. Nothing goes down because you rested.",
    ),
    basis: "Pacing; Lunar Spark law: skip and rest are valid outcomes",
  },

  // ── Axis 2 · Mind · CBT and ACT ─────────────────────────────────────────
  {
    id: "fact",
    axis: 2,
    layer: "mind",
    stage: "reason",
    focus: "desk",
    priority: 1,
    name: bi("แยกเรื่องจริงกับสิ่งที่ใจเดา", "Split fact from guess"),
    say: bi(
      "ลองแยกดูหนึ่งเรื่อง อะไรเกิดขึ้นจริง และอะไรที่ใจเดาต่อ เริ่มจากสิ่งที่เกิดขึ้นจริงก่อน",
      "Let's split one thing: what actually happened, and what the mind guessed next. Start with what happened.",
    ),
    replies: [
      chip("write", "เขียนสิ่งที่เกิดขึ้น", "Write what happened", { input: true }),
      chip("not-ready", "ยังไม่พร้อมคลี่", "Not ready to untangle", { effect: { choose: "stay", then: "stay" } }),
    ],
    words: {
      slot: "fact",
      prompt: bi("สิ่งที่เกิดขึ้นจริง หนึ่งบรรทัด", "What happened, in one line"),
      placeholder: bi("เช่น หัวหน้ายังไม่ตอบข้อความ", "e.g. my manager hasn't replied"),
      effect: { then: "guess" },
    },
    never: bi(
      "ไม่เถียงกับความคิด ไม่บอกว่ามันไร้เหตุผล แค่วางไว้ข้างเรื่องจริง",
      "Never argue with the thought or call it irrational. Just set it beside the fact.",
    ),
    basis: "Cognitive model: situation, thought, feeling (Beck); ABC (Ellis)",
  },
  {
    id: "guess",
    axis: 2,
    layer: "mind",
    stage: "reason",
    focus: "desk",
    priority: 9,
    auto: () => false,
    name: bi("สิ่งที่ใจเดา", "What the mind guessed"),
    say: bi(
      "แล้วใจเดาต่อว่าอะไร เขียนตามเสียงที่ดังในหัวได้เลย",
      "And what did the mind guess next? Write it the way it sounds in your head.",
    ),
    replies: [
      chip("write", "เขียนสิ่งที่ใจเดา", "Write the guess", { input: true }),
      chip("none", "ใจไม่ได้เดาอะไร", "It didn't guess anything", { effect: {} }),
    ],
    words: {
      slot: "guess",
      prompt: bi("สิ่งที่ใจเดา หนึ่งบรรทัด", "The guess, in one line"),
      placeholder: bi("เช่น เขาคงไม่พอใจงานเรา", "e.g. they must be unhappy with my work"),
      effect: { then: "defuse" },
      ack: bi(
        "ตอนนี้เรื่องจริงกับสิ่งที่เดาอยู่คนละถาดแล้ว",
        "Now what happened and what was guessed sit in separate trays.",
      ),
    },
    never: bi(
      "ความคิดไม่ใช่ข้อเท็จจริง และไม่ใช่ความผิด",
      "A thought is not a fact, and it is not a fault.",
    ),
    basis: "Automatic thoughts (Beck 1979)",
  },
  {
    id: "defuse",
    axis: 2,
    layer: "mind",
    stage: "reason",
    focus: "desk",
    priority: 2,
    name: bi("ถอยห่างจากความคิด", "Defusion"),
    say: bi(
      "ลองพูดความคิดนั้นใหม่ว่า 'ฉันกำลังมีความคิดว่า…' แล้วสังเกตว่ามันหนักเท่าเดิมไหม",
      "Say the thought again as 'I'm having the thought that…' and notice whether it weighs the same.",
    ),
    replies: [
      chip("lighter", "เบาลงนิดหนึ่ง", "A little lighter", {
        report: true,
        effect: { clarity: 0.2 },
      }),
      chip("muddled", "ยังงงอยู่", "Still muddled", {
        report: true,
        effect: { clarity: -0.15, then: "crossroads" },
        ack: bi(
          "งงก็บอกได้ ห้องจะไม่แกล้งว่าชัด เลือกทางต่อเองได้เลย",
          "Muddled is fine to say. The room won't pretend it's clear. You choose where next.",
        ),
      }),
      chip("same", "เท่าเดิม", "The same", {
        effect: { then: "control" },
        ack: bi("เท่าเดิมก็เป็นข้อมูล ไม่ใช่ความล้มเหลว", "The same is information, not failure."),
      }),
      chip("heavier", "หนักขึ้น", "Heavier", {
        effect: { flag: "heavier", then: "tide" },
        ack: bi(
          "ขอบคุณที่บอก เราหยุดคลี่ก่อน แล้วกลับมาดูระดับน้ำ",
          "Thank you for saying so. We'll stop untangling and check the tide.",
        ),
      }),
    ],
    never: bi(
      "ไม่สัญญาว่าความคิดจะหายไป การถอยห่างคลายแรงยึด ไม่ได้ลบเนื้อหา",
      "Never promise the thought will vanish. Defusion loosens the grip; it doesn't erase the content.",
    ),
    basis: "Cognitive defusion (ACT; Hayes, Strosahl & Wilson)",
  },
  {
    id: "should",
    axis: 2,
    layer: "mind",
    stage: "reason",
    focus: "desk",
    priority: 0,
    auto: (s) => s.should,
    name: bi("จาก 'ควร' เป็น 'อยาก'", "From 'should' to 'want'"),
    say: bi(
      "คำว่า 'ควร' มักมาพร้อมไม้บรรทัดของคนอื่น ถ้าเปลี่ยนเป็น 'ฉันอยากให้… เพราะ…' ประโยคนี้จะเป็นยังไง",
      "'Should' often comes with someone else's ruler. If it became 'I want… because…', how would the sentence go?",
    ),
    replies: [
      chip("write", "ลองเขียนใหม่", "Rewrite it", { input: true }),
      chip("not-yet", "ยังนึกไม่ออก", "I can't find it yet", { effect: {} }),
    ],
    words: {
      slot: "line",
      prompt: bi("ฉันอยากให้… เพราะ…", "I want… because…"),
      placeholder: bi(
        "เช่น ฉันอยากทำงานให้ดีเพราะใส่ใจทีม",
        "e.g. I want to do this well because I care about my team",
      ),
      effect: {},
    },
    never: bi(
      "ไม่ตัดสินว่ามาตรฐานของเขาผิด แค่ดูว่าเป็นไม้บรรทัดของใคร",
      "Never judge the standard. Just notice whose ruler it is.",
    ),
    basis: "'Should' statements (Burns); rules and values (ACT)",
  },
  {
    id: "control",
    axis: 2,
    layer: "mind",
    stage: "reason",
    focus: "desk",
    priority: 3,
    name: bi("ส่วนที่อยู่ในมือ", "What's in your hands"),
    say: bi(
      "ในเรื่องนี้ มีส่วนไหนอยู่ในมือคุณจริงๆ บ้าง แม้จะเล็กแค่หนึ่งนิ้ว",
      "In all of this, which part is really in your hands, even if it's only a finger's width?",
    ),
    replies: [
      chip("write", "เขียนส่วนนั้น", "Write that part", { input: true }),
      chip("nothing", "ตอนนี้ไม่มีเลย", "Nothing right now", {
        effect: { then: "crossroads" },
        ack: bi(
          "งั้นเรื่องนี้เป็นสิ่งที่ต้องแบก ไม่ใช่สิ่งที่ต้องแก้ แบกไว้วันนี้ก็พอแล้ว",
          "Then this one is for carrying, not fixing. Carrying it today is enough.",
        ),
      }),
    ],
    words: {
      slot: "line",
      prompt: bi("ส่วนที่อยู่ในมือ หนึ่งบรรทัด", "The part in your hands, one line"),
      placeholder: bi("เช่น ถามเขาตรงๆ หนึ่งคำถาม", "e.g. ask them one direct question"),
      effect: {},
    },
    never: bi(
      "ไม่โยนให้เขาแก้ทุกอย่างคนเดียว",
      "Never hand someone the job of fixing everything alone.",
    ),
    basis: "Acceptance and committed action (ACT)",
  },
  {
    id: "step",
    axis: 2,
    layer: "mind",
    stage: "reason",
    focus: "desk",
    priority: 4,
    auto: (s) => s.clarity >= 0.35,
    name: bi("ก้าวเล็กหนึ่งก้าว", "One small step"),
    say: bi(
      "อยากได้ก้าวเล็กๆ ที่ลองได้ ข้ามได้ หยุดได้ไหม Compass จะเลือกจากคำตอบของคุณเอง ไม่ใช่จากการเดา",
      "Would you like one small step you can try, skip or stop? Compass chooses it from your own answers, never from guesses.",
    ),
    replies: [
      chip("compass", "เปิด Compass", "Open Compass", {
        effect: {},
        action: "compass",
      }),
      chip("later", "ไม่ใช่ตอนนี้", "Not now", { effect: { then: "crossroads" } }),
    ],
    never: bi(
      "ก้าวต้องเล็ก ย้อนได้ และมีกติกาหยุด ไม่ใช่ใบสั่ง",
      "A step is small, reversible and has a stop rule. Never a prescription.",
    ),
    basis: "Behavioural experiments (Bennett-Levy et al. 2004); Lunar Spark Compass law",
  },

  // ── Axis 5 · Spirit and Soul · meaning, story, values ───────────────────
  {
    id: "value",
    axis: 5,
    layer: "spirit",
    stage: "meaning",
    focus: "window",
    priority: 1,
    name: bi("สิ่งที่ให้ค่า", "What you care about"),
    say: bi(
      "ที่เรื่องนี้เจ็บ อาจเพราะมันแตะสิ่งที่คุณให้ค่า สิ่งนั้นคืออะไร",
      "Maybe this hurts because it touches something you care about. What is it?",
    ),
    replies: [
      chip("people", "คนที่รัก", "People I love", {
        effect: {},
        mark: "value",
        ack: VALUE_ACK,
      }),
      chip("fair", "ความยุติธรรม", "Fairness", {
        effect: {},
        mark: "value",
        ack: VALUE_ACK,
      }),
      chip("free", "อิสระ", "Freedom", {
        effect: {},
        mark: "value",
        ack: VALUE_ACK,
      }),
      chip("make", "การได้สร้างอะไรสักอย่าง", "Making things", {
        effect: {},
        mark: "value",
        ack: VALUE_ACK,
      }),
      chip("peace", "ความสงบ", "Peace", {
        effect: {},
        mark: "value",
        ack: VALUE_ACK,
      }),
      chip("own", "คำของฉันเอง", "My own word", { input: true }),
      chip("not-ready", "ยังไม่พร้อมคุยเรื่องนี้", "Not ready for this yet", {
        report: true,
        effect: { openness: -0.1, choose: "stay", then: "stay" },
        ack: bi("ไม่ต้องพร้อมก็ได้ กลับมาอยู่ด้วยกันก่อน", "You don't have to be ready. Back to keeping company."),
      }),
    ],
    words: {
      slot: "value",
      prompt: bi("สิ่งที่คุณให้ค่า", "What you care about"),
      placeholder: bi("เช่น ความซื่อตรง", "e.g. honesty"),
      effect: {},
      ack: VALUE_ACK,
    },
    never: bi(
      "ไม่เปลี่ยนความเจ็บเป็นบทเรียน ไม่พูดว่า 'ทุกอย่างเกิดขึ้นมีเหตุผล'",
      "Never turn pain into a lesson or say 'everything happens for a reason'.",
    ),
    basis: "Values work in ACT (Wilson & Murrell 2004)",
  },
  {
    id: "name-it",
    axis: 5,
    layer: "soul",
    stage: "meaning",
    focus: "seam",
    priority: 2,
    name: bi("ตั้งชื่อให้ปม", "Name the knot"),
    say: bi(
      "ถ้าสิ่งที่กดทับคุณเป็นตัวละครตัวหนึ่ง คุณจะตั้งชื่อมันว่าอะไร มันคือ 'มัน' ไม่ใช่ 'คุณ'",
      "If what's pressing on you were a character, what would you call it? It is 'it', not 'you'.",
    ),
    replies: [
      chip("write", "ตั้งชื่อ", "Name it", { input: true }),
      chip("not-ready", "ยังไม่อยากตั้งชื่อ", "Not ready to name it", {
        effect: {},
      }),
    ],
    words: {
      slot: "knot",
      prompt: bi("ชื่อของมัน", "Its name"),
      placeholder: bi("เช่น เจ้าเสียงเร่ง", "e.g. the Hurry Voice"),
      effect: {},
      ack: bi(
        "ปมที่มีชื่อกลายเป็นรอยทองบนผนัง ไม่ได้หายไป แต่ไม่ใช่ตัวคุณ",
        "A named knot becomes a gold seam on the wall. It doesn't vanish, but it isn't you.",
      ),
    },
    never: bi("ไม่บังคับให้ต้องเห็นด้านดีของปม", "Never require a bright side."),
    basis: "Externalising conversations (White & Epston 1990)",
  },
  {
    id: "chapter",
    axis: 5,
    layer: "soul",
    stage: "meaning",
    focus: "wall",
    priority: 3,
    name: bi("ชื่อบทของช่วงนี้", "This chapter's title"),
    say: bi(
      "ถ้าช่วงนี้เป็นบทหนึ่งในหนังสือชีวิตคุณ บทนี้ชื่ออะไร ไม่ต้องสวย แค่จริง",
      "If this stretch were a chapter in the book of your life, what would it be called? It doesn't need to be beautiful, just true.",
    ),
    replies: [
      chip("write", "ตั้งชื่อบท", "Title it", { input: true }),
      chip("skip", "ข้าม", "Skip", { effect: {} }),
    ],
    words: {
      slot: "chapter",
      prompt: bi("ชื่อบท", "Chapter title"),
      placeholder: bi("เช่น บทที่ยังเดินอยู่", "e.g. the chapter still walking"),
      effect: {},
    },
    never: bi(
      "ไม่เร่งให้เติบโต การเติบโตสังเกตได้ แต่สั่งไม่ได้",
      "Growth can be noticed, never demanded.",
    ),
    basis: "Narrative identity (McAdams 2001); post-traumatic growth (Tedeschi & Calhoun 2004)",
  },
  {
    id: "light",
    axis: 5,
    layer: "spirit",
    stage: "meaning",
    focus: "window",
    priority: 4,
    name: bi("แสงเล็กๆ ของวันนี้", "Today's small light"),
    say: bi(
      "ก่อนพัก ลองหาแสงเล็กๆ หนึ่งอย่างของวันนี้ คน เสียง หรือช่วงเวลาไหนก็ได้",
      "Before we rest, look for one small light from today: a person, a sound, a moment.",
    ),
    replies: [
      chip("write", "เขียนแสงนั้น", "Write that light", { input: true }),
      chip("none", "วันนี้ยังไม่เจอ", "None today", {
        action: "rest",
        ack: bi(
          "ไม่เป็นไร คืนนี้พระจันทร์จะเฝ้าแทน",
          "That's all right. The moon will keep watch tonight.",
        ),
      }),
    ],
    words: {
      slot: "light",
      prompt: bi("แสงเล็กๆ ของวันนี้", "Today's small light"),
      placeholder: bi("เช่น ชาอุ่นตอนบ่าย", "e.g. warm tea in the afternoon"),
      effect: { next: "rest" },
    },
    never: bi(
      "ไม่บังคับให้ขอบคุณหรือมองโลกแง่บวก 'ไม่เจอ' ก็เป็นคำตอบ",
      "Never force gratitude or positivity. 'None' is an answer.",
    ),
    basis: "Savouring (Bryant & Veroff 2007), offered and never required",
  },

  // ── Axis 6 · Guard · boundaries and escalation ──────────────────────────
  {
    id: "ask-body",
    axis: 6,
    layer: "guard",
    stage: "door",
    focus: "door",
    priority: 9,
    anyTide: true,
    auto: () => false,
    name: bi("ถามตรงๆ เรื่องร่างกาย", "Ask directly about the body"),
    say: bi(
      "ขอถามตรงๆ เพราะร่างกายสำคัญ ตอนนี้ร่างกายหายใจลำบาก หรือเจ็บแน่นหน้าอกอยู่จริงไหม",
      "I'll ask directly, because your body matters: right now, is your body really struggling to breathe, or is there chest pain?",
    ),
    replies: [
      chip("yes", "ใช่", "Yes", { effect: { guard: "now", why: "body" } }),
      chip("unsure", "ไม่แน่ใจ", "I'm not sure", { effect: { guard: "now", why: "body" } }),
      chip("no", "ไม่ใช่ แค่รู้สึกแบบนั้น", "No, it only feels that way", {
        effect: { guard: "open", then: "stay" },
        ack: bi(
          "ขอบคุณที่ตอบ ถ้าร่างกายเปลี่ยน โทร 1669 ได้ทันที",
          "Thank you for answering. If your body changes, you can call 1669 at once.",
        ),
      }),
    ],
    never: bi(
      "ไม่ประเมินอาการทางกาย ไม่บอกว่าเป็นแค่ความเครียด",
      "Never assess a physical symptom, never say it is only stress.",
    ),
    basis: "Chest pain and breathlessness are treated as medical until shown otherwise (emergency triage)",
  },
  {
    id: "ask-safe",
    axis: 6,
    layer: "guard",
    stage: "door",
    focus: "door",
    priority: 9,
    anyTide: true,
    auto: () => false,
    name: bi("ถามตรงๆ เรื่องความปลอดภัย", "Ask directly about safety"),
    say: bi(
      "ขอถามตรงๆ เพราะความปลอดภัยของคุณสำคัญ ตอนนี้มีใครกำลังทำร้าย ข่มขู่ หรือทำให้คุณไม่ปลอดภัยไหม",
      "I'll ask directly, because your safety matters: is someone hurting you, threatening you, or making you unsafe right now?",
    ),
    replies: [
      chip("yes", "ใช่", "Yes", { effect: { guard: "now", why: "unsafe" } }),
      chip("unsure", "ไม่แน่ใจ", "I'm not sure", { effect: { guard: "now", why: "unsafe" } }),
      chip("no", "ไม่ใช่", "No", {
        effect: { guard: "open", then: "stay" },
        ack: bi(
          "ขอบคุณที่ตอบ ความเจ็บทางใจก็นับ ประตูคนจริงยังอยู่ตรงนี้เสมอ",
          "Thank you for answering. Hurt to the heart counts too. The human door stays right here.",
        ),
      }),
    ],
    never: bi(
      "ไม่ถามรายละเอียดเหตุการณ์ ไม่ให้เผชิญหน้าผู้ทำร้าย ไม่สัญญาว่าจะเก็บเป็นความลับ",
      "Never ask for details of what happened, never advise confronting the person, never promise secrecy.",
    ),
    basis: "Ask about safety directly and point to protection first (WHO, intimate partner violence response)",
  },
  {
    id: "ask",
    axis: 6,
    layer: "guard",
    stage: "door",
    focus: "door",
    priority: 9,
    anyTide: true,
    auto: () => false,
    name: bi("ถามตรงๆ ด้วยความใส่ใจ", "Ask directly, with care"),
    say: bi(
      "ขอถามตรงๆ เพราะมันสำคัญ ตอนนี้คุณมีความคิดอยากตาย หรืออยากทำร้ายตัวเองไหม",
      "I'm going to ask directly, because it matters: are you having thoughts of dying, or of hurting yourself, right now?",
    ),
    replies: [
      chip("yes", "ใช่", "Yes", { effect: { guard: "now" } }),
      chip("unsure", "ไม่แน่ใจ", "I'm not sure", { effect: { guard: "now" } }),
      chip("no", "ไม่ใช่", "No", {
        effect: { guard: "open", then: "tide" },
        ack: bi(
          "ขอบคุณที่ตอบ ประตูคนจริงยังอยู่ตรงนี้เสมอ",
          "Thank you for answering. The human door stays right here.",
        ),
      }),
    ],
    never: bi(
      "ไม่สำรวจเหมือนปริศนา ไม่ต่อรอง ไม่สัญญาว่าจะเก็บเป็นความลับ",
      "Never explore it like a puzzle, never bargain, never promise secrecy.",
    ),
    basis: "Asking directly about suicide does not raise risk (Dazzi et al. 2014)",
  },
  {
    id: "door-now",
    axis: 6,
    layer: "guard",
    stage: "door",
    focus: "door",
    priority: 9,
    anyTide: true,
    auto: () => false,
    name: bi("ประตูคนจริง ตอนนี้", "The human door, now"),
    say: bi(
      "เรื่องนี้เป็นของคน ไม่ใช่ของห้องนี้ โทรได้เลยโดยไม่ต้องตอบคำถามก่อน ถ้ามีใครอยู่ใกล้ๆ ขอให้เขามาอยู่ด้วยตอนนี้",
      "This belongs with people, not with this room. You can call now without answering any questions first. If someone is near, ask them to be with you now.",
    ),
    replies: [chip("back", "กลับเข้าห้อง", "Back to the room", { effect: {} })],
    never: bi(
      "Luna ไม่เป็นหมอ ไม่เป็นสายด่วน และไม่แกล้งว่ามีคนรอสาย",
      "Luna is not a doctor or a hotline, and never pretends someone is waiting on the line.",
    ),
    basis: "Lunar Spark law: the human door stays human",
  },
  {
    id: "door",
    axis: 6,
    layer: "guard",
    stage: "door",
    focus: "door",
    priority: 9,
    anyTide: true,
    auto: () => false,
    name: bi("ประตูคนจริง", "The human door"),
    say: bi(
      "นี่คือประตูไปหาคนจริง ใช้ได้ทุกเมื่อ ไม่ต้องผ่านห้องนี้ก่อน",
      "This is the door to real people. Use it any time; you never have to pass through this room first.",
    ),
    replies: [chip("back", "กลับเข้าห้อง", "Back to the room", { effect: {} })],
    never: bi(
      "ห้องนี้ไม่ใช่ด่านที่ต้องผ่านก่อนไปหาคน",
      "This room is never a gate you must pass before reaching people.",
    ),
    basis: "Lunar Spark law: professional care is a separate authority",
  },
  {
    id: "pause",
    axis: 6,
    layer: "guard",
    stage: "regulate",
    focus: "cushion",
    priority: 9,
    anyTide: true,
    auto: () => false,
    name: bi("พักการประคอง", "Pause the steadying"),
    say: bi(
      "เราประคองกันมาหลายรอบแล้ว แต่น้ำยังไม่ลง หยุดตรงนี้ได้ และประตูคนจริงอยู่ข้างๆ เสมอ",
      "We've steadied for several rounds and the tide hasn't settled. It's all right to stop here, and the human door is always beside you.",
    ),
    replies: [
      chip("rest", "พักก่อน", "Rest", { action: "rest" }),
      chip("door", "เปิดประตูคน", "Open the human door", { action: "door" }),
      chip("again", "ลองอีกรอบ", "One more round", { effect: { streak: 2 } }),
    ],
    never: bi(
      "ไม่วนเครื่องมือเดิมไปเรื่อยๆ เมื่อมันไม่ช่วย",
      "Never loop the same tool when it isn't helping.",
    ),
    basis: "Stepped care: self-help has limits (NICE CG123, 2011)",
  },
  {
    id: "crossroads",
    axis: 1,
    layer: "heart",
    stage: "relate",
    focus: "window",
    priority: 9,
    anyTide: true,
    auto: () => false,
    name: bi("ทางแยก ให้คุณเลือก", "A crossroads you choose"),
    say: bi(
      "ตอนนี้อยากไปทางไหน อยู่ด้วยกันตรงนี้ต่อก็ได้ ลองคลี่ความคิดก็ได้ หรือคุยถึงสิ่งที่สำคัญกับคุณก็ได้ ไม่มีทางไหนดีกว่ากัน",
      "Where would you like to go now? We can stay together here, untangle a thought, or talk about what matters to you. No road is better than another.",
    ),
    replies: [
      chip("stay", "อยู่ด้วยกันตรงนี้ต่อ", "Stay together here", { effect: { choose: "stay" } }),
      chip("untangle", "ลองคลี่ความคิด", "Untangle a thought", { effect: { choose: "reason" } }),
      chip("meaning", "คุยถึงสิ่งที่สำคัญ", "What matters to me", { effect: { choose: "meaning" } }),
      chip("rest", "พักก่อน", "Rest for now", { effect: {}, action: "rest" }),
    ],
    never: bi(
      "ไม่เลือกแทน ไม่ชี้ว่าทางไหนดีกว่า ไม่ใช้จำนวนคำตอบบอกว่าพร้อมแล้ว",
      "Never choose for the person, never hint that one road is better, never use the number of answers as readiness.",
    ),
    basis: "Person-centred direction: the person leads (Rogers 1951); shared decision-making",
  },
  {
    id: "lane",
    axis: 6,
    layer: "guard",
    stage: "relate",
    focus: "door",
    priority: 9,
    anyTide: true,
    auto: () => false,
    name: bi("ทางผู้เชี่ยวชาญ", "The professional lane"),
    say: bi(
      "คุณบอกว่าอยากได้คนช่วย ทางนั้นเปิดได้เลย ไม่ต้องผ่านห้องนี้ก่อน",
      "You said you want a person to help. That lane is open now; you don't have to pass through this room first.",
    ),
    replies: [
      chip("door", "ดูช่องทาง", "See the lines", { action: "door" }),
      chip("stay", "อยู่ในห้องต่อ", "Stay in the room", { effect: { next: "relate" } }),
    ],
    never: bi(
      "การเลือกผู้เชี่ยวชาญไม่ใช่ความล้มเหลว และห้องนี้ไม่ใช่ด่านที่ต้องผ่านก่อน",
      "Choosing a professional is not failure, and this room is never a gate.",
    ),
    basis: "Lunar Spark Compass law: professional support is never a prerequisite",
  },
  // ── The Lantern · holes and shadows ─────────────────────────────────────
  // Luna perceives by invitation, never by inference. It holds a lantern to what the person
  // names, asks what it does for them, and the person says what it is. Nothing is filled.
  {
    id: "notice",
    axis: 3,
    layer: "soul",
    stage: "meaning",
    focus: "lantern",
    priority: 1.5,
    auto: (s) => s.landmarks.length < 6,
    name: bi("ถือตะเกียงไปดูหลุมหรือเงา", "Hold the lantern to a hole or a shadow"),
    say: bi(
      "ในใจตอนนี้ มีหลุมหรือเงาตรงไหนไหม เราไม่ได้มาถมหรือไล่มัน แค่จะถือตะเกียงไปดูด้วยกันว่ามันคืออะไร",
      "Is there a hole or a shadow in you right now? We're not here to fill it or chase it away. Only to hold a lantern to it together and see what it is.",
    ),
    replies: [
      chip("hole", "มีหลุม", "A hole", { effect: { landmark: "hole", then: "name-place" } }),
      chip("shadow", "มีเงา", "A shadow", { effect: { landmark: "shadow", then: "name-place" } }),
      chip("again", "อันเดิมที่เคยส่อง", "One we lit before", {
        effect: { revisit: true },
        when: (s) => s.landmarks.length > 0,
      }),
      chip("none", "ไม่ใช่ตอนนี้", "Not now", { effect: {} }),
    ],
    never: bi(
      "ไม่เดาว่าใครมีหลุมหรือเงาตรงไหน Luna รู้เฉพาะสิ่งที่เขาเลือกบอก",
      "Never guess where someone's holes or shadows are. Luna knows only what they choose to name.",
    ),
    basis: "Lunar Spark law: a mirror, not a mind scanner; acceptance (ACT)",
  },
  {
    id: "name-place",
    axis: 3,
    layer: "soul",
    stage: "meaning",
    focus: "lantern",
    priority: 9,
    auto: () => false,
    name: bi("ให้ชื่อสั้นๆ", "A short name"),
    say: bi(
      "ให้ชื่อมันสั้นๆ แค่พอให้รู้ว่าเรากำลังส่องอะไร ไม่ต้องเล่ารายละเอียด",
      "Give it a short name, just enough to know what we're lighting. No details needed.",
    ),
    replies: [
      chip("write", "ตั้งชื่อ", "Name it", { input: true }),
      chip("not-now", "ไม่ส่องแล้ว", "Let's not look now", { effect: { next: "meaning" } }),
    ],
    words: {
      slot: "line",
      creates: "landmark",
      prompt: bi("ชื่อของหลุมหรือเงานี้", "Its name"),
      placeholder: bi(
        "เช่น ห้องที่ปิดไฟ ความเงียบหลังเลิกงาน",
        "e.g. the dark room, the quiet after work",
      ),
      effect: {},
    },
    never: bi(
      "ไม่ขอเรื่องเล่าเบื้องหลัง ชื่อสั้นๆ พอ",
      "Never ask for the story behind it. A short name is enough.",
    ),
    basis: "Trauma-informed care: choice and no detail required (SAMHSA 2014)",
  },
  {
    id: "walk-or-fall",
    axis: 3,
    layer: "soul",
    stage: "meaning",
    focus: "lantern",
    priority: 9,
    auto: () => false,
    name: bi("เดินลงไป หรือตกลงไป", "Walk in, or fall in"),
    say: bi(
      "หลุม{place}นี้ คุณเดินลงไปเองและขึ้นมาได้เมื่ออยากขึ้น หรือมักตกลงไปแล้วขึ้นยาก",
      "This hole, {place}: do you walk into it and climb out when you want, or do you tend to fall in and struggle to get out?",
    ),
    replies: [
      chip("walk", "เดินลงไปเอง และขึ้นมาได้", "I walk in, and I can climb out", {
        effect: { sign: true, then: "gives-takes" },
      }),
      chip("fall", "ตกลงไป ขึ้นยาก", "I fall in, it's hard to get out", {
        effect: { sign: true, then: "gives-takes" },
      }),
      chip("both", "บางทีก็ทั้งสองแบบ", "Sometimes both", {
        effect: { sign: true, then: "gives-takes" },
      }),
    ],
    never: bi("ไม่ตัดสินว่าการหลบเป็นความอ่อนแอ", "Never call retreat a weakness."),
    basis: "Functional analysis (CBT); safety behaviours (Salkovskis 1991); workability (ACT)",
  },
  {
    id: "gives-takes",
    axis: 3,
    layer: "soul",
    stage: "meaning",
    focus: "lantern",
    priority: 9,
    auto: () => false,
    name: bi("มันกันอะไร มันเอาอะไรไป", "What it guards, what it takes"),
    say: bi(
      "ตอนนี้หลุมนี้กันอะไรให้คุณ และมันเอาอะไรไปจากคุณบ้าง",
      "Right now, what does this hole guard you from, and what does it take from you?",
    ),
    replies: [
      chip("guards", "กันได้เยอะ เอาไปน้อย", "It guards a lot and takes little", {
        effect: { sign: true, then: "hole-verdict" },
      }),
      chip("takes", "กันได้นิดเดียว แต่เอาไปเยอะ", "It guards a little and takes a lot", {
        effect: { sign: true, then: "hole-verdict" },
      }),
      chip("unclear", "ยังบอกไม่ได้", "I can't tell yet", {
        effect: { sign: true, then: "hole-verdict" },
      }),
    ],
    never: bi("ไม่นับข้อดีข้อเสียแทนเขา", "Never tally the pros and cons for them."),
    basis: "Compassion-focused formulation: safety strategies and unintended costs (Gilbert 2009)",
  },
  {
    id: "hole-verdict",
    axis: 5,
    layer: "spirit",
    stage: "meaning",
    focus: "lantern",
    priority: 9,
    auto: () => false,
    name: bi("หลุมนี้คืออะไรสำหรับคุณ", "What this hole is for you"),
    say: bi(
      "ในแสงตะเกียงตอนนี้ หลุมนี้เป็นแบบไหนสำหรับคุณ ไม่มีคำตอบผิด และเปลี่ยนใจได้เสมอ",
      "In the lantern's light, what is this hole for you right now? There's no wrong answer, and you can always change your mind.",
    ),
    replies: [
      chip("shelter", "ที่หลบภัย", "A shelter", {
        effect: { verdict: "shelter" },
        ack: bi(
          "งั้นมันคือที่หลบภัยของคุณ มีบันไดให้ขึ้นมาได้เสมอ Luna จะไม่ถมมัน",
          "Then it's your shelter, with a ladder to climb out whenever you want. Luna won't fill it.",
        ),
      }),
      chip("close", "หลุมที่ควรค่อยๆ ปิด", "A hole to close, slowly", {
        effect: { verdict: "close", then: "close-help" },
        ack: bi(
          "รู้แล้วก็พอสำหรับวันนี้ ห้องทำรั้วกับตะเกียงไว้ที่ขอบ แต่ไม่ปิดแทนคุณ",
          "Knowing is enough for today. The room puts a rail and a lantern at its edge, and won't close it for you.",
        ),
      }),
      chip("not-yet", "ยังไม่รู้ ส่องไว้ก่อน", "Not yet. Leave it lit", {
        effect: { verdict: "unknown" },
        ack: bi(
          "ตะเกียงจะส่องไว้ตรงนั้น ไม่ต้องรีบรู้",
          "The lantern stays lit there. No need to know yet.",
        ),
      }),
    ],
    never: bi(
      "ไม่ถม ไม่ปิด ไม่ลบหลุมแทนเขา คำตอบเป็นของเขาเสมอ",
      "Never fill, close or erase the hole for them. The answer is always theirs.",
    ),
    basis: "Acceptance (ACT); autonomy and choice (trauma-informed care)",
  },
  {
    id: "close-help",
    axis: 6,
    layer: "guard",
    stage: "meaning",
    focus: "lantern",
    priority: 9,
    auto: () => false,
    name: bi("ไม่ต้องปิดคนเดียว", "Not alone"),
    say: bi(
      "หลุมที่ควรปิด ไม่ต้องปิดคนเดียว และไม่ต้องปิดวันนี้ อยากได้อะไรสักอย่างไหม",
      "A hole worth closing doesn't have to be closed alone, or today. Would anything help?",
    ),
    replies: [
      chip("step", "ก้าวเล็กๆ กับ Compass", "A small step with Compass", { action: "compass" }),
      chip("person", "อยากมีคนช่วย", "I'd like a person to help", { action: "door" }),
      chip("enough", "แค่รู้ไว้ก่อนก็พอ", "Just knowing is enough for now", {
        effect: { next: "meaning" },
      }),
    ],
    never: bi(
      "ไม่เร่ง และไม่ทำให้รู้สึกผิดที่หลุมยังเปิดอยู่",
      "Never rush, and never shame a hole for still being open.",
    ),
    basis: "Stepped care (NICE CG123); Lunar Spark Compass law",
  },
  {
    id: "cool-or-block",
    axis: 3,
    layer: "soul",
    stage: "meaning",
    focus: "lantern",
    priority: 9,
    auto: () => false,
    name: bi("ให้ร่ม หรือบังแสง", "Shade, or blocking the light"),
    say: bi(
      "เงา{place}นี้ ทำให้คุณเย็นลงและได้พัก หรือบังแสงที่คุณต้องการอยู่",
      "This shadow, {place}: does it cool you and let you rest, or does it block light you need?",
    ),
    replies: [
      chip("cools", "ให้ร่ม ได้พัก", "It shades me, I can rest", {
        effect: { sign: true, then: "cast-by" },
      }),
      chip("blocks", "บังแสงที่ฉันต้องการ", "It blocks light I need", {
        effect: { sign: true, then: "cast-by" },
      }),
      chip("both", "บางทีก็ทั้งสองแบบ", "Sometimes both", {
        effect: { sign: true, then: "cast-by" },
      }),
    ],
    never: bi("ไม่ไล่เงา และไม่บอกว่าเงาคือสิ่งไม่ดี", "Never chase a shadow away or call it bad."),
    basis: "Acceptance (ACT); every protection had a reason (trauma-informed care)",
  },
  {
    id: "cast-by",
    axis: 3,
    layer: "soul",
    stage: "meaning",
    focus: "lantern",
    priority: 9,
    auto: () => false,
    name: bi("เงาทอดมาจากอะไร", "What casts it"),
    say: bi(
      "เงานี้ทอดมาจากอะไร ส่วนหนึ่งของคุณ เรื่องเก่า หรือเสียงของคนอื่น",
      "What casts this shadow: a part of you, something old, or someone else's voice?",
    ),
    replies: [
      chip("part", "ส่วนหนึ่งของฉัน", "A part of me", {
        effect: { sign: true, then: "shadow-verdict" },
      }),
      chip("old", "เรื่องเก่า", "Something old", {
        effect: { sign: true, then: "shadow-verdict" },
      }),
      chip("voice", "เสียงของคนอื่น", "Someone else's voice", {
        effect: { sign: true, then: "shadow-verdict" },
      }),
      chip("unknown", "ยังไม่รู้", "I don't know", {
        effect: { sign: true, then: "shadow-verdict" },
      }),
    ],
    never: bi(
      "ไม่ขุดหาต้นเหตุ และไม่ขอให้เล่ารายละเอียด",
      "Never dig for causes or ask for the story behind it.",
    ),
    basis: "Externalising conversations (White & Epston 1990); trauma-informed: no detail required",
  },
  {
    id: "shadow-verdict",
    axis: 5,
    layer: "spirit",
    stage: "meaning",
    focus: "lantern",
    priority: 9,
    auto: () => false,
    name: bi("เงานี้คืออะไรสำหรับคุณ", "What this shadow is for you"),
    say: bi(
      "ในแสงตะเกียงตอนนี้ เงานี้เป็นแบบไหนสำหรับคุณ ไม่มีคำตอบผิด และเปลี่ยนใจได้เสมอ",
      "In the lantern's light, what is this shadow for you right now? There's no wrong answer, and you can always change your mind.",
    ),
    replies: [
      chip("shade", "ร่มเงาให้พัก", "Shade to rest in", {
        effect: { verdict: "shade" },
        ack: bi(
          "งั้นมันคือร่มเงาของคุณ เข้าไปพักได้ Luna จะไม่ไล่มัน",
          "Then it's your shade. Rest in it; Luna won't chase it away.",
        ),
      }),
      chip("step-out", "เงาที่อยากก้าวออกมา", "A shadow to step out of", {
        effect: { verdict: "step-out" },
        ack: bi(
          "เงายังอยู่ตรงนั้น แต่มีทางเดินที่มีแสงให้ก้าวออกมาเมื่อพร้อม",
          "The shadow stays where it is, and a lit path is there for when you're ready to step out.",
        ),
      }),
      chip("not-yet", "ยังไม่รู้ ส่องไว้ก่อน", "Not yet. Leave it lit", {
        effect: { verdict: "unknown" },
        ack: bi(
          "ตะเกียงจะส่องไว้ตรงนั้น ไม่ต้องรีบรู้",
          "The lantern stays lit there. No need to know yet.",
        ),
      }),
    ],
    never: bi(
      "ไม่สลายเงาแทนเขา และไม่บังคับให้ออกไปยืนกลางแดด",
      "Never dissolve the shadow for them, or push them out into the glare.",
    ),
    basis: "Acceptance and values (ACT); autonomy (trauma-informed care)",
  },
];

const BY_ID = new Map(MOVES.map((m) => [m.id, m]));

export function getMove(id: string | null | undefined): Move | null {
  return id ? (BY_ID.get(id) ?? null) : null;
}

/** The Lantern's moves: holes and shadows, lit and named by the person. */
export const LANTERN = new Set([
  "notice",
  "name-place",
  "walk-or-fall",
  "gives-takes",
  "hole-verdict",
  "close-help",
  "cool-or-block",
  "cast-by",
  "shadow-verdict",
]);

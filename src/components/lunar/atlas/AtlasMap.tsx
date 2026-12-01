import { AXES_INFO, MOVES } from "@/lib/lunar/atlas/moves";
import type { Bi } from "@/lib/lunar/atlas/types";
import { plain, UI, type View } from "./copy";
import { Tx } from "./Tx";

const bi = (th: string, en: string): Bi => ({ th, en });

const LAW: { key: string; title: Bi; body: Bi }[] = [
  {
    key: "guard",
    title: bi("ผู้เฝ้าประตูมาก่อนเสมอ", "The guard always comes first"),
    body: bi(
      "คำที่มีอันตรายเปิดประตูคนทันที และไม่กลายเป็นดาวบนผนัง คำที่กำกวมได้คำถามตรงๆ หนึ่งข้อ",
      "Words that carry danger open the human door at once and never become stars. Ambiguous words get one direct question.",
    ),
  },
  {
    key: "regulate",
    title: bi("ประคองก่อน", "Regulate first"),
    body: bi(
      "ถ้าน้ำขึ้นสูงหรือลงต่ำ ห้องจะประคองก่อน ไม่ชวนคิดวิเคราะห์",
      "At high or low tide the room steadies first and never asks you to analyse.",
    ),
  },
  {
    key: "relate",
    title: bi("แล้วจึงอยู่ด้วย", "Then relate"),
    body: bi(
      "สะท้อนและยืนยันความรู้สึก จนรู้สึกว่ามีคนฟัง",
      "Reflect and validate until there is a sense of being heard.",
    ),
  },
  {
    key: "reason",
    title: bi("แล้วจึงคลี่", "Then reason"),
    body: bi(
      "เมื่อน้ำพอดีฝั่งเท่านั้น แยกเรื่องจริงกับสิ่งที่ใจเดา และถอยห่างจากความคิด",
      "Only at the shore: split what happened from what was guessed, and step back from the thought.",
    ),
  },
  {
    key: "meaning",
    title: bi("สุดท้ายคือความหมาย", "Meaning comes last"),
    body: bi(
      "คุณค่าและเรื่องเล่า โดยไม่บังคับให้มองด้านดี",
      "Values and story, with no forced bright side.",
    ),
  },
];

const LAYER_ROWS: { layer: keyof typeof UI.layers; axes: string; holds: Bi; shows: Bi }[] = [
  {
    layer: "heart",
    axes: "1 · 4",
    holds: bi(
      "ระดับน้ำที่คุณบอกเอง และความรู้สึกว่ามีคนฟัง",
      "The tide you name, and the sense of being heard",
    ),
    shows: bi("ทะเลในหน้าต่าง และความอุ่นของโคม", "The sea in the window and the lamp's warmth"),
  },
  {
    layer: "mind",
    axes: "2",
    holds: bi(
      "ความชัดระหว่างเรื่องจริงกับสิ่งที่เดา",
      "Clarity between what happened and what was guessed",
    ),
    shows: bi("หมอกในห้อง และถาดสองใบบนโต๊ะ", "The fog, and two trays on the desk"),
  },
  {
    layer: "soul",
    axes: "3 · 5",
    holds: bi("คำของคุณเองที่เก็บไว้ข้ามวัน", "Your own words, kept across visits"),
    shows: bi(
      "ดาวบนผนัง รอยทอง และต้นไม้ที่โตขึ้น",
      "Stars on the wall, gold seams, a growing plant",
    ),
  },
  {
    layer: "spirit",
    axes: "5",
    holds: bi("สิ่งที่ให้ค่า และแสงเล็กๆ ของวัน", "What you value and the day's small lights"),
    shows: bi("เฟสของดวงจันทร์ ที่ไม่เคยมืดสนิท", "The moon's phase, never fully dark"),
  },
  {
    layer: "guard",
    axes: "6",
    holds: bi("สัญญาณอันตราย และการวนซ้ำ", "Danger signals and loops"),
    shows: bi("ประตูคนจริงที่สว่างขึ้น", "The human door, lit"),
  },
];

const REFUSALS: Bi[] = [
  bi(
    "กระจก ไม่ใช่คะแนน ห้องแสดงเป็นคำและภาพ ไม่มีตัวเลขให้ตัดสิน",
    "A mirror, not a score. The room shows words and pictures, never a number to judge.",
  ),
  bi(
    "ไม่ลงโทษ การพัก การข้าม และคำว่า 'หนักขึ้น' ไม่ทำให้อะไรลดลง",
    "No punishment. Rest, skipping and 'heavier' never make anything go down.",
  ),
  bi(
    "ไม่วินิจฉัย ไม่ตีตราสไตล์ความผูกพัน ไม่อ้างกลไกระบบประสาท",
    "No diagnosis, no attachment labels, no nervous-system claims.",
  ),
  bi(
    "ประตูคนจริงเปิดได้ทุกเมื่อ ห้องนี้ไม่ใช่ด่านที่ต้องผ่าน",
    "The human door opens any time. This room is never a gate.",
  ),
  bi(
    "อยู่ในเครื่องนี้เท่านั้น คำของคุณไม่ถูกส่งไปไหน",
    "Private to this device. Your words are not sent anywhere.",
  ),
  bi(
    "นี่คืออุปมาที่ใช้สร้างระบบ ไม่ใช่คำอ้างว่า AI มีหัวใจ Luna ไม่ได้รู้สึกเอง",
    "This is a metaphor to build with, not a claim that an AI has a heart. Luna does not feel.",
  ),
];

export function AtlasMap({ view }: { view: View }) {
  return (
    <section className="atl-map" aria-labelledby="atl-map-title">
      <div className="atl-wrap">
        <div className="atl-map-head">
          <h2 id="atl-map-title">
            <Tx
              t={bi("หกแกน สี่ชั้น หนึ่งแกนกลาง", "Six axes, four layers, one core")}
              view={view}
            />
          </h2>
          <p className="atl-lede">
            <Tx
              t={bi(
                "Luna ถือสัญญาณสี่ชนิดให้สมดุล แล้วตอบด้วยการเปลี่ยนห้อง ทุกท่าทีมาจากแนวทางที่มีหลักฐานรองรับ และทุกท่าทีมีสิ่งที่ห้ามทำกำกับไว้",
                "Luna holds four kinds of signal in balance and answers by changing the room. Every move comes from an evidence-informed practice and carries one thing it must never do.",
              )}
              view={view}
            />
          </p>
        </div>

        <ol className="atl-law">
          {LAW.map((row, i) => (
            <li key={row.key} data-key={row.key}>
              <span className="atl-law-n">{i === 0 ? "◆" : i}</span>
              <b>
                <Tx t={row.title} view={view} />
              </b>
              <p>
                <Tx t={row.body} view={view} />
              </p>
            </li>
          ))}
        </ol>

        <div className="atl-scroll">
          <table className="atl-table atl-stack">
            <thead>
              <tr>
                <th>
                  <Tx t={bi("ชั้น", "Layer")} view={view} inline />
                </th>
                <th>
                  <Tx t={bi("แกน", "Axes")} view={view} inline />
                </th>
                <th>
                  <Tx t={bi("ถือสิ่งใด", "Holds")} view={view} inline />
                </th>
                <th>
                  <Tx t={bi("ปรากฏในห้องเป็น", "Shows in the room as")} view={view} inline />
                </th>
              </tr>
            </thead>
            <tbody>
              {LAYER_ROWS.map((r) => (
                <tr key={r.layer}>
                  <td>
                    <b>
                      <Tx t={UI.layers[r.layer]} view={view} />
                    </b>
                  </td>
                  <td className="atl-nowrap" data-l={plain(bi("แกน", "Axes"), view)}>
                    {r.axes}
                  </td>
                  <td data-l={plain(bi("ถือสิ่งใด", "Holds"), view)}>
                    <Tx t={r.holds} view={view} />
                  </td>
                  <td data-l={plain(bi("ปรากฏในห้องเป็น", "Shows in the room as"), view)}>
                    <Tx t={r.shows} view={view} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="atl-h3">
          <Tx
            t={bi(
              "คลังท่าที: หกแกนของ Healing Partner",
              "The move library: six axes of the Healing Partner",
            )}
            view={view}
          />
        </h3>
        {AXES_INFO.map((ax) => {
          const moves = MOVES.filter((m) => m.axis === ax.id);
          return (
            <details key={ax.id} className="atl-axis">
              <summary>
                <span className="atl-law-n">{ax.id}</span>
                <b>
                  <Tx t={ax.name} view={view} />
                </b>
                <small>{ax.tradition}</small>
              </summary>
              <p className="atl-boundary">
                <Tx t={ax.boundary} view={view} />
              </p>
              <div className="atl-scroll">
                <table className="atl-table atl-moves atl-stack">
                  <thead>
                    <tr>
                      <th>
                        <Tx t={bi("ท่าที", "Move")} view={view} inline />
                      </th>
                      <th>
                        <Tx t={bi("Luna พูดว่า", "Luna says")} view={view} inline />
                      </th>
                      <th>
                        <Tx t={bi("ห้ามทำ", "Never")} view={view} inline />
                      </th>
                      <th>
                        <Tx t={bi("ที่มา", "Basis")} view={view} inline />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {moves.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <b>
                            <Tx t={m.name} view={view} />
                          </b>
                        </td>
                        <td data-l={plain(bi("Luna พูดว่า", "Luna says"), view)}>
                          <Tx t={m.say} view={view} />
                        </td>
                        <td data-l={plain(bi("ห้ามทำ", "Never"), view)}>
                          <Tx t={m.never} view={view} />
                        </td>
                        <td className="atl-basis" data-l={plain(bi("ที่มา", "Basis"), view)}>
                          {m.basis}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          );
        })}

        <div className="atl-two">
          <div>
            <h3 className="atl-h3">
              <Tx t={bi("สิ่งที่ห้องนี้ปฏิเสธ", "What this room refuses")} view={view} />
            </h3>
            <ul className="atl-refuse">
              {REFUSALS.map((r) => (
                <li key={r.en}>
                  <Tx t={r} view={view} />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="atl-h3">
              <Tx t={bi("สำหรับผู้สร้าง", "For builders")} view={view} />
            </h3>
            <pre className="atl-code">{`lunaCore.step(state, signal) → next state
  src/lib/lunar/atlas/core.ts
translate(state) → the room
  src/lib/lunar/atlas/scene.ts
MOVES · AXES_INFO → this map
  src/lib/lunar/atlas/moves.ts
scanWords(text) → open · ask · now
  src/lib/lunar/atlas/guard.ts
partnerLine(hint) → one line for the
  live Healing Partner prompt`}</pre>
            <p className="atl-muted atl-small">
              <Tx
                t={bi(
                  "เบอร์สะมาริตันส์แห่งประเทศไทยคือ 02-113-6789 ส่วน 1413 คือสายด่วนเลิกเหล้า ประตูในบ้านนี้แก้ให้ถูกแล้ว",
                  "The Samaritans of Thailand answer on 02-113-6789; 1413 is the alcohol quit-line. The house's door now uses the right number.",
                )}
                view={view}
              />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

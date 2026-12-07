/**
 * Episode 1 (pilot, cold open): "I Tried Living on $1,000 a Month"
 *
 *   npx tsx channel/episodes/ep01.ts            # stage + check + write files
 *   npx tsx channel/episodes/ep01.ts --render   # + video with captions
 */
import { type Episode, produce } from "../pipeline";

const ep: Episode = {
  id: "ep01",
  title: "I Tried Living on $1,000 a Month",
  lines: [
    ["narrator", "Meet Jay. Twenty-four, first real job, and one thousand dollars to live on this month."],     // 0
    ["jay", "A thousand bucks? Easy. How hard can it be?"],                                                       // 1
    ["narrator", "Rent alone was seven hundred.", 0.5],                                                           // 2
    ["jay", "Wait. Seven hundred?!"],                                                                              // 3
    ["priya", "Plus your phone. Plus the internet. Plus groceries."],                                            // 4
    ["jay", "So I have ninety dollars for fun?"],                                                                  // 5
    ["priya", "Fun? Jay, that's your food budget."],                                                              // 6
    ["narrator", "Monday. The break room.", 0.6],                                                                  // 7
    ["marcus", "Jay! Concert tickets, Friday night. Only eighty bucks!"],                                         // 8
    ["jay", "I'll think about it."],                                                                               // 9
    ["narrator", "He did not think about it. He bought them. Mistake number one.", 0.5],                           // 10
  ],
  callouts: [[0, "$1,000 / month"], [2, "RENT: -$700"], [5, "LEFT: $90"], [8, "TICKETS: $80"], [10, "MISTAKE #1"]],
  staging: {
    animation: { anticipation: 1, life: 1 },
    camera: { style: "conversation" },
    blocks: [
      {
        id: "home", set: "apartment", from: 0, to: 7,
        cast: [{ id: "jay", at: "left", facing: "right", emotion: "happy" }, { id: "priya", at: "couchR", emotion: "calm" }],
        beats: [
          { line: 0, do: "sit", who: "priya", on: "couchR" },
          { line: 1, word: "Easy.", do: "gesture", who: "jay", clip: "shrug" },
          { line: 2, do: "emotion", who: "jay", value: "neutral" },
          { line: 3, do: "take", who: "jay", target: "priya" },
          { line: 3, do: "emotion", who: "jay", value: "gape" },
          { line: 4, do: "emotion", who: "priya", value: "smug" },
          { line: 4, word: "groceries.", do: "gesture", who: "priya", clip: "present" },
          { line: 5, do: "emotion", who: "jay", value: "nervous" },
          { line: 6, do: "emotion", who: "jay", value: "teary" },
          { line: 6, word: "food", do: "camera", type: "push-in", who: "jay", to: "close" },
        ],
      },
      {
        id: "work", set: "office", from: 7, to: 11, transition: "fade",
        cast: [{ id: "jay", at: "left", facing: "right", emotion: "neutral" }, { id: "marcus", enter: { line: 8, from: "right" }, emotion: "excited" }],
        beats: [
          { line: 8, do: "camera", type: "two-shot", who: "marcus" },
          { line: 8, word: "Concert", do: "gesture", who: "marcus", clip: "cheer" },
          { line: 9, do: "emotion", who: "jay", value: "nervous" },
          { line: 9, do: "gesture", who: "jay", clip: "think" },
          { line: 10, word: "bought", do: "emotion", who: "jay", value: "excited" },
          { line: 10, word: "bought", do: "gesture", who: "jay", clip: "cheer" },
          { line: 10, word: "Mistake", do: "fx", type: "sweat", who: "jay" },
        ],
      },
    ],
  },
} as Episode;

export { ep };
if (!process.env.NOPRODUCE) {
const r = await produce(ep, { render: process.argv.includes("--render"), frames: Number(process.argv[process.argv.indexOf("--frames") + 1]) || undefined });
console.log(JSON.stringify({ total: r.total }));
}

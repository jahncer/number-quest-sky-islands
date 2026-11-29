import { evaluateEquation } from "./engine.mjs?v=flight-1";

// Each landing offers a plausible wrong operation or arithmetic slip. An
// uncatalogued trail remains playable by writing a number.
const landingStones = {
  "12 + 8": [4, 20, 28],
  "20 × 3": [60, 23, 40],
  "60 − 15": [55, 75, 45],
  "45 × ⅓": [15, 30, 135],
  "15 + 24": [29, 39, 41],
  "39 × 2": [41, 68, 78],
  "27 × ⅓": [81, 9, 18],
  "16 × 3/4": [4, 12, 48],
  "12 + 7.5": [19.05, 18.5, 19.5],
  "19.5 ÷ 3": [6.5, 6.05, 16.5],
  "6.5 × 4": [24.5, 10.5, 26],
  "12.5 × 0.8": [10, 12.3, 100],
  "3/2 × 2/3": ["5/6", "1", "6/5"],
  "1 − 2.75": [1.75, -2.75, -1.75],
  "-1.75 × 4": [-7, -5.75, 7],
  "-7 + 9/2": ["-8/2", "-5/2", "5/2"],
  "-6 + 3 × 4": [-12, -6, 6]
};

export function landingsFor(round) {
  return landingStones[`${round.current} ${round.operation}`] ?? [];
}

export const fieldActions = {
  entry: { act: "Send the signal", success: "Signal received!", next: "Follow the signal" },
  trail: { act: "Jump to my number", success: "You landed!", next: "Scout the next jump" },
  match: { act: "Link the mirrors", success: "Mirrors linked!", next: "Find the next pair" },
  sum: { act: "Light the beacon", success: "Beacon lit!", next: "Reach the next beacon" },
  bank: { act: "Turn the lock", success: "Lock opened!", next: "Find the next lock" }
};

const practiceActivities = {
  match: { title: "Make a mirror match", prompt: "Which mirror covers as much as one half?", values: [1, 2, 3] },
  sum: { title: "Try a small beacon", prompt: "This beacon needs 12 sparks. You have 5. Pick a second bundle.", values: [6, 7, 8] },
  bank: { title: "Try a two-row lock", prompt: "One rune fills both spaces. Pick a value for A.", values: [2, 3, 4] }
};

function practiceResult(kind, value) {
  if (kind === "match") {
    const amount = value === undefined ? "?" : `${value}/4`;
    const bar = (count, parts) => `<span class="field-model-strip" aria-hidden="true">${Array.from({ length: parts }, (_, i) =>
      `<i class="${i < count ? "lit" : ""}"></i>`).join("")}</span>`;
    const message = value === undefined ? "" : ["", "One quarter stops short.", "They line up. Two quarters cover one half.", "Three quarters goes past one half."][value];
    return `<div class="field-compare"><b>1/2</b>${bar(1, 2)}<b>${amount}</b>${bar(value ?? 0, 4)}</div>${message}`;
  }
  if (kind === "sum") {
    if (value === undefined) return "5 + ? = 12";
    const total = 5 + value;
    return `5 + ${value} = ${total}. ${total === 12 ? "Exactly 12. The beacon lights!" : total < 12 ? "One spark short. Try another bundle." : "One spark over. Try another bundle."}`;
  }
  if (value === undefined) return "A + 1 = 4 · A × 2 = 6";
  const symbol = value === 3 ? "=" : "≠";
  return `${value} + 1 ${symbol} 4 · ${value} × 2 ${symbol} 6. ${value === 3 ? "Both rows balance. The lock opens!" : "Try a different value in both rows."}`;
}

export function fieldPractice(kind) {
  const activity = practiceActivities[kind];
  if (!activity) return "";
  return `<h3 id="lesson-title">${activity.title}</h3><p>${activity.prompt}</p>
    <div class="field-practice" data-example-for="${kind}">
      <div class="field-model" data-example-model aria-live="polite">${practiceResult(kind)}</div>
      <div class="field-picks">${activity.values.map((value) =>
        `<button class="option" type="button" data-action="field-example" data-value="${value}" aria-pressed="false">${kind === "match" ? `${value}/4` : value}</button>`).join("")}</div>
    </div>`;
}

export function tryFieldExample(button) {
  const panel = button.closest("[data-example-for]");
  if (!panel) return;
  panel.querySelectorAll("[data-action='field-example']").forEach((pick) => pick.setAttribute("aria-pressed", String(pick === button)));
  panel.querySelector("[data-example-model]").innerHTML = practiceResult(panel.dataset.exampleFor, Number(button.dataset.value));
}

export function placeRune(placements, slot, digit) {
  const next = { ...placements };
  const previousSlot = Object.keys(next).find((key) => key !== slot && next[key] === digit);
  if (previousSlot) {
    if (next[slot] === undefined) delete next[previousSlot];
    else next[previousSlot] = next[slot];
  }
  next[slot] = digit;
  return next;
}

function rowText(tokens, bank) {
  return tokens.map((token) => typeof token === "string" && token.startsWith("@")
    ? bank[token.slice(1)] : token).join(" ");
}

export function firstUnbalancedRow(round, bank) {
  return round.rows.findIndex(({ left, right }) => !evaluateEquation(left, right, bank));
}

export function mismatchHint(round, choice) {
  if (round.kind === "sum" && choice.sum.length === 3) {
    const [a, b, total] = choice.sum;
    const value = a + b;
    return round.options.includes(value) && value !== a && value !== b
      ? `${a} + ${b} makes ${value}. Try a different total in place of ${total}.`
      : `${a} + ${b} makes ${value}. Pick a new pair whose total is a third number on the board.`;
  }
  if (round.kind === "match") {
    const left = round.left.find(({ id }) => id === choice.match.left);
    const right = round.right.find(({ id }) => id === choice.match.right);
    if (left && right) {
      const size = left.n * right.d < right.n * left.d ? "smaller" : "larger";
      return `Your left mirror shows ${left.n}/${left.d}. It’s ${size} than ${right.n}/${right.d} on the right. Change either mirror.`;
    }
  }
  if (round.kind === "bank") {
    const index = firstUnbalancedRow(round, choice.bank);
    if (index >= 0) {
      const { left, right } = round.rows[index];
      return `Look at row ${index + 1}. Does ${rowText(left, choice.bank)} equal ${rowText(right, choice.bank)}? Tap a letter, then a digit to switch it.`;
    }
  }
  return round.hint;
}

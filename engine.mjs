// Number Quest: Sky Islands - Puzzle Engine
// Exports: levels, checkAnswer

// ============================================
// Fraction utilities (rational arithmetic)
// ============================================

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

const numberWords = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const tensWords = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const fractionWords = {
  half: 2, halves: 2, third: 3, quarter: 4, fourth: 4, fifth: 5, sixth: 6,
  seventh: 7, eighth: 8, ninth: 9, tenth: 10, twelfth: 12, fifteenth: 15, sixteenth: 16,
  twentieth: 20, hundredth: 100, thousandth: 1000
};
const fractionGlyphs = { "½": [1, 2], "¼": [1, 4], "¾": [3, 4], "⅓": [1, 3], "⅔": [2, 3], "⅕": [1, 5], "⅛": [1, 8] };

function readWholeWords(words) {
  if (words.length === 1 && numberWords.includes(words[0])) return numberWords.indexOf(words[0]);
  const tens = tensWords.indexOf(words[0]);
  if (tens < 0) return null;
  if (words.length === 1) return (tens + 2) * 10;
  const ones = numberWords.indexOf(words[1]);
  return words.length === 2 && ones > 0 && ones < 10 ? (tens + 2) * 10 + ones : null;
}

function readNumberWords(text) {
  if (text === "a whole" || text === "one whole") return new Fraction(1);
  const words = text.replace(/(\p{L})[-–](?=\p{L})/gu, "$1 ").split(/\s+/);
  const whole = readWholeWords(words);
  if (whole !== null) return new Fraction(whole);

  const over = words.indexOf("over");
  if (over > 0) {
    const readPart = (part) => /^\d+$/.test(part.join(" ")) ? Number(part[0]) : readWholeWords(part);
    const numerator = readPart(words.slice(0, over));
    const denominator = readPart(words.slice(over + 1));
    return numerator !== null && denominator !== null ? new Fraction(numerator, denominator) : null;
  }

  const point = words.indexOf("point");
  if (point >= 0) {
    const integer = point === 0 ? 0 : readWholeWords(words.slice(0, point));
    const digits = words.slice(point + 1).map((word) => numberWords.indexOf(word));
    if (integer !== null && digits.length >= 1 && digits.length <= 10 && digits.every((digit) => digit >= 0 && digit <= 9)) {
      const scale = 10 ** digits.length;
      return new Fraction(integer * scale + Number(digits.join("")), scale);
    }
    return null;
  }

  const last = words.at(-1);
  const denominator = fractionWords[last] ?? fractionWords[last.replace(/s$/, "")];
  const first = words.slice(0, -1);
  const numerator = first.join(" ") === "a" ? 1 : readWholeWords(first);
  return numerator !== null && Number.isInteger(denominator) ? new Fraction(numerator, denominator) : null;
}

class Fraction {
  constructor(numerator, denominator = 1) {
    if (!Number.isSafeInteger(numerator) || !Number.isSafeInteger(denominator) || denominator === 0) {
      throw new Error("Invalid fraction");
    }
    if (denominator < 0) {
      numerator = -numerator;
      denominator = -denominator;
    }
    const g = gcd(numerator, denominator);
    this.n = numerator / g;
    this.d = denominator / g;
  }

  static from(value) {
    if (value instanceof Fraction) return value;
    if (typeof value === "number" && Number.isFinite(value)) return Fraction.parse(String(value));
    if (typeof value === "string") return Fraction.parse(value);
    throw new Error("Invalid fraction input");
  }

  static parse(input) {
    const text = input.trim().toLowerCase().replace(/−/g, "-").replace(/[⁄∕]/g, "/");
    if (Object.hasOwn(fractionGlyphs, text)) return new Fraction(...fractionGlyphs[text]);

    const mixed = text.match(/^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
    if (mixed) {
      const [, sign, whole, top, bottom] = mixed;
      if (Number(top) >= Number(bottom)) throw new Error("Invalid mixed number");
      return new Fraction((sign === "-" ? -1 : 1) * (Number(whole) * Number(bottom) + Number(top)), Number(bottom));
    }

    const writtenFraction = text.match(/^([+-]?\d+)\s*\/\s*(\d+)$/);
    if (writtenFraction) return new Fraction(Number(writtenFraction[1]), Number(writtenFraction[2]));

    const decimal = text.match(/^([+-]?)(\d*)(?:\.(\d{1,10}))?$/);
    if (decimal && (decimal[2] || decimal[3])) {
      const digits = decimal[3] ?? "";
      const sign = decimal[1] === "-" ? -1 : 1;
      return new Fraction(sign * Number(decimal[2] + digits), 10 ** digits.length);
    }
    const negative = text.match(/^(?:minus|negative)\s+(.+)$/);
    const words = readNumberWords(negative ? negative[1] : text);
    if (words) return negative ? new Fraction(-words.n, words.d) : words;
    throw new Error("Invalid answer");
  }

  add(other) {
    other = Fraction.from(other);
    return new Fraction(this.n * other.d + other.n * this.d, this.d * other.d);
  }

  sub(other) {
    other = Fraction.from(other);
    return new Fraction(this.n * other.d - other.n * this.d, this.d * other.d);
  }

  mul(other) {
    other = Fraction.from(other);
    return new Fraction(this.n * other.n, this.d * other.d);
  }

  div(other) {
    other = Fraction.from(other);
    if (other.n === 0) throw new Error("Division by zero");
    return new Fraction(this.n * other.d, this.d * other.n);
  }

  equals(other) {
    other = Fraction.from(other);
    return this.n === other.n && this.d === other.d;
  }

}

// ============================================
// Expression evaluation for bank equations
// ============================================

function evaluateTokens(tokens, mapping) {
  // First pass: resolve placeholders and numbers
  const resolved = tokens.map(t => {
    if (typeof t === "number") return new Fraction(t);
    if (typeof t === "string") {
      if (t.startsWith("@")) {
        const key = t.slice(1);
        if (!Object.hasOwn(mapping, key)) throw new Error(`Unknown placeholder ${t}`);
        return new Fraction(mapping[key]);
      }
      // Operator
      return t;
    }
    throw new Error("Invalid token");
  });

  // Two-pass evaluation: first * and /, then + and -
  // Pass 1: multiplication and division
  const pass1 = [];
  for (let i = 0; i < resolved.length; i++) {
    const token = resolved[i];
    if (token === "×" || token === "÷") {
      const left = pass1.pop();
      const right = resolved[++i];
      if (!(left instanceof Fraction) || !(right instanceof Fraction)) throw new Error("Invalid expression");
      pass1.push(token === "×" ? left.mul(right) : left.div(right));
    } else {
      pass1.push(token);
    }
  }

  // Pass 2: addition and subtraction
  let result = pass1[0];
  if (!(result instanceof Fraction)) throw new Error("Expression must start with value");
  for (let i = 1; i < pass1.length; i += 2) {
    const op = pass1[i];
    const right = pass1[i + 1];
    if (!(right instanceof Fraction)) throw new Error("Invalid expression");
    if (op === "+") result = result.add(right);
    else if (op === "−") result = result.sub(right);
    else throw new Error(`Unknown operator ${op}`);
  }
  return result;
}

function evaluateEquation(leftTokens, rightTokens, mapping) {
  const left = evaluateTokens(leftTokens, mapping);
  const right = evaluateTokens(rightTokens, mapping);
  return left.equals(right);
}

// ============================================
// Answer checking
// ============================================

function gradeNumberAnswer(round, value) {
  try {
    return Fraction.from(value).equals(round.answer) ? "correct" : "incorrect";
  } catch {
    return "invalid";
  }
}

function checkAnswer(round, value) {
  if (!round || !round.kind) return false;

  try {
    switch (round.kind) {
      case "entry":
      case "trail":
        return gradeNumberAnswer(round, value) === "correct";
      case "match": {
        if (!value || typeof value !== "object" || Object.keys(value).length !== 2) return false;
        const left = round.left.find((card) => card.id === value.left);
        const right = round.right.find((card) => card.id === value.right);
        return Boolean(left && right && left.n * right.d === right.n * left.d);
      }
      case "sum": {
        if (!Array.isArray(value) || value.length !== 3) return false;
        const [a, b, total] = value;
        if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(total)) return false;
        if (a === b || a === total || b === total) return false;
        if (!round.options.includes(a) || !round.options.includes(b) || !round.options.includes(total)) return false;
        return a + b === total;
      }

      case "bank": {
        if (!value || typeof value !== "object") return false;
        const keys = new Set(round.rows.flatMap(({ left, right }) => [...left, ...right])
          .filter((token) => typeof token === "string" && token.startsWith("@"))
          .map((token) => token.slice(1)));
        if (Object.keys(value).length !== keys.size || [...keys].some((key) => !Object.hasOwn(value, key))) return false;
        const used = Object.values(value);
        if (new Set(used).size !== round.bank.length || used.some((digit) => !round.bank.includes(digit))) return false;
        return round.rows.every((row) => evaluateEquation(row.left, row.right, value));
      }

      default:
        return false;
    }
  } catch {
    return false;
  }
}

// ============================================
// Level definitions
// ============================================

const levels = [
  // 1. Cloud Clues - Number riddles (8 rounds, kind: "entry")
  {
    id: "clues",
    name: "Cloud Clues",
    skill: "Number riddles",
    description: "Solve each riddle to reveal the hidden number.",
    rounds: [
      {
        kind: "entry",
        prompt: "What is three quarters plus one quarter?",
        equation: "3/4 + 1/4",
        format: "total",
        practice: "build",
        hint: "The whole bar still has four equal parts. Count all the quarter-size pieces you have.",
        explanation: "Four quarters fill the bar. 3/4 + 1/4 = 4/4 = 1 whole.",
        answer: 1
      },
      {
        kind: "entry",
        prompt: "What is one half plus one quarter?",
        equation: "1/2 + 1/4",
        format: "total",
        practice: "quarters",
        model: { strips: [[1, 2], [2, 4]], caption: "These strips show the same whole. One half covers the same length as two quarters." },
        hint: "Rename the half as two quarters. Then add one more quarter. How many quarters do you have?",
        explanation: "One half is two quarters. With one more quarter, you have 2/4 + 1/4 = 3/4.",
        answer: "3/4"
      },
      {
        kind: "entry",
        prompt: "You hiked half the trail, then another eighth of the whole trail. What fraction of the trail did you hike?",
        format: "total",
        practice: "eighths",
        hint: "Picture the whole trail split into eight equal parts. How many of those parts make up half the trail?",
        explanation: "Half the trail is 4/8. Add 1/8 to get 5/8. That makes sense because you hiked farther than halfway.",
        answer: "5/8"
      },
      {
        kind: "entry",
        prompt: "Subtract 0.3 from 1.25.",
        hint: "Line up the decimal points before subtracting.",
        explanation: "1.25 − 0.30 = 0.95.",
        answer: "0.95"
      },
      {
        kind: "entry",
        prompt: "Calculate (6 × 4) + (12 ÷ 3).",
        hint: "Work inside each parenthesis first, then add.",
        explanation: "(6 × 4) = 24, (12 ÷ 3) = 4, 24 + 4 = 28.",
        answer: 28
      },
      {
        kind: "entry",
        prompt: "What is 5000 divided by 100?",
        hint: "Dividing by 100 moves the decimal point two places left.",
        explanation: "5000 ÷ 100 = 50.",
        answer: 50
      },
      {
        kind: "entry",
        prompt: "Round 4.67 to the nearest whole number.",
        hint: "Look at the tenths digit: 5 or more rounds up.",
        explanation: "The tenths digit is 6, so 4.67 rounds up to 5.",
        answer: 5
      },
      {
        kind: "entry",
        prompt: "Which is larger: two thirds or three fifths?",
        hint: "Find a common denominator to compare.",
        explanation: "2/3 = 10/15, 3/5 = 9/15. Two thirds is larger.",
        answer: "2/3"
      }
    ]
  },

  // 2. Switchback Trail - Operation chains (6 rounds, kind: "trail")
  {
    id: "trail",
    name: "Switchback Trail",
    skill: "Operation chains",
    description: "Follow the path, applying each operation to reach the next peak.",
    rounds: [
      {
        kind: "trail",
        prompt: "What number goes on the next stone?",
        current: 12,
        operation: "+ 8",
        hint: "Add 8 to the current number.",
        explanation: "12 + 8 = 20.",
        answer: 20
      },
      {
        kind: "trail",
        prompt: "What number goes on the next stone?",
        current: 20,
        operation: "× 3",
        hint: "Multiply the current number by 3.",
        explanation: "20 × 3 = 60.",
        answer: 60
      },
      {
        kind: "trail",
        prompt: "What number goes on the next stone?",
        current: 60,
        operation: "− 15",
        hint: "Subtract 15 from the current number.",
        explanation: "60 − 15 = 45.",
        answer: 45
      },
      {
        kind: "trail",
        prompt: "What number goes on the next stone?",
        current: 45,
        operation: "× ⅓",
        hint: "Multiplying by one-third is the same as dividing by 3.",
        explanation: "45 × 1/3 = 45 ÷ 3 = 15.",
        answer: 15
      },
      {
        kind: "trail",
        prompt: "What number goes on the next stone?",
        current: 15,
        operation: "+ 24",
        hint: "Add 24 to the current number.",
        explanation: "15 + 24 = 39.",
        answer: 39
      },
      {
        kind: "trail",
        prompt: "What number goes on the next stone?",
        current: 39,
        operation: "× 2",
        hint: "Double the current number.",
        explanation: "39 × 2 = 78.",
        answer: 78
      }
    ]
  },

  // 3. Fraction Reef - Fraction matching (5 rounds, kind: "match")
  {
    id: "fractions",
    name: "Fraction Reef",
    skill: "Fraction matching",
    description: "Match each fraction card with its equivalent representation.",
    rounds: [
      {
        kind: "match",
        prompt: "Which two cards show the same amount?",
        hint: "Simplify fractions or convert to decimals to compare.",
        explanation: "2/4 simplifies to 1/2. The bar divided in half also shows 1/2.",
        left: [
          { id: "L1", n: 2, d: 4, style: "fraction" },
          { id: "L2", n: 1, d: 3, style: "fraction" },
          { id: "L3", n: 3, d: 5, style: "fraction" }
        ],
        right: [
          { id: "R1", n: 2, d: 5, style: "bar" },
          { id: "R2", n: 3, d: 4, style: "bar" },
          { id: "R3", n: 1, d: 2, style: "bar" }
        ]
      },
      {
        kind: "match",
        prompt: "Which two cards show the same amount?",
        hint: "Try dividing both numbers of a fraction by the same number.",
        explanation: "3/6 = 1/2. The pie with half shaded represents one half.",
        left: [
          { id: "L1", n: 3, d: 6, style: "fraction" },
          { id: "L2", n: 2, d: 3, style: "fraction" },
          { id: "L3", n: 4, d: 5, style: "fraction" }
        ],
        right: [
          { id: "R1", n: 1, d: 2, style: "pie", label: "one half" },
          { id: "R2", n: 1, d: 3, style: "pie" },
          { id: "R3", n: 3, d: 4, style: "pie", label: "three quarters" }
        ]
      },
      {
        kind: "match",
        prompt: "Which two cards show the same amount?",
        hint: "Say each fraction out loud. You can reduce a fraction before matching it.",
        explanation: "4/8 = 1/2. The word card says 'one half'.",
        left: [
          { id: "L1", n: 4, d: 8, style: "fraction" },
          { id: "L2", n: 3, d: 8, style: "fraction" },
          { id: "L3", n: 5, d: 8, style: "fraction" }
        ],
        right: [
          { id: "R1", n: 2, d: 3, style: "words", label: "two thirds" },
          { id: "R2", n: 1, d: 2, style: "words", label: "one half" },
          { id: "R3", n: 3, d: 4, style: "words", label: "three quarters" }
        ]
      },
      {
        kind: "match",
        prompt: "Which two cards show the same amount?",
        hint: "Count all the slices in a bar, then count just the colored ones.",
        explanation: "2/5 = 0.4. The bar with 2 of 5 parts shaded shows two fifths.",
        left: [
          { id: "L1", n: 3, d: 5, style: "fraction" },
          { id: "L2", n: 2, d: 5, style: "fraction" },
          { id: "L3", n: 1, d: 5, style: "fraction" }
        ],
        right: [
          { id: "R1", n: 2, d: 5, style: "bar", label: "two fifths" },
          { id: "R2", n: 3, d: 4, style: "bar" },
          { id: "R3", n: 4, d: 5, style: "bar", label: "four fifths" }
        ]
      },
      {
        kind: "match",
        prompt: "Which two cards show the same amount?",
        hint: "Read the word cards as fractions, then count the colored parts in each circle.",
        explanation: "3/4 = 0.75. The pie with three of four quarters shaded shows three quarters.",
        left: [
          { id: "L1", n: 1, d: 4, style: "words", label: "one quarter" },
          { id: "L2", n: 1, d: 2, style: "words", label: "one half" },
          { id: "L3", n: 3, d: 4, style: "words", label: "three quarters" }
        ],
        right: [
          { id: "R1", n: 2, d: 3, style: "pie" },
          { id: "R2", n: 3, d: 4, style: "pie" },
          { id: "R3", n: 4, d: 5, style: "pie" }
        ]
      }
    ]
  },

  // 4. Sum Grove - Addition detective (4 rounds + finale, kind: "sum")
  {
    id: "sums",
    name: "Sum Grove",
    skill: "Addition detective",
    description: "Spot the two numbers that add up to a third number in the group.",
    rounds: [
      {
        kind: "sum",
        prompt: "Two of these numbers add up to a third. Find them.",
        hint: "Try pairing the smallest numbers first.",
        explanation: "3 + 7 = 10. You found the hidden total!",
        options: [2, 3, 7, 10, 16, 22, 28, 37]
      },
      {
        kind: "sum",
        prompt: "Two of these numbers add up to a third. Find them.",
        hint: "Look for a number that is the sum of two others.",
        explanation: "6 + 9 = 15. Keep 15 for the final grove.",
        options: [4, 6, 9, 15, 16, 23, 28, 35]
      },
      {
        kind: "sum",
        prompt: "Two of these numbers add up to a third. Find them.",
        hint: "The largest number might be the total.",
        explanation: "11 + 14 = 25. You can add 10, then add 4.",
        options: [4, 11, 14, 16, 22, 25, 28, 37]
      },
      {
        kind: "sum",
        prompt: "Two of these numbers add up to a third. Find them.",
        hint: "Check each pair to see if their sum appears in the list.",
        explanation: "13 + 17 = 30. Those last digits make another ten.",
        options: [13, 16, 17, 22, 28, 30, 32, 37]
      },
      {
        kind: "sum",
        prompt: "The final grove holds the four totals you found. Which two make a third?",
        hint: "The two smallest totals are a good place to start.",
        explanation: "10 + 15 = 25. The totals from earlier rounds make one more equation.",
        options: [10, 15, 25, 30]
      }
    ]
  },

  // 5. Equation Keep - Number bank (2 boards, kind: "bank")
  {
    id: "equations",
    name: "Equation Keep",
    skill: "Number bank",
    description: "Place each digit from the bank into the equations to make them all true.",
    rounds: [
      {
        kind: "bank",
        prompt: "Use each digit once to complete all equations.",
        hint: "Look for two bank digits whose product is 12. See which one fits the other equations.",
        explanation: "A is 2, B is 3, C is 4, and D is 6. Check that 2 + 3 = 5 and 4 × 3 = 12.",
        bank: [2, 3, 4, 6],
        rows: [
          { left: ["@a", "+", "@b"], right: [5] },
          { left: ["@c", "×", "@b"], right: [12] },
          { left: ["@d", "−", "@a"], right: [4] },
          { left: ["@b", "+", "@c"], right: [7] }
        ]
      },
      {
        kind: "bank",
        prompt: "Use each digit once to complete all equations.",
        hint: "Start with the division equation. Which pair of bank digits gives a quotient of 4?",
        explanation: "A is 2, B is 8, C is 3, and D is 6. In the third row, multiply before adding: 6 + 3 × 2 = 12.",
        bank: [2, 3, 6, 8],
        rows: [
          { left: ["@b", "÷", "@a"], right: [4] },
          { left: ["@c", "×", "@a"], right: [6] },
          { left: ["@d", "+", "@c", "×", "@a"], right: [12] },
          { left: ["@b", "−", "@d"], right: [2] }
        ]
      }
    ]
  }
];

export { levels, checkAnswer, gradeNumberAnswer, evaluateEquation };

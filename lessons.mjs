const clueLessons = [
  {
    title: "Add pieces that are the same size",
    example: "2/5 + 1/5 = 3/5",
    bars: [2, 1, 3],
    steps: [
      "Imagine a chocolate bar split into 5 equal pieces. The bottom number, 5, tells you how many pieces make one whole bar.",
      "Start with 2 pieces and add 1 more piece. Count 2 + 1 = 3 pieces.",
      "Their size stayed the same, so the bottom number stays 5. You have 3 out of 5 pieces."
    ]
  },
  {
    title: "Subtract one place at a time",
    example: "2.46 − 0.2 = 2.26",
    steps: [
      "Write 0.2 as 0.20. Two tenths is the same as twenty hundredths.",
      "Line up the decimal points. Now the tenths are in the same column and the hundredths are in the same column.",
      "Subtract from right to left. The 6 hundredths stay, and 4 tenths minus 2 tenths leaves 2 tenths."
    ]
  },
  {
    title: "Do the work inside parentheses first",
    example: "(3 × 5) + (8 ÷ 2) = 19",
    steps: [
      "Find the value of (3 × 5). That's 15.",
      "Find the value of (8 ÷ 2). That's 4.",
      "Now add the two results: 15 + 4 = 19."
    ]
  },
  {
    title: "Dividing by 100 makes a number smaller",
    example: "3,200 ÷ 100 = 32",
    steps: [
      "Ask how many groups of 100 fit in 3,200.",
      "Each 1,000 has 10 groups of 100. So 3,000 has 30 groups, and 200 has 2.",
      "Put those together: 30 groups plus 2 groups is 32 groups."
    ]
  },
  {
    title: "Find the closest whole number",
    example: "7.42 rounds to 7",
    steps: [
      "7.42 is between 7 and 8. Halfway between them is 7.50.",
      "7.42 is below halfway, so it's closer to 7.",
      "A number at halfway or above rounds up. A quick way to check is to look at the first digit after the decimal."
    ]
  },
  {
    title: "Make the pieces the same size before comparing",
    example: "1/2 is larger than 2/5 because 5/10 is larger than 4/10.",
    steps: [
      "Imagine two equal bars, one split into halves and one into fifths.",
      "Split both bars into tenths instead. One half covers 5 tenths. Two fifths cover 4 tenths.",
      "Now the pieces are the same size. Compare how many of them each fraction covers."
    ]
  }
];

const trailLessons = {
  "+": {
    title: "Jump forward",
    example: "11 + 6 = 17",
    steps: ["Start at 11 on an imaginary number line.", "Jump 6 spaces forward. The number you land on is 17."]
  },
  "−": {
    title: "Jump backward",
    example: "21 − 6 = 15",
    steps: ["Start at 21. Subtracting means traveling backward.", "Step back 1 to reach 20, then step back 5 more to reach 15."]
  },
  "×": {
    title: "Make equal groups",
    example: "7 × 3 = 21",
    steps: ["Imagine 3 baskets with 7 stars in each basket.", "Count all the stars: 7 + 7 + 7 = 21."]
  },
  fraction: {
    title: "Find one share of the whole",
    example: "18 × ⅓ = 6",
    steps: ["One third means one of 3 equal groups.", "Share 18 stars equally among 3 baskets. Each basket gets 6 stars."]
  }
};

const otherLessons = {
  match: {
    title: "The same amount can look different",
    example: "Two out of eight pieces is the same amount as one out of four.",
    steps: [
      "For a picture, count the shaded pieces, then count all the pieces. Write shaded over total, such as 2/8.",
      "If top and bottom can both be divided by the same number, try it. Dividing both parts of 2/8 by 2 gives 1/4.",
      "Find a card in the other column that means the same amount, even if it uses a different picture or words."
    ]
  },
  sum: {
    title: "Find two smaller numbers that make a third",
    example: "From 4, 7, 11 and 20, pick 4, then 7, then 11.",
    steps: ["Pick two different numbers and add them: 4 + 7 = 11.",
      "Check whether 11 is also in the list. It is, so those are your three taps.",
      "If you land on a number outside the list, try a different pair."]
  },
  bank: {
    title: "Use a clue that has just one empty space",
    example: "If A + 2 = 7, tap A and pick 5 from the bank.",
    steps: [
      "Ask which number would make the first equation true. To solve A + 2 = 7, do 7 − 2 = 5.",
      "Every space with the letter A now means 5. Use that fact in any other equation with A.",
      "Keep going until every equation is true. If an equation has several operations, multiply or divide before adding or subtracting."
    ]
  }
};

const clueFormats = [
  "Use a whole number or a fraction, like 2 or 3/5. Words like “two” and “three fifths” work too.",
  "Use a decimal, like 0.45, or spell it out as “zero point four five.”",
  "Use a whole number, like 24 or “twenty-four.”",
  "Use a whole number, like 24 or “twenty-four.”",
  "Use a whole number, like 8 or “eight.”",
  "Type the larger fraction, like 1/4 or “one quarter.”"
];

export function lessonFor(round, index) {
  if (round.kind === "entry") return clueLessons[index];
  if (round.kind !== "trail") return otherLessons[round.kind];
  return trailLessons[round.operation.includes("⅓") ? "fraction" : round.operation[0]];
}

export function answerFormat(round, index) {
  return round.kind === "trail" ? "Use a whole number, like 24 or “twenty-four.”" : clueFormats[index];
}

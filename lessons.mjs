const renameAnAddend = {
  title: "Use pieces of the same size",
  example: "1/3 + 1/6 = 2/6 + 1/6 = 3/6",
  steps: [
    "Imagine one whole strip. If you split each third in two, the whole strip has six equal pieces.",
    "One third covers the same length as two sixths. Add one more sixth to get three sixths."
  ]
};

const compareFractions = {
  title: "Make the pieces the same size before comparing",
  example: "1/2 is larger than 2/5 because 5/10 is larger than 4/10.",
  steps: [
    "Imagine two equal bars, one split into halves and one into fifths.",
    "Split both bars into tenths instead. One half covers 5 tenths. Two fifths cover 4 tenths.",
    "Now the pieces are the same size. Compare how many of them each fraction covers."
  ]
};

const clueLessons = [
  {
    title: "Count equal-size pieces",
    example: "1/4 + 1/4 = 2/4",
    bars: [[1, 4], [1, 4], [2, 4]],
    steps: [
      "This bar is divided into four equal pieces. Each piece is one quarter.",
      "Shade one quarter, then one more. Two of the four equal pieces are shaded, so the total is two quarters."
    ]
  },
  renameAnAddend,
  renameAnAddend,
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
  compareFractions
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
  null, null, null,
  "Use a decimal, like 0.45, or spell it out as “zero point four five.”",
  "Use a whole number, like 24 or “twenty-four.”",
  "Use a whole number, like 24 or “twenty-four.”",
  "Use a whole number, like 8 or “eight.”",
  "Type the larger fraction, like 1/4 or “one quarter.”"
];

const campaignLessons = {
  "same-size": clueLessons[0],
  "compare": compareFractions,
  "order": {
    title: "The order of the moves matters",
    example: "2² + 3 × 5 = 19",
    steps: ["First work out any parentheses, then powers such as 2² = 4.",
      "Do the multiplication or division next. Here 3 × 5 is 15.",
      "Finish with addition or subtraction from left to right. Here 4 + 15 is 19."]
  },
  "common-pieces": {
    title: "Trade for pieces of the same size",
    example: "1/2 + 1/3 = 3/6 + 2/6 = 5/6",
    steps: ["You can split both halves and thirds into sixths. Look for a number that both denominators divide into.",
      "To turn 1/2 into sixths, multiply both numbers by 3. To turn 1/3 into sixths, multiply both by 2.",
      "Now add or subtract just the top numbers. Keep the bottom number because the pieces are still sixths."]
  },
  "decimal-columns": {
    title: "Make the decimal points line up",
    example: "5.2 − 1.43 = 5.20 − 1.43 = 3.77",
    steps: ["Write 5.2 as 5.20. Adding a zero at the end keeps the amount the same.",
      "Line up the decimal points so ones go with ones, and tenths go with tenths.",
      "Work from right to left. Trade one tenth for ten hundredths if you need to subtract more hundredths."]
  },
  "fraction-scale": {
    title: "Find one equal share, then count the shares you need",
    example: "20 × 2/5 = 8",
    steps: ["The bottom number tells you how many equal groups. Divide 20 by 5 to make groups of 4.",
      "The top number tells you how many groups to take. Two groups of 4 make 8.",
      "For a fraction times a fraction, multiply the two top numbers and the two bottom numbers."]
  },
  "share-decimal": {
    title: "Split the number into easier parts",
    example: "10.4 ÷ 2 = 5.2",
    steps: ["Split 10.4 into 10 and 0.4. Both are easy to halve.",
      "Half of 10 is 5, and half of 0.4 is 0.2. Add the two shares to get 5.2."]
  },
  "percent": {
    title: "Use a percent you already know",
    example: "15% of 80 is 12",
    steps: ["Ten percent means one tenth. One tenth of 80 is 8.",
      "Five percent is half of ten percent, so 5% of 80 is 4.",
      "Add those parts: 8 + 4 = 12."]
  },
  "inverse-percent": {
    title: "Build the whole from equal percent pieces",
    example: "If 25% is 6, then 100% is 24.",
    steps: ["Ask how many 25% pieces make 100%. It takes four.",
      "Each piece is worth 6. Put four together to get 6 × 4 = 24."]
  },
  "signed": {
    title: "Picture a number line with zero in the middle",
    example: "3 − 8 = −5",
    steps: ["Start at 3 and move eight spaces left. Three spaces take you to zero.",
      "You still have five spaces to go. That takes you to −5.",
      "For a multiplication such as −2 × 4, picture four jumps of two spaces left."]
  },
  "divide-fraction": {
    title: "Ask how many shares fit in the starting amount",
    example: "3/4 ÷ 1/2 = 3/4 × 2/1 = 3/2",
    steps: ["Dividing by one half asks how many half-size pieces fit. There are two halves in one whole.",
      "Multiply by 2, which is what you get by flipping 1/2 to 2/1.",
      "Three fourths holds one full half plus another half of a half, so it holds 1 1/2 half-size pieces."]
  },
  "decimal-product": {
    title: "Break a decimal into useful pieces",
    example: "3.6 × 1.5 = 3.6 + 1.8 = 5.4",
    steps: ["Split 1.5 into one whole and one half.",
      "One group of 3.6 is 3.6. Half a group is 1.8.",
      "Add the parts. This is the same idea as multiplying with whole numbers and fractions."]
  },
  "linked-bank": {
    title: "A rune keeps its value in every row",
    example: "If A + B = 10 and A − B = 4, try A = 7 and B = 3.",
    steps: ["List pairs from the bank that add to 10. Keep digits separate so each digit has one rune.",
      "Only keep a pair that also works in the subtraction row. Here 7 + 3 = 10 and 7 − 3 = 4.",
      "Carry each rune's value to its other rows. Check every row from both sides before you submit."]
  }
};

const campaignFormats = {
  total: "You can type a number or use words. Examples: 2, 2/3, or ‘two thirds’.",
  whole: "Use a whole number, like 24 or “twenty-four.”",
  decimal: "Use a decimal like 1.75, or spell the digits out as “one point seven five.”",
  fraction: "Use a fraction like 7/4, a mixed number like 1 3/4, or an equal decimal.",
  signed: "For a negative number, include a minus sign, like -8 or -0.6. “Minus eight” works too."
};

export function lessonFor(round, index) {
  if (round.lesson && campaignLessons[round.lesson]) return campaignLessons[round.lesson];
  if (round.kind === "entry") return clueLessons[index];
  if (round.kind !== "trail") return otherLessons[round.kind];
  return trailLessons[round.operation.includes("⅓") ? "fraction" : round.operation[0]];
}

export function answerFormat(round, index) {
  if (round.format && campaignFormats[round.format]) return campaignFormats[round.format];
  return round.kind === "trail" ? "Use a whole number, like 24 or “twenty-four.”" : clueFormats[index];
}

import { levels as sunriseLevels } from "./engine.mjs?v=flight-1";

const lessonKeys = {
  parts: "same-size", compare: "compare", fractions: "common-pieces", decimal: "decimal-columns",
  order: "order", percent: "percent", signed: "signed", scale: "fraction-scale", inverse: "inverse-percent",
  divide: "divide-fraction", decimalProduct: "decimal-product", linked: "linked-bank", sharing: "share-decimal"
};

function clue(prompt, answer, topic, explanation, hint, format = "whole") {
  return { kind: "entry", prompt, answer, lesson: lessonKeys[topic], explanation, hint, format };
}

function trail(current, operation, answer, topic, explanation, hint, format = "whole") {
  return { kind: "trail", prompt: "What number goes on the next stone?", current, operation, answer,
    lesson: lessonKeys[topic], explanation, hint, format };
}

function match(left, right, explanation, hint) {
  function cards(list, key) {
    return list.map(([n, d, label, shape], index) => ({
      id: key + (index + 1), n, d, label, style: shape ?? (label ? "words" : "fraction")
    }));
  }
  return { kind: "match", prompt: "Which two cards show the same amount?",
    left: cards(left, "L"), right: cards(right, "R"), hint, explanation };
}

function sum(options, explanation, hint) {
  return { kind: "sum", prompt: "Two of these numbers add up to a third. Find them.", options, explanation, hint };
}

function bank(digits, equations, explanation, hint) {
  const tokens = (side) => side.split(" ").map((token) => /^\d+$/.test(token) ? Number(token) : token);
  const rows = equations.map((line) => {
    const [left, right] = line.split(" = ");
    return { left: tokens(left), right: tokens(right) };
  });
  return { kind: "bank", prompt: "Place each rune digit so every equation is true.",
    bank: digits, rows, explanation, hint, lesson: lessonKeys.linked };
}

const crystalTrail = [
  trail(16, "× 3/4", 12, "scale", "16 ÷ 4 = 4. Take 3 groups of 4 to get 12.", "Find one fourth first."),
  trail(12, "+ 7.5", 19.5, "decimal", "12 + 7 + 0.5 = 19.5.", "Add the whole part, then the half.", "decimal"),
  trail(19.5, "÷ 3", 6.5, "sharing", "Share 18 into groups of 6 and 1.5 into groups of 0.5. Each gets 6.5.", "Split 19.5 into 18 and 1.5.", "decimal"),
  trail(6.5, "× 4", 26, "decimalProduct", "6 × 4 = 24 and 0.5 × 4 = 2. That's 26.", "Multiply the whole part and the half separately.")
];

const stormTrail = [
  trail("3/2", "× 2/3", 1, "scale", "Multiply across: 3 × 2 over 2 × 3 is 6/6, or 1.", "Multiply the top numbers and the bottom numbers."),
  trail(1, "− 2.75", -1.75, "signed", "Travel 1 step back to zero, then 1.75 more to reach −1.75.", "You’ll cross zero. Keep moving left.", "signed"),
  trail(-1.75, "× 4", -7, "signed", "Four drops of 1.75 make a total drop of 7.", "Find the size of the change, then give it a minus sign.", "signed"),
  trail(-7, "+ 9/2", "-5/2", "signed", "9/2 is 4.5. Move right 4.5 from −7 to reach −2.5.", "9/2 sits halfway between 4 and 5.", "signed")
];

// The five island types recur in the same order so harder worlds feel familiar.
const themes = [
  ["clues", "Calibrate the lantern"], ["trail", "Predict the glider’s landing"], ["fractions", "Focus two matching beams"],
  ["sums", "Balance the bridge stones"], ["equations", "Set the gate’s runes"]
];

function islands(prefix, entries) {
  return entries.map(([name, rounds], i) => {
    const [theme, skill] = themes[i];
    return { id: prefix + "-" + theme, name, theme, skill, rounds };
  });
}

const crystalIslands = islands("crystal", [
  ["Facet Library", [
    clue("The library has 3/4 of a scroll and finds 2/3 more. How many scrolls is that altogether?",
      "17/12", "fractions", "3/4 is 9/12 and 2/3 is 8/12. Together that's 17/12, or 1 5/12.",
      "Twelfths can fit both fourths and thirds.", "fraction"),
    clue("A lantern has 7.2 units of glow. The dragon takes 3.85. How much glow remains?",
      3.35, "decimal", "Write 7.2 as 7.20. Subtract 3.85 to get 3.35.", "Add a zero to line up the two decimal places.", "decimal"),
    clue("Read the lock code: 3² + 4 × 6.", 33, "order", "3² is 9 and 4 × 6 is 24. Now add 9 and 24.",
      "A square means the number multiplied by itself."),
    clue("There are 60 crystals. How many crystals are 15% of the collection?", 9, "percent",
      "10% of 60 is 6. Half of that gives another 3 for 5%. Together they make 9.", "Find 10%, then half of 10%.")
  ]],
  ["Glider Pass", crystalTrail],
  ["Mirror Caverns", [
    match([[3, 5], [5, 8], [5, 6]], [[2, 5, "40%"], [3, 5, "0.6"], [3, 4, "0.75"]],
      "Three fifths is six tenths, the same as 0.6.", "Tenths turn into one digit after a decimal point."),
    match([[2, 3], [5, 8], [3, 10]], [[7, 10, "70%"], [5, 8, "0.625"], [1, 4, "0.25"]],
      "5 ÷ 8 = 0.625. Both cards represent five eighths.", "Try changing a fraction to a decimal by dividing."),
    match([[7, 10], [3, 8], [4, 5]], [[5, 8, "62.5%"], [3, 8, "37.5%"], [3, 5, "0.6"]],
      "Three eighths is 0.375, or 37.5%.", "A decimal times 100 gives a percent."),
    match([[7, 12], [2, 9], [5, 6]], [[2, 3, null, "pie"], [5, 6, null, "bar"], [3, 7, null, "bar"]],
      "The bar shows five colored sections out of six.", "Count the colored pieces and the total pieces.")
  ]],
  ["Resonance Grove", [
    sum([34,18,21,26,13,14,9,42], "13 + 21 = 34. Add the tens before the ones.", "Start by checking pairs with different tens digits."),
    sum([41,42,24,53,17,31,26,62], "17 + 24 = 41. The ones make another ten.", "Look for two ones digits that make more than ten."),
    sum([75,67,41,68,34,65,62,72], "34 + 41 = 75. These numbers link the earlier two totals.", "Think about the two totals you just found.")
  ]],
  ["Gemlock Gate", [
    bank([2, 3, 6, 7], ["@a + @b = 10", "@c ÷ @b = @d", "@a × @d − @c = 8", "@d + @b = 5"],
      "A is 7, B is 3, C is 6, and D is 2. The third row becomes 7 × 2 − 6 = 8.", "Start with the pair that adds to 5."),
    bank([2, 4, 5, 9], ["@b − @a = @d", "@c × @a + @d = 13", "@b + @d = 14", "@a ÷ @c = 2"],
      "A is 4, B is 9, C is 2, and D is 5. The same digits satisfy all four rows.", "Find the pair that adds to 14, then check which direction their difference works.")
  ]]
]);

const stormIslands = islands("storm", [
  ["Thunder Archives", [
    clue("You have 5/6 of a charge. Each spark takes 2/3 of a charge. How many sparks' worth is that?",
      "5/4", "divide", "5/6 ÷ 2/3 = 5/6 × 3/2 = 15/12, or 5/4.", "Turn 2/3 upside down before multiplying.", "fraction"),
    clue("Find the storm dial's reading: −7 + 4 × 3 − 9.", -4, "signed",
      "Multiply first. Then −7 + 12 − 9 = 5 − 9 = −4.", "Work out 4 × 3 before moving along the number line.", "signed"),
    clue("A lantern holds 20% of its full charge. That's 18 sparks. How many sparks fill the lantern?", 90, "inverse",
      "20% is one fifth. Five groups of 18 make a full charge of 90.", "How many groups of 20% would make 100%?"),
    clue("A storm battery gives 2.4 sparks a minute for 1.25 minutes. How many sparks does it give?", 3, "decimalProduct",
      "One full minute gives 2.4. A quarter minute gives 0.6. Together they give 3.", "Split 1.25 into 1 and a quarter.")
  ]],
  ["Gale Bridges", stormTrail],
  ["Lightning Mirrors", [
    match([[9, 8], [5, 4], [7, 6]], [[11, 8, "137.5%"], [7, 5, "1.4"], [9, 8, "1.125"]],
      "Nine eighths is one whole plus one eighth, or 1.125.", "A fraction with a larger top number is greater than one."),
    match([[7, 16], [4, 9], [5, 12]], [[7, 16, "43.75%"], [7, 20, "0.35"], [1, 8, "12.5%"]],
      "Seven sixteenths is 7 ÷ 16 = 0.4375, or 43.75%.",
      "Write each amount in the same form before matching."),
    match([[13, 20], [7, 8], [11, 25]], [[11, 25, "44%"], [2, 5, "0.4"], [13, 16, "81.25%"]],
      "Multiply 11/25 by 4/4 to make 44/100, or 44%.", "See whether the denominator can become 100."),
    match([[3, 16], [17, 20], [5, 4]], [[13, 16, "81.25%"], [17, 20, "0.85"], [11, 8, "137.5%"]],
      "17/20 becomes 85/100, which is 0.85.", "Find a number you can multiply by 20 to get 100.")
  ]],
  ["Thunder Grove", [
    sum([95,83,58,84,37,76,72,87], "37 + 58 = 95. Think 37 + 60 − 2.", "Round an addend and then correct for the change."),
    sum([27,115,39,-7,-12,102,87,-14], "39 + (−12) means 39 − 12, or 27.", "Try adding a positive and a negative number."),
    sum([127,-26,79,9,48,-14,-7,14], "48 + 79 = 127: 50 + 79 − 2 gives the same answer.", "Check whether a pair can cross 100.")
  ]],
  ["Storm Rune Vault", [
    bank([2, 3, 5, 7, 8], ["@a ÷ @c + @b = @d", "@d − @c = @e", "@b × @e − @d = @a", "@a + @c = 10", "@d × @c − @e = 9"],
      "A is 8, B is 3, C is 2, D is 7, and E is 5.", "Use the row that adds to 10 to narrow A and C."),
    bank([2, 4, 5, 6, 9], ["@b − @d = @e", "@a ÷ @c + @c = @e", "@a × @d − @b = 15", "@e × @c − @d = @a", "@b + @a − @e = 10"],
      "A is 6, B is 9, C is 2, D is 4, and E is 5.", "Look at the division clue. Try values for C that divide a digit in the bank evenly.")
  ]]
]);

const guardians = [
  { id: "copperwing", name: "Copperwing", skill: "Clockwork guardian", emblem: "◈",
    story: "Copperwing guards the sky gate. Solve each trial to turn another gear.",
    rounds: [
      clue("Three slots turn a gear. First place 1/4 of a turn, then 2/4 more. How far has the gear turned?",
        "3/4", "parts", "One fourth and two fourths make three fourths.", "The pieces are all fourths.", "fraction"),
      trail(27, "× ⅓", 9, "scale", "One third of 27 is 9 because 9 × 3 is 27.", "Share 27 into three equal groups."),
      sum([18,26,11,31,7,23,14,53], "7 + 11 = 18. The third gear is moving!", "Try a one-digit number with a two-digit number."),
      bank([2, 3, 4, 7], ["@b + @c = @d", "@d − @a = 5", "@a × @c = 6", "@b − @a = 2"],
        "A is 2, B is 4, C is 3, and D is 7. The gate is open!", "Which of the bank digits can leave 5 after a subtraction?")
    ] },
  { id: "prism-wyrm", name: "Prism Wyrm", skill: "Crystal guardian", emblem: "✧",
    story: "Prism Wyrm has scattered the gate light into five shards. Solve a trial to restore each one.",
    rounds: [
      clue("The wyrm has 5/6 of a light beam. It shares 1/4 of a whole beam. What fraction of a whole beam is left?",
        "7/12", "fractions", "5/6 = 10/12 and 1/4 = 3/12. Subtract to get 7/12.", "Give both fractions a bottom number of 12.", "fraction"),
      trail(12.5, "× 0.8", 10, "decimalProduct", "0.8 is four fifths. One fifth of 12.5 is 2.5, and four fifths is 10.", "Eight tenths can be simplified to four fifths."),
      match([[4, 5], [5, 6], [7, 10]], [[7, 8, "87.5%"], [4, 5, "80%"], [5, 8, "0.625"]],
        "Four fifths is eighty hundredths, or 80%.", "Which fraction can be scaled to hundredths?"),
      sum([45,53,29,62,16,42,31,65], "16 + 29 = 45. You can add 30 and subtract 1.", "One of the numbers is close to a multiple of ten."),
      bank([2, 3, 5, 8], ["@a + @b = @d", "@d ÷ @c + @b = 7", "@a × @c − @b = 7", "@b + @c = @a"],
        "A is 5, B is 3, C is 2, and D is 8. The light is whole again.", "Look for a pair whose sum is another bank digit.")
    ] },
  { id: "tempest-keeper", name: "Tempest Keeper", skill: "Storm guardian", emblem: "✦",
    story: "The Tempest Keeper protects the last sky seal. Calm the storm one trial at a time.",
    rounds: [
      clue("The last battery holds 2 1/3 charges. A lightning bolt uses 5/6 of one charge. How many charges remain?",
        "3/2", "fractions", "2 1/3 is 14/6. After taking 5/6 away, 9/6 remains, which is 1 1/2.", "Write all the charge as sixths first.", "fraction"),
      trail(-6, "+ 3 × 4", 6, "order", "Multiply 3 × 4 first. Then −6 + 12 = 6.", "The multiplication is the first move."),
      match([[9, 10], [7, 5], [13, 8]], [[7, 5, "140%"], [8, 5, "1.6"], [13, 10, "130%"]],
        "Seven fifths is 1.4, or 140%. A fraction can be greater than one whole.", "Try dividing 7 by 5."),
      sum([47,72,65,76,-18,68,67,84], "65 + (−18) = 47. Take away 20 and give back 2.", "Adding a negative moves the total down."),
      bank([2, 3, 4, 7, 9], ["@a − @b = @c", "@c − @d = @e", "@a ÷ @d + @e = @c", "@d × @e − @c = 5", "@c × @b − @a = 5"],
        "A is 9, B is 2, C is 7, D is 3, and E is 4. The storm is calm.", "Start with a division that comes out a whole number, then check the subtraction rows.")
    ] }
];

// Older bookmarks still open the original delivery route and its own saved rounds.
export const legacyDelivery = { ...sunriseLevels[0], name:"Sky Mail Deliveries", theme:"clues", world:0 };
export const cloudwingIsland = {
  id:"cloudwing", name:"Cloudwing Rescue", skill:"Add fractions to rescue the flock",
  url:"./cloudwing-rescue/", theme:"cloudwing", world:0, rounds:[]
};

export const worlds = [
  { id: "sunrise", name: "Sunrise Isles", difficulty: "First flight",
    description: "Learn the trail. Find five stars to wake the clockwork guardian.",
    islands: [cloudwingIsland, ...sunriseLevels.slice(1).map((island) => ({ ...island, theme: island.id,skill:{
      trail:"Predict the glider’s landing",fractions:"Focus two matching beams",
      sums:"Balance the bridge stones",equations:"Set the gate’s runes"
    }[island.id]||island.skill }))], boss: guardians[0] },
  { id: "crystal", name: "Crystalwilds", difficulty: "Rising challenge",
    description: "Focus the crystal beacons, balance the bridges, and open the Prism Wyrm’s gate.",
    islands: crystalIslands, boss: guardians[1] },
  { id: "storm", name: "Stormspire", difficulty: "Master trials",
    description: "Guide gliders through the storm, rebuild the lanterns, and reach the Tempest Keeper.",
    islands: stormIslands, boss: guardians[2] }
].map((world, index) => ({
  ...world, index,
  islands: world.islands.map((island) => ({ ...island, world: index })),
  boss: { ...world.boss, world: index, theme: "boss", isBoss: true }
}));

export const campaignLevels = worlds.flatMap((world) => [...world.islands, world.boss]);

export function restoreProgress(saved, legacy = false) {
  const restored = Object.fromEntries([...campaignLevels, legacyDelivery].map((level) => {
    let count = saved?.[level.id];
    if (!Number.isInteger(count)) count = 0;
    // Two fraction rounds were inserted after the warm-up. Preserve the next
    // unfinished puzzle for players who had already moved past that spot.
    if (legacy && level.id === "clues" && count > 1) count = Math.min(count, 6) + 2;
    return [level.id, Math.max(0, Math.min(count, level.url ? 1 : level.rounds.length))];
  }));
  // Only previously awarded stars carry over. Optional deliveries never award a second island star.
  restored.carriedSunriseStar = Number(saved?.carriedSunriseStar === undefined
    ? restored.clues === legacyDelivery.rounds.length : saved.carriedSunriseStar === 1);
  return restored;
}

export function isComplete(level, progress) {
  if (level.id === cloudwingIsland.id) return progress.cloudwing === 1 || progress.carriedSunriseStar === 1;
  return (progress[level.id] ?? 0) >= level.rounds.length;
}

export function isWorldOpen(index, progress) {
  return worlds.slice(0, index).every((world) =>
    world.islands.every((island) => isComplete(island, progress)) && isComplete(world.boss, progress));
}

export function isLevelOpen(level, progress) {
  return isWorldOpen(level.world, progress) && (!level.isBoss ||
    worlds[level.world].islands.every((island) => isComplete(island, progress)));
}

export function nextQuest(progress, worldIndex) {
  const route = worldIndex === undefined ? campaignLevels : [...worlds[worldIndex].islands, worlds[worldIndex].boss];
  return route.find((level) => isLevelOpen(level, progress) && !isComplete(level, progress));
}

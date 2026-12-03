// Each station gives its instrument a reason to exist in its own adventure.
export const stations = {
  trail: ["Scout the switchbacks","Guide the glider to a safe ledge before the caravan follows."],
  fractions: ["Light the reef beacon","Match the two light beams so the next ferry can see the reef."],
  sums: ["Raise the harvest bridge","Balance its stone counterweight to let the fruit carts cross."],
  equations: ["Open the freight gate","Fit the gears so every lock releases and the supplies can pass."],
  "crystal-clues": ["Light the missing shelves","Restore the lamps so the cloudwings can find their scrolls."],
  "crystal-trail": ["Cross Glider Pass","Mark a safe landing for the glider carrying the crystal lamps."],
  "crystal-fractions": ["Aim the cave mirrors","Send two equal beams into the receiver to light the way out."],
  "crystal-sums": ["Cross Resonance Grove","Balance the hanging bridge so the crystal convoy can cross."],
  "crystal-equations": ["Unseal Gemlock Gate","One set of gears controls every row. Open a path for the convoy."],
  "storm-clues": ["Wake the signal lamps","Power the storm lamps so the crew can read the flight orders."],
  "storm-trail": ["Fly the gale bridges","Predict the landing before Viky carries the signal through the wind."],
  "storm-fractions": ["Aim the lightning mirrors","Join two matching beams to guide the ship between the clouds."],
  "storm-sums": ["Raise the storm bridge","Balance the two stones and carry the supplies across the gap."],
  "storm-equations": ["Open the storm vault","Turn the linked gears to open every seal on the vault."],
  copperwing: ["Free Copperwing’s gears","Each working instrument releases one shield on the clockwork guardian."],
  "prism-wyrm": ["Break the prism shields","Use the instruments to send light through the wyrm’s shields."],
  "tempest-keeper": ["Clear the storm gate","Restore the instruments to release the last guardian’s shields."]
};

export const learningMove = {
  trail:"Predict where a move on a number line will end.",
  match:"Use the same ruler to tell when two fractions cover equal lengths.",
  sum:"Find two loads that add up to a target weight.",
  bank:"Choose a number for each letter and test it in every equation."
};

// A worked example uses different quantities from the mission. These visible steps
// also remain understandable when motion is reduced or the game is muted.
export const lampModels = {
  "common-pieces": [["Rename the half","1/2 = 3/6"],["Rename the third","1/3 = 2/6"],["Join equal pieces","3/6 + 2/6 = 5/6"]],
  subtract: [["Start with quarters","3/4"],["Rename the half","1/2 = 2/4"],["Take two away","3/4 − 2/4 = 1/4"]],
  "decimal-columns": [["Use hundredths","4.50 = 450/100"],["Take away 125","450 − 125 = 325"],["Read the value","325/100 = 3.25"]],
  "unit-share": [["Start with one quarter","1/4"],["Cut it in two","2 pieces per quarter"],["Count the whole","8 pieces → 1/8 each"]],
  "part-to-whole": [["One fourth holds three","1/4 → 3"],["Make four equal shares","3 + 3 + 3 + 3"],["Count the whole rack","4 × 3 = 12"]],
  "run-engines": [["Run the two coils","2 × 3 = 6"],["Join the starting sparks","5 + 6 = 11"],["Send one away","11 − 1 = 10"]],
  "part-whole": [["Start with 12 lights","12"],["Make four equal groups","3 + 3 + 3 + 3"],["Take one group","1/4 of 12 = 3"]],
  "grade-order": [["Work inside the group","2 + 3 = 5"],["Make four groups","5 + 5 + 5 + 5"],["Charge the lamp","5 × 4 = 20"]],
  order: [["Square the two","2 × 2 = 4"],["Multiply the other pair","3 × 4 = 12"],["Join the sparks","4 + 12 = 16"]],
  percent: [["Split 40 into ten groups","40 ÷ 10 = 4"],["Ten percent is one group","10/100 = 1/10"],["Take one group","4 sparks"]],
  signed: [["Run the multiplier","2 × 4 = 8"],["Start left of zero","−3"],["Move eight right","−3 + 8 = 5"]],
  "inverse-percent": [["25% is one quarter","25/100 = 1/4"],["One quarter has 8","8 + 8 + 8 + 8"],["Rebuild the whole","4 × 8 = 32"]],
  "divide-fraction": [["Use equal quarters","1/2 = 2/4"],["Fit one full group","3/4 − 2/4 = 1/4"],["Count the groups","1 whole group + 1/2 group = 3/2"]],
  "decimal-product": [["Split the charge","1.5 = 1 + 0.5"],["Double each part","2 + 1"],["Join the parts","3 units"]]
};

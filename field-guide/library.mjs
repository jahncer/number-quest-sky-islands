// Original learning activities. Each submitted response belongs to a stable mission and step.
export const terms = ["Set out", "Build & compare", "Follow the river", "Make & share"];
export const subjects = {
  geography: {
    name: "Geography",
    place: "Hudson River Boathouse",
    cover: "boathouse-crew.webp",
    intro: "Choose a dock, send a ferry, and help a river community.",
  },
  math: {
    name: "Math",
    place: "Sky Islands",
    cover: "../viky-and-kiwi-dock.jpg",
    intro: "Build cargo holds, share supplies, and chart a flight.",
  },
  reading: {
    name: "Reading & writing",
    place: "Dispatch Library",
    cover: "library.webp",
    intro: "Open lost letters. Piece together the clues and send your own dispatch.",
  },
  science: {
    name: "Science",
    place: "Field Station",
    cover: "lab.webp",
    intro: "Run field investigations and use the evidence to solve a mystery.",
  },
  history: {
    name: "History & societies",
    place: "Museum of the Americas",
    cover: "museum.webp",
    intro: "Handle evidence with care and decide what belongs on a museum label.",
  },
  studio: {
    name: "Arts & practical skills",
    place: "Maker’s Wharf",
    cover: "studio.webp",
    intro: "Compose, move, design, and debug with tools on and off the tablet.",
  },
};
export const sources = {
  math: [
    "NY grade 5 mathematics",
    "https://www.nysed.gov/sites/default/files/programs/curriculum-instruction/nys-math-standards-grade-5-crosswalk.pdf",
  ],
  reading: [
    "NY English language arts",
    "https://www.nysed.gov/sites/default/files/programs/standards-instruction/nys-next-generation-ela-standards.pdf",
  ],
  science: [
    "NY P–12 science standards",
    "https://www.nysed.gov/sites/default/files/programs/curriculum-instruction/p-12-science-learning-standards.pdf",
  ],
  history: [
    "NY K–8 social studies framework",
    "https://www.nysed.gov/sites/default/files/programs/curriculum-instruction/ss-framework-k-8a2.pdf",
  ],
  geography: [
    "NY K–8 social studies framework",
    "https://www.nysed.gov/sites/default/files/programs/curriculum-instruction/ss-framework-k-8a2.pdf",
  ],
  studio: [
    "NY middle-level program guidance",
    "https://www.nysed.gov/standards-instruction/middle-level-grades-5-8-requirements-section-1004",
  ],
};
const choose = (prompt, correct, why, alternatives) => ({
  type: "choose",
  prompt,
  correct,
  why,
  alternatives,
});
const order = (prompt, sequence, why) => ({ type: "order", prompt, sequence, why });
const record = (prompt, starter, lookFor, clue) => ({ type: "record", prompt, starter, lookFor, clue });
const build = (prompt, unit, goal, max, why, clue) => ({ type: "build", prompt, unit, goal, max, why, clue });
const task = (id, subject, term, title, standard, goal, clue, steps, source) => ({
  id,
  subject,
  term,
  title,
  standard,
  goal,
  clue,
  steps,
  source,
});
export function fieldNoteFor(mission, index) {
  return mission.steps?.[index]?.clue ?? mission.clue;
}

const mesa = [
  "Mesa Verde National Park",
  "https://www.nps.gov/meve/learn/management/worldheritage_meve.htm",
];
const burial = [
  "African Burial Ground National Monument",
  "https://www.nps.gov/afbg/learn/historyculture/archaeology.htm",
];
const canada = [
  "Government of Canada",
  "https://www.canada.ca/en/democratic-institutions/services/democracy-canada.html",
];
export const missions = [
  {
    id: "harbor-mysteries",
    harbor: "dispatch",
    subject: "reading",
    term: 1,
    title: "Harbor mysteries",
    standard: "5R1 · using details to make an inference",
    goal: "Match a courier’s note to what you see through a spyglass to find a missing mailbag and map.",
    clue: "Read what the courier noticed. Compare the same moment in two places before deciding where to search.",
    steps: [
      { id: "mailbag", type: "harbor", prompt: "The missing mailbag",
        goal: "Compare the paper under two benches with the courier’s rainy-day note.",
        clue: "Look under each bench after the rain. What happened to the paper in each place?",
        lookFor: "Finding the bag records a search. To show the inference, connect the dry paper in the note to the sheltered bench." },
      { id: "map", type: "harbor", prompt: "The missing map",
        goal: "Watch the ferry from two windows and find the view the courier described.",
        clue: "Look through each window. Can you see the ferry the whole time?",
        lookFor: "Listen for how the lighthouse hid the ferry from one window. Recovering the map alone leaves the reasoning unverified." },
    ],
  },
  {
    id: "ferry-deliveries",
    harbor: "ferry",
    subject: "studio",
    term: 1,
    title: "Ferry deliveries",
    standard: "4–6.CT.9 prerequisite · tracing and fixing a sequence",
    source: ["NY grades 4–6 computer science and digital fluency",
      "https://www.nysed.gov/sites/default/files/programs/standards-instruction/computer-science-digital-fluency-standards-4-6.pdf#page=4"],
    goal: "Build a program to deliver a crate, then fix the crew’s plan for the trip home.",
    clue: "Check where the ferry and crate start. Each command runs where the previous command leaves them.",
    steps: [
      { id: "outbound", type: "harbor", prompt: "The repair dock delivery",
        goal: "Give a ferry commands that bring a crate to the repair crew.",
        clue: "Find the crate and the empty ferry. What should your first command change?",
        lookFor: "Observe a running program that delivers cargo. A successful trip records the working sequence." },
      { id: "return", type: "harbor", prompt: "The return delivery",
        goal: "Change the crew’s program so its tools reach the supply dock.",
        clue: "The tools are already on the ferry. Watch what each command tries to do.",
        lookFor: "See how the child changes the crew’s draft for a ferry that already has cargo aboard." },
    ],
  },
  task(
    "dock",
    "geography",
    3,
    "Captain the river ferry",
    "5.4a, 5.4c",
    "Find a landing where the shore and the road work for your ferry’s passengers or cargo.",
    "Read a map legend. Try a dock and watch the ferry.",
    [],
    [
      "NYS DEC · Hudson River access",
      "https://dec.ny.gov/nature/waterbodies/oceans-estuaries/hudson-river-estuary-program/access",
    ],
  ),
  task(
    "decimal",
    "math",
    1,
    "The scale keeper",
    "NY-5.NBT.1–7",
    "Help the crew compare crate weights and work out how much a shipment weighs.",
    "At the scale, one tenth is ten hundredths. The labels 0.40 and 0.4 describe the same mass.",
    [
      choose(
        "Which crate is heavier?",
        "0.405 kg",
        "Write both to thousandths: 405 thousandths exceeds 400.",
        [
          ["0.40 kg", "Add a zero on the right of 0.40 and compare the thousandths."],
          ["They balance", "Compare the digit just after the hundredths place."],
        ],
      ),
      build(
        "Each weight is one tenth of a kilogram. Balance a 0.7 kg parcel.",
        "tenth",
        7,
        10,
        "Seven tenths balance 0.7 kg.",
        "This parcel weighs 0.7 kg. Every weight you add to the other pan is one tenth of a kilogram.",
      ),
      record(
        "Two crates weigh 1.25 kg and 0.8 kg. Estimate their total, then show the exact mass.",
        "My estimate is … My total is …",
        "Look for about 2 kg and exactly 2.05 kg, with aligned decimal places.",
        "The new crates weigh 1.25 kg and 0.8 kg. Round the weights for an estimate, then line up their place values to add.",
      ),
    ],
  ),
  task(
    "rules",
    "math",
    1,
    "The two signal towers",
    "NY-5.OA.1–3",
    "Work out how two towers add lights each time the bell rings.",
    "Both towers start at zero. East adds 2 lights per bell. West adds 4.",
    [
      order("Build the East tower’s first four counts.", ["0", "2", "4", "6"], "Each bell adds two."),
      choose(
        "East has 6 lights. How many does West have at the same bell?",
        "12",
        "West lights twice as many at every bell.",
        [
          ["8", "Eight is West at the second bell."],
          ["10", "Count West in groups of four."],
        ],
      ),
      record(
        "Invent two new tower rules. Show three matching pairs and tell a partner the relationship.",
        "My rules are … My pairs are …",
        "Check each pair using the same bell number. Ask how one sequence relates to the other.",
      ),
    ],
  ),
  task(
    "fraction",
    "math",
    2,
    "The fuel exchange",
    "NY-5.NF.1–2",
    "Help Viky measure fuel when two gauges divide the same tank into different parts.",
    "A tank can be divided into six equal cells. One third fills two cells. One half fills three.",
    [
      build(
        "The tank holds 1/3 plus 1/2. Fill that many sixths.",
        "sixth",
        5,
        6,
        "Two sixths and three sixths fill five sixths.",
      ),
      choose(
        "Should 1/3 + 1/2 fit inside one tank?",
        "Yes, with room left",
        "Five sixths is smaller than one whole.",
        [
          ["No, it takes two tanks", "Both amounts refer to the same tank."],
          ["It fills exactly one", "Count how many of the six cells are empty."],
        ],
      ),
      record(
        "Your next tank starts 3/4 full. You use 1/3 of a whole tank. Show what remains.",
        "I divided the tank into …",
        "A model in twelfths leaves five twelfths. Ask why the leftover is less than one half.",
      ),
    ],
  ),
  task(
    "shares",
    "math",
    3,
    "The bread ferry",
    "NY-5.NF.3–7",
    "Help the baker share bread fairly, even when a crew gets part of a loaf.",
    "A unit fraction is one equal part of a whole. Dividing can ask how much each crew gets or how many portions fit.",
    [
      choose(
        "Share 1/3 loaf equally between two crews. What does each get?",
        "1/6 of a loaf",
        "Cutting the third in half gives each crew one sixth.",
        [
          ["2/3 of a loaf", "Each crew gets less than the third you started with."],
          ["1/3 of a loaf", "There is just one third to share."],
        ],
      ),
      build(
        "Serve two whole loaves in thirds. Count the portions.",
        "portion",
        6,
        9,
        "Three portions per loaf, six portions altogether.",
      ),
      record(
        "A recipe uses 3/4 cup of oats. Make half a batch. Draw how much you need.",
        "Half of three fourths is …",
        "Look for three eighths and an explanation of why scaling by one half shrinks the amount.",
      ),
    ],
  ),
  task(
    "volume",
    "math",
    4,
    "The cargo hold",
    "NY-5.MD.3–5",
    "Help Viky operate the cargo crane. Predict how many cubes fit, then load the supply ferry.",
    "Viky packs cubes with no gaps. A layer 3 cubes long and 2 wide holds six cubes.",
    [
      build(
        "Build a hold with three layers of six. Add the layers.",
        "layer of 6 cubes",
        3,
        5,
        "Three layers of six occupy 18 cubic units.",
      ),
      choose(
        "A hold has a base of 8 square units and height 2 units. What is its volume?",
        "16 cubic units",
        "Each of two layers contains eight unit cubes.",
        [
          ["10 cubic units", "The base is repeated for every layer."],
          ["16 square units", "Volume counts three-dimensional cubes."],
        ],
      ),
      record(
        "Sketch two different holds that each fit 24 unit cubes. Label their dimensions.",
        "One hold measures … Another measures …",
        "Examples include 2 × 3 × 4 and 1 × 4 × 6. Check each product.",
      ),
    ],
  ),
  task(
    "measure",
    "math",
    3,
    "The rope ledger",
    "NY-5.MD.1–2",
    "Use the rope measurements to find which lengths the crew has and how much rope there is.",
    "Four leftover ropes measure 1/2, 1/4, 1/2 and 3/4 meter. A line plot puts one mark above a length for each rope.",
    [
      build("Place the marks above 1/2 meter.", "mark", 2, 4, "Two ropes have length one half meter."),
      choose(
        "How much longer is the longest rope than the shortest?",
        "1/2 meter",
        "Three quarters minus one quarter leaves two quarters.",
        [
          ["1 meter", "Compare the gap between the two marks."],
          ["1/4 meter", "That is the shortest rope itself."],
        ],
      ),
      record(
        "Draw the full line plot. Convert the combined rope to centimeters using 100 cm per meter.",
        "The four ropes total …",
        "The line plot has counts 1, 2, 1. Together the lengths make 2 meters, or 200 centimeters.",
      ),
    ],
  ),
  task(
    "chart",
    "math",
    4,
    "Plot the sky route",
    "NY-5.G.1–4",
    "Guide Viky with pairs of numbers and use the corners to map a shape.",
    "On this flight chart, the first number counts steps east, the second steps north. Begin at (0, 0).",
    [
      {
        type: "plot",
        prompt: "Tap the spot three east and two north. Launch Viky at (3, 2).",
        why: "Three east selects the column. Two north selects the row.",
      },
      choose(
        "Which family includes every square?",
        "Rectangles",
        "A square has four right angles, so it meets the rectangle rule.",
        [
          ["Triangles", "Count the sides of a square."],
          ["Five-sided figures", "A square has four sides."],
        ],
      ),
      record(
        "Draw a rectangle with corners (1,1), (4,1), (4,3) and one missing corner. Mark it.",
        "My last corner is … because …",
        "Look for (1,3). Ask the child to trace the horizontal and vertical sides.",
      ),
    ],
  ),
  task(
    "dispatch",
    "reading",
    1,
    "Wet footprints at the dock",
    "5R1–3, 5R6",
    "Follow a trail in the story to work out how someone moved the mailbag.",
    "Viky found the mailbag dry. Beside it lay a dripping glove. A line of wet prints led from the dock to the little roof. Rain ticked on the boards.",
    [
      choose(
        "Pin the clue that someone carried the bag out of the rain.",
        "Wet prints lead to the roof",
        "The path connects the wet dock with shelter.",
        [
          ["Rain ticked on boards", "This tells us about the weather, but gives no path."],
          ["The roof was little", "Size alone does not explain where anyone went."],
        ],
      ),
      order(
        "What happened to the mailbag? Put the three events in order.",
        ["Rain reached the dock", "Someone moved the bag", "The roof kept it dry"],
        "This sequence fits the dry bag and the wet trail.",
      ),
      record(
        "Pretend the wet glove is yours. What happens next? Tell it as “I” and use one clue from the story.",
        "I reached the dock when …",
        "Listen for the narrator’s perspective and a detail consistent with the printed clues.",
      ),
    ],
  ),
  task(
    "word",
    "reading",
    1,
    "Signals in the fog",
    "5RF3–4, 5R4",
    "Help Viky read an unfamiliar signal by finding familiar pieces inside a word.",
    "The signal read: “The lamp reappeared above the fog.” The prefix re- often means again.",
    [
      choose(
        "The lamp reappeared. Which word part tells Viky it appeared again?",
        "re-",
        "The lamp appeared again.",
        [
          ["lamp", "Lamp names the object."],
          ["-ed", "This ending places the action in the past."],
        ],
      ),
      order(
        "Build the word misreading. Put its three word parts in reading order.",
        ["mis-", "read", "-ing"],
        "The root gives the action and mis- signals that something went wrong.",
      ),
      record(
        "Read this fresh dispatch to a partner: “The keeper unpacked the lantern and relit it.” Show how one word part helped.",
        "The part … helped me read …",
        "For a decoding sample, listen to the child read fresh text. Note any narration used and revisit with a new passage.",
      ),
    ],
  ),
  task(
    "letter",
    "reading",
    2,
    "Letters from the lock",
    "5W1–5, 5R8",
    "Persuade the lock keeper to shelter the bench using a fact from the ferry log.",
    "The ferry camp can add a sheltered bench or a second bell. A passenger log says six crews waited in the rain. The keeper says the current bell is audible from the shore.",
    [
      choose(
        "Viky wants a roof over the waiting bench. Which clue gives the keeper a reason to build one?",
        "Six crews waited in rain",
        "That observation gives a reason for a covered place to wait.",
        [
          ["The camp has a name", "The name tells us little about this need."],
          ["The keeper heard the bell", "This describes a sound rather than wet passengers."],
        ],
      ),
      order(
        "Help Viky ask the keeper for a roof. Put the parts of the letter in order.",
        ["State the request", "Explain a reason with evidence", "Close with an action"],
        "A reader can follow the proposal and decide what to do.",
      ),
      record(
        "Ask the keeper for a shelter. Use one fact from the log. Read your letter back and improve one detail.",
        "Dear keeper, I think … The log shows …",
        "Look for a clear proposal, evidence, and a revision that helps the audience.",
      ),
    ],
  ),
  task(
    "research",
    "reading",
    3,
    "The source satchel",
    "5W5–7, 5R7–9",
    "Find out how many cyclists crossed and where they waited by comparing two records.",
    "Two fictional field records cover one crossing. A dated ferry log counts 12 cyclists on Tuesday. A sketch shows where bikes wait by the ramp.",
    [
      choose(
        "Which source answers “How many cyclists crossed Tuesday?”",
        "The dated log",
        "A count with a date answers that question.",
        [
          ["The ramp sketch", "The sketch shows location."],
          ["A blank ticket", "It has no recorded count."],
        ],
      ),
      choose(
        "Which question needs both records?",
        "How many cyclists came and where did they wait?",
        "One source supplies the count and the other supplies the location.",
        [
          ["How tall is the keeper?", "Neither record gives a height."],
          ["What happened Wednesday?", "Both records concern Tuesday."],
        ],
      ),
      record(
        "Tell Viky how many cyclists came and where they waited. Give one sentence about the log and one about the sketch.",
        "According to the ferry log … The sketch adds …",
        "Check that the count and waiting area are supported and both sources are named.",
      ),
    ],
  ),
  task(
    "council",
    "reading",
    4,
    "The storytellers’ council",
    "5SL1–6, 5W3–4, 5R5",
    "Help the crew tell a lost-bell story that another storyteller can build on.",
    "A courier tale begins with a lost bell, turns when a child notices a ripple, and ends with a bell recovered from a shallow stream.",
    [
      order(
        "Tell the lost-bell story. Which scene happens first, next, and last?",
        ["The bell is missing", "A ripple reveals a clue", "The bell is found"],
        "The middle event makes the ending possible.",
      ),
      choose(
        "Which reply builds on another storyteller’s idea?",
        "Your ripple clue fits. What made the water move?",
        "It names the idea and asks a focused question.",
        [
          ["I did not listen", "Ask for the idea again before extending it."],
          ["Everyone must use my ending", "Invite the other person to explain their ending."],
        ],
      ),
      record(
        "Invent a new ending for the lost bell. Tell a partner or a toy. What might your listener ask? Change a line to answer.",
        "When the ripple appeared …",
        "Listen for sequence, an answer to the question, and a revision. For wider reading, connect this scene to a complete book read together.",
      ),
    ],
  ),
  task(
    "matter",
    "science",
    1,
    "The sealed jar",
    "5-PS1-1–4",
    "Use a scale to see whether the total mass changes when materials move or change form.",
    "A closed jar holding water and a sugar cube weighs 230 g. Viky swirls it without spilling. The sugar dissolves.",
    [
      choose(
        "Weigh the sealed jar, swirl it and check its mass again.",
        "230 g",
        "The sugar is still in the closed jar even when it is hard to see.",
        [
          ["Less than 230 g", "No material left the jar."],
          ["More than 230 g", "Nothing was added to the closed jar."],
        ],
      ),
      {
        type: "experiment",
        prompt: "Balance Viky’s cargo tray",
        clue: "This tray starts with a 180 g jar and a 40 g cup. Pour water from the jar into the cup. Both containers belong on the same side of the scale.",
        why: "Moving water between the containers changes the separate readings. Their combined mass stays at 220 g.",
      },
      record(
        "Picture ice melting inside a sealed jar. Show the jar before and after. What will the scale read compared with the start? Why?",
        "I predict … because …",
        "Look for the same mass with a change of state. Distinguish a prediction from a measurement.",
        "This time the closed jar holds ice. Compare the same jar before and after its ice melts. The lid stays shut.",
      ),
    ],
  ),
  task(
    "garden",
    "science",
    2,
    "The garden exchange",
    "5-PS3-1, 5-LS1-1, 5-LS2-1",
    "Follow energy into a rabbit’s food and trace what happens when a leaf breaks down.",
    "A bean plant uses light energy. Much of the material for its growth comes from air and water. A rabbit eats the leaves.",
    [
      order(
        "Where does the rabbit’s energy come from? Put the three cards in the order the energy travels.",
        ["Sunlight", "Bean plant", "Rabbit"],
        "The plant captured sunlight and the rabbit gets energy through food.",
      ),
      choose(
        "Which supplies most of the material for a growing plant?",
        "Air and water",
        "The plant uses matter from air and water to build new material.",
        [
          ["Sunlight alone", "Sunlight supplies energy."],
          ["Only soil", "Plants need minerals, but these explain little of their mass."],
        ],
      ),
      record(
        "A leaf falls in a garden. Show how a decomposer, such as a fungus, breaks it down. Use arrows to follow what the leaf is made of.",
        "A fallen leaf …",
        "Look for matter moving among living things and their environment. Ask separately where energy entered.",
      ),
    ],
  ),
  task(
    "water",
    "science",
    3,
    "The watershed window",
    "5-ESS2-1–2, 5-ESS3-1",
    "Map Earth’s fresh water and investigate what rain can carry into a river.",
    "Imagine 100 equal drops representing Earth’s water. About 97 are salty and about 3 are fresh. Some fresh water is underground or frozen.",
    [
      build(
        "Imagine all Earth’s water fits in 100 equal drops. How many dots should you mark as fresh water?",
        "fresh drop",
        3,
        10,
        "About three of the hundred are fresh. Most water is salty.",
      ),
      choose(
        "After heavy rain, soil washes from a slope into a river. Which systems interact here?",
        "Water and land",
        "Flowing water carries soil from the slope.",
        [
          ["Only space and stars", "Look for the two materials named in the observation."],
          ["Only living things", "The observation describes soil and moving water."],
        ],
      ),
      record(
        "Picture one riverbank with plants and one with bare soil. Predict what rain will wash into the river from each. How could you check?",
        "I would compare …",
        "Look for a plausible land-water-life link and an observation that could test it.",
      ),
    ],
  ),
  task(
    "sky",
    "science",
    4,
    "The shadow observatory",
    "5-PS2-1, 5-ESS1-1–2",
    "Use shadow measurements and a lamp to investigate what you see in the sky.",
    "A keeper measured the same stick on a clear day. Morning shadow: 8 units. Near midday: 3. Afternoon: 7.",
    [
      choose(
        "Check the three lengths in Viky’s shadow log. Which statement fits what happened that day?",
        "The shortest sampled shadow was near midday",
        "Three units is shorter than eight and seven.",
        [
          ["The shadow never changes", "The recorded values differ."],
          ["Every day has these exact lengths", "The measurements describe one day."],
        ],
      ),
      choose(
        "Why does our Sun look much brighter than many other stars?",
        "It is much closer to Earth",
        "Apparent brightness can depend on distance.",
        [
          ["Every other star is unlit", "Other stars give off light too."],
          ["Earth makes the Sun shine", "The Sun produces its own light."],
        ],
      ),
      record(
        "Draw a bar for each shadow in the log. Label the times and lengths. When would you measure the shadow next?",
        "My next observation would be …",
        "Check axes and units. Ask what changes and what should stay the same for comparison.",
      ),
    ],
  ),
  task(
    "engineer",
    "science",
    4,
    "The ferry test bench",
    "3–5-ETS1-1–3",
    "Help the builders compare two boat designs by giving them the same cargo test.",
    "Two model boats must carry six counters. You can change hull width. Keep the material and the test load the same.",
    [
      choose(
        "Test whether a wider boat carries six counters better. Which part should be different on your two boats?",
        "Hull width",
        "Changing one feature lets you investigate its effect.",
        [
          ["Every feature and the load", "Several changes make the cause hard to identify."],
          ["The number of test counters", "Keep the test load the same."],
        ],
      ),
      order(
        "Put the boat test in order. What must the builders decide before they try either hull?",
        [
          "State the success rule",
          "Test both hulls under the same conditions",
          "Use the results to revise",
        ],
        "A shared criterion lets you compare the designs.",
      ),
      record(
        "Build two folded-paper cargo trays. Try the same six counters in each. Record what happened and one revision.",
        "Tray A … Tray B … Next I would …",
        "Ask for observed results, the shared conditions and a change justified by the test.",
      ),
    ],
  ),
  task(
    "curator",
    "history",
    1,
    "The curator’s evidence",
    "5.1–5.2",
    "Frame a detail in a room sketch. Choose a label you can prove from what you see.",
    "At Mesa Verde in today’s Colorado, Ancestral Pueblo people farmed and built communities. Descendant Pueblo communities live today. This practice exhibit includes a sketch of stone rooms.",
    [
      choose(
        "Which label describes something a visitor can point to in the room sketch?",
        "Rooms have stone walls",
        "The wall material is a visible feature.",
        [
          ["We know each builder’s name", "A wall sketch does not supply names."],
          ["Everyone had the same job", "The drawing alone cannot establish that."],
        ],
      ),
      choose(
        "Viky wants to learn which plants people grew. Which find would help?",
        "Plant remains from a documented site",
        "Their context can help researchers investigate plants people used.",
        [
          ["A modern blank envelope", "The envelope has no connection to the question."],
          ["A guess about the weather", "Seek evidence with a known place and context."],
        ],
      ),
      record(
        "Make a label for the rooms. Say one thing you see and one thing you wonder. Use Viky’s field notes to connect the rooms to Pueblo people today.",
        "I can see … I wonder …",
        "Separate evidence from inference. Avoid suggesting the people vanished when families moved.",
      ),
    ],
    mesa,
  ),
  task(
    "memory",
    "history",
    2,
    "A memorial label",
    "5.3",
    "Use a memorial’s account to explain how a rule affected people mourning in colonial New York.",
    "In colonial New York, enslaved Africans were denied freedom. Africans used a burial ground outside the city. The National Park Service describes restrictions even on gatherings to mourn.",
    [
      choose(
        "Which detail shows how a rule limited what people could do when someone died?",
        "Authorities limited funeral gatherings",
        "That rule interfered with how people could mourn.",
        [
          ["The city was near water", "Location alone says little about the restriction."],
          ["The account is on a web page", "Its format does not identify an effect."],
        ],
      ),
      choose(
        "Whose voices should the museum include to explain what the burial ground means to people?",
        "African and descendant community perspectives",
        "A fuller account includes people affected and those who preserve their histories.",
        [
          ["Only a governor’s orders", "Orders tell only part of the story."],
          ["A fictional quote labeled as fact", "Label uncertainty and seek attributable evidence."],
        ],
      ),
      record(
        "Write one sentence about what the National Park Service tells us. Add one respectful question that its account leaves open.",
        "The National Park Service describes … I would also want to know …",
        "Look for an accurate detail and an honest question. People’s suffering is handled through evidence and discussion.",
      ),
    ],
    burial,
  ),
  task(
    "culture",
    "history",
    3,
    "A living community label",
    "5.5",
    "Help visitors compare two Pueblo communities using what each says about itself.",
    "Descendants of Ancestral Pueblo people include Hopi, Zuni, Acoma and other Pueblo peoples. One photograph of one place cannot represent every community.",
    [
      choose(
        "A museum has one photo of one Pueblo place. Which caption can the photo support?",
        "This image shows one place at one time",
        "It describes the scope of the evidence.",
        [
          ["Every Pueblo community looks identical", "A single image cannot support that claim."],
          ["These cultures exist only in the past", "Descendant communities are living communities."],
        ],
      ),
      choose(
        "You want to compare how two communities describe themselves. What would you look for next?",
        "A community’s own account with its author and date",
        "It adds an identifiable perspective.",
        [
          ["An anonymous guess", "Its origin and evidence are unclear."],
          ["The same image twice", "A duplicate adds no second perspective."],
        ],
      ),
      record(
        "Choose two accounts with a partner. Name each community and who tells its story. Give one similarity or difference you found in the accounts.",
        "Our first source is … The second shows …",
        "Check that both sources and communities are identified. Avoid generalizing to every person.",
      ),
    ],
    mesa,
  ),
  task(
    "civic",
    "history",
    4,
    "The council desk",
    "5.6–5.7",
    "Find out who voters elect, then weigh a benefit and a cost of a crew ferry.",
    "In Canada, voters elect members of the House of Commons. In the United States, voters elect members of the House of Representatives. A fictional local crew is preparing a ferry proposal.",
    [
      choose(
        "Read the field clues about voters in Canada and the United States. What do they have in common?",
        "Voters elect members of both named bodies",
        "The evidence identifies one similarity.",
        [
          ["The two governments are identical", "One similarity does not establish every feature."],
          ["Nobody votes", "Both descriptions include voters."],
        ],
      ),
      order(
        "Trace an apple shipment to a customer.",
        ["Grower harvests apples", "Ferry carries crates", "Market offers apples to customers"],
        "Producers, transportation and buyers are connected.",
      ),
      record(
        "Should the crew start a ferry? Name one benefit and one cost. What fact would help you decide?",
        "A ferry could … It would also …",
        "Look for a stated benefit, a cost or alternative, and a relevant question.",
      ),
    ],
    canada,
  ),
  task(
    "rhythm",
    "studio",
    1,
    "The launch rhythm",
    "Arts · music and performance",
    "Give the crew a signal to leave port and change it to call the ferry home.",
    "Viky needs a four-beat launch signal. A rest is a silent beat. Clap, point, tap a surface or use an accessible switch.",
    [
      order(
        "Rehearse Kiwi’s cue in this order: tap, rest, clap, ring.",
        ["Tap", "Rest", "Clap", "Ring"],
        "A rest takes its place in the pulse.",
      ),
      {
        type: "compose",
        prompt: "Invent a departure call for the crew",
        why: "Your crew’s four-beat signal is saved.",
      },
      record(
        "Bring the ferry home with a new call",
        "For arrival I changed …",
        "Compare the two signals. Did the child move the rest to the lookout’s beat while preserving the other sounds?",
      ),
    ],
  ),
  task(
    "banner",
    "studio",
    2,
    "The sail atelier",
    "Arts · visual design and critique",
    "Design a crew flag that a lookout can recognize from across the water.",
    "A sailmaker wants a mark that can be seen across the water. Try a large, simple shape against a different lightness of cloth.",
    [
      choose(
        "Which flag mark would stand out on a dark green sail?",
        "A large cream-colored sun",
        "The clear outline and lightness contrast help the shape stand out.",
        [
          ["A tiny dark green dot", "The mark blends into the cloth."],
          ["Thin dark green threads", "The similar lightness makes the details hard to see."],
        ],
      ),
      record(
        "Sketch or describe a flag for your crew. Give it one detail that has meaning to you.",
        "My mark is … because …",
        "Look for an intentional choice. Accept any design the child can explain.",
      ),
      record(
        "Look at your flag from across the room. Which part is hard to see? Change it and try again.",
        "From far away I noticed … I changed …",
        "Keep the first and revised versions, or describe both.",
      ),
    ],
  ),
  task(
    "debug",
    "studio",
    3,
    "The ferry command puzzle",
    "NY digital fluency · grades 4–6",
    "Give a ferry commands it can follow and fix a step that would spoil the delivery.",
    "The ferry does exactly one command at a time. It can pick up cargo only at the dock where the cargo is waiting. A load on deck travels with the ferry.",
    [
      order(
        "Put the ferry’s commands in order to deliver the crate across the river.",
        ["Load cargo", "Cross the river", "Unload cargo"],
        "The cargo reaches the opposite bank before unloading.",
      ),
      choose(
        "A program unloads before it crosses. What should change?",
        "Move Unload after Cross",
        "That change delivers the cargo to the far bank.",
        [
          ["Add another Unload at the start", "The boat still has nothing to deliver."],
          ["Rename the boat", "The commands would run in the same order."],
        ],
      ),
      record(
        "Write directions for a partner to deliver a paper token. Ask them to follow exactly. Fix one confusing step.",
        "My first sequence … My fix …",
        "Check whether another person can follow the revised algorithm.",
      ),
    ],
  ),
  task(
    "movement",
    "studio",
    2,
    "The crew trail",
    "Health and PE · cooperative movement",
    "Lead a crew trail and change a move so your partner can join in.",
    "Set up a clear space with an adult. Choose seated, standing, wheeled or tabletop actions that work for your crew.",
    [
      choose(
        "Your crew is about to move together. What should everyone agree on before starting?",
        "Space, roles and a stop signal",
        "Everyone can participate and pause the activity.",
        [
          ["A rule against resting", "A stop signal should work for everyone."],
          ["One movement everyone must copy", "Offer more than one way to participate."],
        ],
      ),
      record(
        "Lead a partner through a three-action trail. You can gesture or point to guide them.",
        "Our three actions …",
        "Observe cooperation and a suitable physical action with the adult supervising.",
      ),
      record(
        "Swap roles and adapt one action for your partner. What helped both people participate?",
        "We changed …",
        "Look for respectful communication and an adaptation agreed on by the partners.",
      ),
    ],
  ),
  task(
    "crew",
    "studio",
    4,
    "Crew for a day",
    "Career development and family skills",
    "Choose jobs for a launch crew and decide how to use its six boards.",
    "The landing needs a route, a loading plan and a welcome sign. You have six boards to share between a ramp and sign supports.",
    [
      choose(
        "Who checks how a boat will reach its landing?",
        "The route planner",
        "The route planner studies the crossing and the approach.",
        [
          ["Only the sign painter", "A sign helps people locate the dock."],
          ["Nobody", "A shared job still needs someone to check the route."],
        ],
      ),
      build(
        "You have six boards. Four are needed for the ramp. How many can you set aside for signs?",
        "board",
        2,
        6,
        "Six minus four leaves two boards.",
      ),
      record(
        "Plan a pretend launch with a partner. Pick a job each. Tell what you can build with your boards and what will have to wait.",
        "My job … Their job … We gave up …",
        "Look for a fair division of responsibility and a reason for a resource choice.",
      ),
    ],
  ),
  task(
    "words",
    "studio",
    1,
    "The welcome desk",
    "Language connections · local program",
    "Guide a visitor to the dock with words, a picture or a gesture.",
    "A visitor is looking for the ferry. Pointing at a dock symbol, saying a familiar word and tracing a path can all help.",
    [
      choose(
        "Which sign would help someone still learning the written word for dock?",
        "A dock picture next to the word",
        "Two representations can connect a familiar place with new language.",
        [
          ["A blank board", "There is no clue to the destination."],
          ["Tiny writing far away", "Visitors need to see the sign."],
        ],
      ),
      record(
        "Make a welcome sign in a language you know or are learning. Add a drawing and check a word with a trusted speaker or class resource.",
        "My sign says …",
        "Ask how the picture and wording connect. Agree on the learning goal with the language teacher.",
      ),
      record(
        "Use your sign to guide someone to the dock. Ask which picture, word or gesture helped them find it.",
        "My partner used …",
        "Observe whether the partner can locate the place. Accept speech, gesture and assistive communication.",
      ),
    ],
  ),
  task(
    "orders",
    "math",
    1,
    "The quartermaster’s order",
    "NY-5.NBT.5–6",
    "Help the quartermaster count the apples in an order and pack them into equal crates.",
    "The crew orders 24 crates of 16 apples. Split 16 into 10 and 6 to work with smaller products.",
    [
      choose(
        "Which pair of products makes the full order?",
        "24 × 10 and 24 × 6",
        "Ten groups and six groups together account for all sixteen.",
        [
          ["24 + 10 and 24 + 6", "Each part needs 24 copies."],
          ["24 × 10 and 6", "Six crates have more than six apples."],
        ],
      ),
      choose(
        "A second order has 432 apples. With 18 in each crate, how many full crates?",
        "24 crates",
        "18 × 20 = 360 and 18 × 4 = 72. Together they make 432.",
        [
          ["20 crates", "That accounts for 360 apples."],
          ["42 crates", "Estimate using about 20 apples per crate."],
        ],
      ),
      record(
        "Design an order that uses a two-digit crate size. Give the total and challenge a partner to recover the number of crates.",
        "My order has …",
        "Check that dividing the total by the crate size produces the intended count.",
      ),
    ],
  ),
  task(
    "book",
    "reading",
    1,
    "The bell under the floor",
    "5R1–6, 5W4",
    "Use two moments from Nia’s story to show how she changes.",
    "One: Every dawn, Nia polished the harbor bell until it shone. On foggy mornings her grandfather rang it to guide the ferry home. “One day,” she told the gulls, “they will hear me ring it.”\n\nTwo: On the thickest morning of the year, the bell rope slipped through a crack in the floor. Nia tugged until her palms stung. Outside, the pilot sounded a horn. Nia spotted the empty tin cups drying by the stove. She hung three from the rail and struck them with a spoon. Tin voices carried over the water. The horn answered.\n\nThree: When the ferry docked, the pilot leaned out. “Who built the little bells?” Nia looked at the cups, blackened from years of tea. She had wanted everyone to see her at the big bell. Instead, she showed a young deckhand where to tap the smallest cup. The next morning, two sets of hands made music on the rail.",
    [
      choose(
        "Nia faces a problem in the fog. Which moment changes what happens next?",
        "Nia turns the cups into a signal",
        "Her solution gives the pilot a sound to follow.",
        [
          ["Nia polishes the bell", "That shows her routine before the problem."],
          ["The gulls sit nearby", "The gulls do not solve the problem."],
        ],
      ),
      choose(
        "Which detail at the end shows Nia sharing something she learned?",
        "She shows the deckhand where to tap",
        "Passing on her discovery shows how her ambition has changed.",
        [
          ["Her palms sting", "That detail shows effort and frustration."],
          ["The cups were used for tea", "That describes their earlier use."],
        ],
      ),
      record(
        "Write a tiny poem or draw two panels about the change in Nia. Include one detail from the beginning and one from the ending.",
        "At first … By the last morning …",
        "Look for two accurate details connected to a theme, with room for different interpretations.",
      ),
    ],
  ),
  task(
    "materials",
    "science",
    1,
    "The mystery materials",
    "5-PS1-1–4",
    "Test mystery samples and use what you observe to tell them apart.",
    "Sample A dissolves in water. B does not dissolve and is attracted by a magnet. C does not dissolve and is not attracted. These are supplied observations from a model lab.",
    [
      choose(
        "Samples B and C both stay solid in water. Which test could tell them apart?",
        "Bring a magnet near each sample",
        "The two samples respond differently to this test.",
        [
          ["Repeat only the water test", "Both remain visible in water."],
          ["Give each a new label", "Names do not measure a property."],
        ],
      ),
      choose(
        "A mystery sample dissolves in water. Which sample in Viky’s notes did that too?",
        "Sample A",
        "A matches on this property. More tests would strengthen an identification.",
        [
          ["Sample B", "B did not dissolve in this observation."],
          ["Sample C", "C did not dissolve in this observation."],
        ],
      ),
      record(
        "Plan a mixing test with an adult. What would you observe before mixing? What would you check afterward for a sign of a new substance?",
        "I would record …",
        "Look for a comparison of properties. A change in appearance alone may have several explanations.",
      ),
    ],
  ),
  task(
    "gravity",
    "science",
    4,
    "The dropped compass",
    "5-PS2-1, 5-ESS1-2",
    "Trace the direction a token falls and show which way gravity pulls around Earth.",
    "At two locations, a keeper releases a soft token from rest. Each time it falls toward the ground. Local “down” points toward Earth’s center.",
    [
      choose(
        "Which arrow represents gravity on the falling token?",
        "Toward Earth’s center",
        "Local down follows the direction of Earth’s gravitational pull.",
        [
          ["Toward the north pole everywhere", "North is a compass direction."],
          ["Toward the nearest lamp", "The observed fall does not follow the light."],
        ],
      ),
      order(
        "Help Viky record a falling token. Put the three actions in the order you would do them.",
        ["Mark a starting position", "Release the token", "Record its direction of motion"],
        "Repeated observations can support a claim about a force.",
      ),
      record(
        "Draw Earth as a circle and place two people far apart on its surface. Draw a gravity arrow at each location.",
        "Both arrows point …",
        "The two arrows point inward from different locations. Ask what down means to each observer.",
      ),
    ],
  ),
  task(
    "regions",
    "geography",
    1,
    "The map librarian",
    "5.4a–b",
    "Help a map reader find a mountain range and a country border using the right map.",
    "A physical map represents landforms and water. A political map shows boundaries and named political places. The Andes extend along western South America.",
    [
      choose(
        "Which map would help you trace the Andes?",
        "A physical map with relief",
        "Height and landform symbols help trace mountains.",
        [
          ["A time chart", "A timeline organizes dates."],
          ["A list of ferry fares", "Prices do not locate mountains."],
        ],
      ),
      choose(
        "Which map helps find the border between Canada and the United States?",
        "A political map",
        "The legend identifies country boundaries.",
        [
          ["A cloud photograph alone", "Clouds can hide the land and do not mark legal boundaries."],
          ["A cargo receipt", "A receipt records an exchange."],
        ],
      ),
      record(
        "In an atlas, find North America, South America and the Caribbean. Trace one mountain range and one country border. How does each map key mark it?",
        "My two maps show …",
        "Check the locations against the atlas and ask how each symbol helped.",
      ),
    ],
  ),
  task(
    "bridge",
    "history",
    2,
    "The woven crossing",
    "5.2, 5.4c, 5.5",
    "Show how builders use grass and what they know about a canyon to make a crossing.",
    "In Peru, communities renew the Q’eswachaka suspension bridge using Inka engineering knowledge. People prepare local grass and twist small cords together to form strong cables. The bridge crosses a canyon.",
    [
      order(
        "How does grass become a bridge? Put the builders’ steps in order.",
        ["Gather grass", "Twist small cords", "Make larger cables", "Span the canyon"],
        "The bridge depends on material preparation and collective skill.",
      ),
      choose(
        "Which label explains how the shape of the land affects the bridge design?",
        "A suspension bridge connects the sides of a deep canyon",
        "The landform helps explain the design choice.",
        [
          ["Every bridge must use grass", "Available materials and sites differ."],
          ["The crossing has no human story", "Communities pass on the skill and renew it."],
        ],
      ),
      record(
        "Compare this bridge with one near you. What does each bridge have to cross? What do its builders need to know?",
        "Both crossings … One difference …",
        "Check the comparison against the Smithsonian account and the local evidence.",
      ),
    ],
    [
      "National Museum of the American Indian · Q’eswachaka",
      "https://americanindian.si.edu/inkaroad/engineering/video/bridge-qeswachaka.html",
    ],
  ),
  task(
    "caribbean",
    "history",
    3,
    "Voices in a Caribbean exhibit",
    "5.3, 5.5",
    "Pair a historic ceramic figure with a Taíno community’s account of life today.",
    "A Smithsonian exhibition explores the effects of Spanish colonization in the Caribbean and the work of Taíno people today to revitalize language and culture. Its museum guide brings past and present into the same visit.",
    [
      choose(
        "The exhibit covers Taíno history and Taíno life today. Which title fits both?",
        "Caribbean Taíno heritage, then and now",
        "The title leaves room for historical change and living people.",
        [
          ["A people who no longer exist", "The source describes people revitalizing culture today."],
          ["One story for every Caribbean island", "Communities and islands have differing histories."],
        ],
      ),
      choose(
        "Who could tell the museum how people are bringing a Taíno language back into daily use today?",
        "People carrying out that work today",
        "Their experiences provide a relevant contemporary perspective.",
        [
          ["Only colonial administrators", "Their records cannot describe this present-day work."],
          ["An invented quote with no label", "Use attributable evidence."],
        ],
      ),
      record(
        "Open the museum guide with a partner. Choose an item and notice one detail. What would you ask the person who chose it for the exhibit?",
        "I noticed … I would ask …",
        "Look for a question anchored to the item and respectful attention to the people represented.",
      ),
    ],
    [
      "Smithsonian · Taíno heritage and identity",
      "https://americanindian.si.edu/nk360/resources/Taino-Native-Heritage-Identity-Caribbean-Gallery-Guide/",
    ],
  ),
  task(
    "trade",
    "history",
    4,
    "The obsidian trail",
    "NY Grade 5 Social Studies · Evidence practices A.2, A.5 and A.6",
    "Help Viky open a museum exhibit. Follow the stone’s clues and choose what its label can tell visitors.",
    "Archaeologists found volcanic glass called obsidian at Hopewell sites in Ohio. Researchers study where materials came from and consider travel and exchange as possible explanations.",
    [
      choose(
        "This obsidian was found in Ohio, far from where the rock formed. What can that tell us?",
        "The material moved between places",
        "Its location and geological origin offer evidence of movement.",
        [
          ["One exact person carried every piece", "The material does not identify each traveler."],
          ["Every object came by the same route", "Multiple routes or exchanges are possible."],
        ],
      ),
      choose(
        "Which question needs more evidence?",
        "Did people travel directly or exchange the stone along the way?",
        "Material at two endpoints does not establish every step in between.",
        [
          ["Is obsidian a material?", "The source identifies volcanic glass."],
          ["Is Ohio named in this case?", "The description places the finds in Ohio."],
        ],
      ),
      record(
        "Sketch two possible paths for the stone. Add a key showing which parts are known and which are proposed.",
        "We know … One possible path is …",
        "Look for clear separation of evidence and interpretation.",
      ),
    ],
    [
      "National Park Service · Travel or Trade?",
      "https://www.nps.gov/teachers/classrooms/travel-or-trade.htm",
    ],
  ),
];
export function missionById(id) {
  return missions.find((mission) => mission.id === id);
}

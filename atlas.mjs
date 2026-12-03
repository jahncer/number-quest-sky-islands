import { mountSiteMenu } from "./site-menu.mjs";

mountSiteMenu();

const list = document.querySelector("#topic-list");
const template = document.querySelector("#topic-card");

function topicCard(topic, index) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.href = topic.url;
  card.setAttribute("aria-label", `${topic.topic} — Play ${topic.adventure}`);
  card.querySelector(".topic-title").textContent = topic.topic;
  const description = card.querySelector(".topic-description");
  description.id = "topic-description-" + index;
  description.textContent = topic.description;
  card.setAttribute("aria-describedby", description.id);
  card.querySelector(".play-label").textContent = `Play ${topic.adventure}`;
  card.querySelector(".landscape").src = topic.cover;
  if (topic.character) {
    const character = document.createElement("img");
    character.className = "character";
    character.alt = "";
    character.src = topic.character;
    card.querySelector(".card-art").append(character);
  }
  if (topic.workshop) {
    const group = document.createElement("div");
    group.className = "math-adventures";
    const workshop = document.createElement("a");
    workshop.className = "workshop-link";
    workshop.href = topic.workshop;
    workshop.textContent = "Explore Cargo Workshop →";
    group.append(card, workshop);
    return group;
  }
  return card;
}

try {
  const response = await fetch("./topics.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("Topic catalog unavailable");
  const topics = await response.json();
  list.replaceChildren(...topics.map(topicCard));
} catch {
  const fallback = document.createElement("a");
  fallback.className = "play-link";
  fallback.href = "./cloudwing-rescue/";
  fallback.textContent = "Play Math · Cloudwing Rescue →";
  list.replaceChildren(fallback);
}

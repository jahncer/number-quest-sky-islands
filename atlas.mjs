import { mountSiteMenu } from "./site-menu.mjs";

mountSiteMenu();

const list = document.querySelector("#topic-list");
const template = document.querySelector("#topic-card");

function topicCard(topic) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.href = topic.url;
  card.setAttribute("aria-label", `${topic.topic} — Play ${topic.adventure}`);
  card.querySelector(".topic-title").textContent = topic.topic;
  card.querySelector(".topic-description").textContent = topic.description;
  card.querySelector(".play-label").textContent = `Play ${topic.adventure}`;
  card.querySelector(".landscape").src = topic.cover;
  if (topic.character) {
    const character = document.createElement("img");
    character.className = "character";
    character.alt = "";
    character.src = topic.character;
    card.querySelector(".card-art").append(character);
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

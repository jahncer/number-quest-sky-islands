(() => {
  "use strict";
  const map = document.getElementById("journey-map");
  const menu = document.getElementById("adventure-menu");
  const mapButton = document.getElementById("rescue-map");
  const menuButton = document.getElementById("menu-open");
  const resume = document.getElementById("journey-resume");
  const stops = [
    ["dawn", "Dawn Cove", "Rescue Pipkin"],
    ["dock", "Practice dock", "Join two gusts with Kiwi"],
    ["clover", "Clover’s rescue", "Plan a landing in twelfths"],
    ["echo", "Echo’s rescue", "Plan a landing in sixths"],
    ["home", "Home roost", "Bring the flock home"],
  ];

  function showMap() {
    const adventure = window.cloudwingAdventure;
    if (!adventure || map.open) return;
    adventure.pause();
    const state = adventure.getMapState();
    const complete = new Set(state.completed);
    document.getElementById("journey-summary").textContent =
      state.chapter === "home" && state.phase === "finale"
        ? "Pipkin, Clover and Echo are home. You can stay with the flock or fly again."
        : state.canSave
          ? "Your place is saved at " + state.title + "."
          : "You are at " + state.title + ". Keep this tab open—this browser cannot save your place.";
    const list = document.getElementById("journey-stops");
    list.replaceChildren(...stops.map(([id, title, purpose]) => {
      const stop = document.createElement("li");
      const current = id === state.chapter;
      stop.dataset.state = current ? "current" : complete.has(id) ? "complete" : "ahead";
      if (current) stop.setAttribute("aria-current", "step");
      const heading = document.createElement("strong");
      heading.textContent = title;
      const detail = document.createElement("span");
      detail.textContent = purpose;
      const status = document.createElement("small");
      status.textContent = current ? "You are here" : complete.has(id) ? "Visited" : "Ahead";
      const art = document.getElementById("journey-art").content.querySelector('[data-chapter="' + id + '"]');
      stop.append(art.cloneNode(true), heading, detail, status);
      return stop;
    }));
    resume.textContent = "Return to " + state.title;
    map.showModal();
    mapButton.setAttribute("aria-expanded", "true");
    resume.focus();
  }
  mapButton.addEventListener("click", showMap);
  resume.addEventListener("click", () => map.close());
  map.addEventListener("close", () => {
    mapButton.setAttribute("aria-expanded", "false");
    if (!document.querySelector("dialog[open]")) window.cloudwingAdventure?.resume();
  });
  document.getElementById("journey-replay").addEventListener("click", () => {
    if (!confirm("Start a new rescue run from Dawn Cove?")) return;
    map.close();
    window.cloudwingAdventure?.restart();
  });
  menuButton.addEventListener("click", () => {
    window.cloudwingAdventure?.pause();
    menu.showModal();
    menuButton.setAttribute("aria-expanded", "true");
  });
  menu.addEventListener("close", () => {
    menuButton.setAttribute("aria-expanded", "false");
    for (const details of menu.querySelectorAll("details")) details.open = false;
    if (!document.querySelector("dialog[open]")) window.cloudwingAdventure?.resume();
  });
  document.getElementById("menu-map").addEventListener("click", () => {
    menu.close();
    showMap();
  });
})();

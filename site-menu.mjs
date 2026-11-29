import { esc, link } from "./field-guide/ui.mjs";

export function mountSiteMenu({ mission, references = [] } = {}) {
  const trigger = document.querySelector("[data-site-menu]");
  const menu = document.createElement("dialog");
  menu.id = "site-menu";
  menu.className = "site-menu";
  menu.setAttribute("aria-labelledby", "site-menu-title");
  const goal = mission
    ? "<p><strong>" +
      esc(mission.title) +
      "</strong><br>" +
      esc(mission.goal) +
      "<br>" +
      esc(mission.standard) +
      "</p>"
    : "";
  const resources = [...references, ["Grade 5 curriculum guide", "./curriculum/grade-5-map.html"]]
    .map(([label, href]) => "<li>" + link(label, href) + "</li>")
    .join("");
  menu.innerHTML = `
    <div class="site-menu-heading">
      <h2 id="site-menu-title">Menu</h2>
      <form method="dialog"><button type="submit" autofocus>Close</button></form>
    </div>
    <a class="site-menu-journal" href="./expeditions.html?family=1">Family journal</a>
    <details>
      <summary>For families &amp; educators</summary>
      ${goal}<ul>${resources}</ul>
    </details>
    <details>
      <summary>Music credits</summary>
      <p><a href="https://opengameart.org/node/108343">The World At Your Door</a> and
      <a href="https://opengameart.org/node/116755">Showdown of Misdeeds</a> by
      <a href="https://www.jshaw.co.uk/">Jonathan Shaw</a>.
      <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.
      Edited for looping and playback level.</p>
    </details>`;
  document.body.append(menu);
  trigger.addEventListener("click", () => {
    menu.showModal();
    trigger.setAttribute("aria-expanded", "true");
  });
  menu.addEventListener("close", () => {
    trigger.setAttribute("aria-expanded", "false");
    for (const section of menu.querySelectorAll("details[open]")) section.open = false;
  });
  menu.addEventListener("click", (event) => {
    if (event.target !== menu) return;
    const rect = menu.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      menu.close();
  });
}

(() => {
  "use strict";

  window.createMathDock = function createMathDock({ mount, calm, sound, onContinue, onSave }) {
    const marks = ["0", "¼", "½", "¾", "1"];
    const spokenMarks = ["Start", "one quarter", "one half", "three quarters", "one whole"];
    mount.classList.add("math-dock");
    mount.hidden = true;
    mount.innerHTML = `
      <div class="md-scene">
        <div class="md-top"><strong>Practice dock</strong><span>Kiwi’s flight lesson</span></div>
        <div class="md-report" aria-label="First gust one half, then a gust of one quarter"><span><i></i>First gust <b>½</b></span><em>+</em><span><i></i>Next gust <b>¼</b></span></div>
        <div class="md-workbench">
          <div class="md-air" aria-hidden="true">
            <svg class="md-trails" viewBox="0 0 100 26" preserveAspectRatio="none">
              <path d="M0 25 Q25 0 50 25" pathLength="1"></path>
              <path d="M50 25 Q62.5 8 75 25" pathLength="1"></path>
            </svg>
            <div class="md-pilot" data-motion="idle"><div class="md-lift"><span class="crew-coach" aria-hidden="true"><span class="actor kiwi-actor"></span></span><span class="actor viky-actor"></span><span class="glider-art"></span></div></div>
          </div>
          <div class="md-runway" aria-label="The same whole course, divided into four equal quarter spaces">
            <div class="md-segments" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
            <div class="md-half-piece" hidden><span></span><span></span><b>½ = 2 quarters</b></div>
            <div class="md-quarter-piece" hidden><b>¼</b></div>
            <div class="md-preview" hidden aria-hidden="true"></div>
          </div>
          <div class="md-marks" role="group" aria-label="Place your next sail at a mark"></div>
          <div class="md-shelf"><button type="button" class="md-sail"><span class="md-grip" aria-hidden="true">⠿</span><strong></strong></button></div>
        </div>
      </div>
      <div class="md-console">
        <div class="mentor-brief"><h2 class="md-title" tabindex="-1"></h2><p class="md-instruction"></p></div>
        <button type="button" class="md-action" hidden></button>
      </div>
      <p class="md-live" role="status" aria-live="polite" aria-atomic="true"></p>`;

    const get = name => mount.querySelector(".md-" + name);
    const runway = get("runway"), pilot = get("pilot"), lift = get("lift");
    const paths = [...get("trails").querySelectorAll("path")];
    const sail = get("sail"), preview = get("preview"), action = get("action");
    const title = get("title"), instruction = get("instruction"), live = get("live");
    const points = marks.map((label, index) => {
      const button = document.createElement("button");
      button.className = "md-mark";
      button.type = "button";
      button.textContent = index === 0 ? "0 · Start" : index === 4 ? "1 whole" : label;
      button.style.left = index * 25 + "%";
      button.setAttribute("aria-label", "Place sail at " + spokenMarks[index]);
      button.addEventListener("click", () => place(index));
      get("marks").append(button);
      return button;
    });

    const copies = {
      half: ["Lay the first gust", "Drag the blue half sail to Start, or tap 0 on the runway."],
      quarter: ["The blue half fills two quarters", "Drag the gold quarter to the end of the blue sail, or tap the mark where they meet."],
      ready: ["Both sails are rigged", "Send Viky along the two gusts. Watch where the second one begins."],
      flying: ["Viky is riding both gusts", "First the blue half, then the gold quarter."],
      done: ["Two gusts make one journey", "½ + ¼ = ¾. Viky traveled two quarters, then one more quarter from there."]
    };
    let phase = "half", drag = null, flightTimer = null, motion = [], quiet = false;
    const placing = () => phase === "half" || phase === "quarter";
    const play = event => { if (typeof sound === "function") sound(event); };
    const snapshot = () => phase === "flying" ? "ready" : phase;
    function saveStep() { onSave?.(snapshot()); }

    function render(message) {
      mount.dataset.step = phase;
      const [headline, detail] = copies[phase];
      title.textContent = headline;
      instruction.textContent = message || detail;
      live.textContent = headline + ". " + instruction.textContent;
      get("half-piece").hidden = phase === "half";
      get("quarter-piece").hidden = phase === "half" || phase === "quarter";
      get("shelf").hidden = !placing();
      sail.classList.toggle("md-gold", phase === "quarter");
      sail.querySelector("strong").textContent = phase === "half" ? "½ sail" : "¼ sail";
      sail.setAttribute("aria-label", (phase === "half" ? "Half" : "Quarter") + " sail. Drag onto the runway, or choose a runway mark.");
      for (const button of points) {
        const index = points.indexOf(button);
        button.disabled = !placing();
        button.setAttribute("aria-label", placing() ? "Place sail at " + spokenMarks[index] : spokenMarks[index]);
      }
      action.hidden = placing();
      action.textContent = phase === "ready" ? "Fly both gusts" : phase === "flying" ? "Show the landing" : "Find Clover →";
    }

    function place(index) {
      if (mount.hidden || !placing()) return;
      const expected = phase === "half" ? 0 : 2;
      if (index !== expected) {
        play("retry"); pilot.dataset.motion = "retry";
        const feedback = phase === "half" ? "The first gust begins at the dock. Try the mark labeled 0."
          : index < expected ? "Those sails would overlap. Keep the blue sail and start gold where blue ends."
          : "That leaves a gap between the gusts. Start gold where the blue sail ends.";
        render(feedback);
        return;
      }
      play("land");
      pilot.dataset.motion = "success";
      phase = phase === "half" ? "quarter" : "ready";
      render(); saveStep();
      if (phase === "quarter") sail.focus({preventScroll:true});
      else action.focus({preventScroll:true});
    }

    function cancelDrag() {
      if (drag && sail.hasPointerCapture(drag.id)) sail.releasePointerCapture(drag.id);
      drag = null;
      preview.hidden = true;
      sail.classList.remove("md-held");
      sail.style.transform = "";
    }

    function inspectDrop(event) {
      const r = runway.getBoundingClientRect(), p = drag;
      const left = event.clientX - p.offsetX;
      const index = Math.max(0, Math.min(4, Math.round((left - r.left) * 4 / r.width)));
      // The leading edge sets the beginning of a distance, regardless of where
      // a child grips the sail or whether they use a mouse or their thumb.
      const over = event.clientY >= r.top - 44 && event.clientY <= r.bottom + 48 &&
        left >= r.left - r.width * .12 && left <= r.right + r.width * .12;
      return { index, over };
    }

    sail.addEventListener("pointerdown", event => {
      if (!placing() || drag || !event.isPrimary || event.button !== 0) return;
      const rect = sail.getBoundingClientRect();
      if (!rect.width) return;
      event.preventDefault();
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, offsetX: event.clientX - rect.left, moved: false };
      sail.setPointerCapture(event.pointerId);
      pilot.dataset.motion = "walk";
      play("wind");
    });
    sail.addEventListener("pointermove", event => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx,dy) < 5) return;
      drag.moved = true;
      sail.classList.add("md-held");
      sail.style.transform = "translate(" + dx + "px," + dy + "px)";
      const { index, over } = inspectDrop(event);
      preview.hidden = !over;
      if (over) {
        preview.style.left = index * 25 + "%";
        preview.style.width = (phase === "half" ? 50 : 25) + "%";
      }
    });
    sail.addEventListener("pointerup", event => {
      if (!drag || drag.id !== event.pointerId) return;
      const moved = drag.moved;
      const { index, over } = inspectDrop(event);
      cancelDrag();
      pilot.dataset.motion = "idle";
      if (moved && over) place(index);
      else {
        render(moved ? "Bring the sail onto the runway, or tap a runway mark to place it."
          : "Choose the mark on the runway where this sail should start.");
      }
    });
    sail.addEventListener("pointercancel", () => { cancelDrag(); pilot.dataset.motion = "idle"; });
    sail.addEventListener("lostpointercapture", () => { if (drag) { cancelDrag(); pilot.dataset.motion = "idle"; } });
    sail.addEventListener("click", event => { if (event.detail === 0 && placing()) points[0].focus(); });
    mount.addEventListener("keydown", event => {
      if (event.key === "Escape" && drag) { cancelDrag(); pilot.dataset.motion = "idle"; }
    });

    function stopFlight() {
      clearTimeout(flightTimer);
      flightTimer = null;
      motion.forEach(a => a.cancel());
      motion = [];
    }
    function land() {
      if (phase !== "flying") return;
      stopFlight();
      phase = "done"; pilot.style.left = "75%";
      pilot.dataset.motion = "success";
      play("finish"); render(); saveStep(); action.focus({preventScroll:true});
    }
    function launch() {
      if (phase !== "ready") return;
      phase = "flying"; pilot.dataset.motion = "jump"; play("launch"); render(); saveStep();
      if (quiet || !pilot.animate) { land(); return; }
      const timing = {duration:1550, easing:"linear", fill:"forwards"};
      motion = [
        pilot.animate([{left:"0%"},{left:"50%",offset:.54},{left:"50%",offset:.63},{left:"75%"}],timing),
        lift.animate([
          {transform:"translateY(0)"},{transform:"translateY(-40px)",offset:.27},
          {transform:"translateY(0)",offset:.54},{transform:"translateY(0)",offset:.63},
          {transform:"translateY(-24px)",offset:.81},{transform:"translateY(0)"}
        ],timing),
        paths[0].animate([{opacity:0},{opacity:1,offset:.54},{opacity:1}],timing),
        paths[1].animate([{opacity:0},{opacity:0,offset:.63},{opacity:1}],timing)
      ];
      flightTimer = setTimeout(land, timing.duration);
    }
    action.addEventListener("click", () => {
      if (mount.hidden) return;
      if (phase === "ready") launch();
      else if (phase === "flying") land();
      else if (phase === "done") { close(); onContinue?.(); }
    });
    function refreshMotion() {
      quiet = Boolean(typeof calm === "function" && calm()) || matchMedia("(prefers-reduced-motion: reduce)").matches;
      mount.classList.toggle("md-quiet", quiet);
      if (quiet && phase === "flying") land();
    }
    function open(step = "half") {
      cancelDrag(); stopFlight();
      phase = step === "flying" ? "ready" : ["half","quarter","ready","done"].includes(step) ? step : "half";
      mount.hidden = false;
      pilot.style.left = phase === "done" ? "75%" : "0%";
      pilot.dataset.motion = phase === "done" ? "success" : "idle";
      refreshMotion(); render(); title.focus({preventScroll:true});
    }
    function close() {
      cancelDrag(); stopFlight();
      if (phase === "flying") phase = "ready";
      mount.hidden = true;
    }
    return { open, close, snapshot, refreshMotion };
  };
})();

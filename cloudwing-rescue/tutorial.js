(() => {
  "use strict";

  const sails = [
    { ticks: 3, mark: "¼", name: "quarter", groups: 4 },
    { ticks: 4, mark: "⅓", name: "third", groups: 3 },
    { ticks: 6, mark: "½", name: "half", groups: 2 }
  ];
  const fraction = ticks => ({
    0: "0", 3: "¼", 4: "⅓", 6: "½", 7: "7/12", 8: "⅔", 9: "¾", 10: "⅚", 12: "1"
  })[ticks] ?? ticks + "/12";

  window.createFlightSchool = function createFlightSchool({ mount, pilotSrc, backdropSrc, calm, sound, onExit, onSave }) {
    // This practice has its own position, demonstrations and history. The rescue never
    // receives a launch or a chime from this board.
    mount.classList.add("flight-school");
    mount.hidden = true;
    mount.innerHTML = `
      <div class="fs-head">
        <strong>Flight School</strong>
        <ol aria-label="Practice stations"><li>Explore sails</li><li>Launch</li><li>Wind bell</li></ol>
        <button class="fs-skip" type="button">Back to my adventure</button>
      </div>
      <div class="fs-brief mentor-brief"><small>Kiwi’s flight lesson</small>
        <h2 class="fs-title" tabindex="-1"></h2>
        <p class="fs-task"></p>
      </div>
      <div class="fs-stage">
        <div class="fs-art" aria-hidden="true"></div>
        <div class="fs-rail-area">
          <div class="fs-skyline">
            <div class="fs-origin" aria-hidden="true">Start</div>
            <div class="fs-target" aria-hidden="true"><b></b><span></span></div>
            <div class="fs-miss" aria-hidden="true"></div>
            <span class="fs-ribbon" hidden aria-hidden="true"><b></b></span>
            <div class="fs-handle-home">
              <button class="fs-handle" data-motion="idle" type="button" aria-label="Viky. Drag right to set a gust, then release. Sail buttons below do the same thing.">
                <span class="crew-coach" aria-hidden="true"><span class="actor kiwi-actor"></span></span><span class="fs-pilot"><span class="actor viky-actor" aria-hidden="true"></span></span>
                <span class="glider-art" aria-hidden="true"></span>
                <img class="fs-static" draggable="false" alt="" hidden>
              </button>
            </div>
            <span class="fs-hand" aria-hidden="true">☞</span>
          </div>
          <div class="fs-meter" aria-hidden="true"></div>
          <div class="fs-scale" aria-hidden="true"><span>0</span><span>½</span><span>1 whole</span></div>
        </div>
      </div>
      <div class="fs-deck">
        <div class="fs-sails" role="group" aria-label="Wind sails"></div>
        <div class="fs-status" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="fs-end"><button class="fs-undo" type="button">Undo first gust</button><button class="fs-next" type="button"></button></div>
      </div>`;

    const find = cls => mount.querySelector(".fs-" + cls);
    const title = find("title"), task = find("task"), status = find("status");
    const stage = find("stage"), skyline = find("skyline"), meter = find("meter");
    const handle = find("handle"), pilot = find("handle-home"), target = find("target");
    const ribbon = find("ribbon");
    const miss = find("miss"), next = find("next"), undo = find("undo"), skip = find("skip");
    const tabs = [...mount.querySelectorAll(".fs-head li")];
    const fallback = handle.querySelector(".fs-static");
    if (pilotSrc && getComputedStyle(handle.querySelector(".viky-actor")).backgroundImage === "none") {
      fallback.src = pilotSrc;
      fallback.hidden = false;
    }
    if (backdropSrc) find("art").style.backgroundImage = 'url("' + backdropSrc + '")';

    const cells = Array.from({ length: 12 }, () => {
      const cell = document.createElement("i");
      meter.append(cell);
      return cell;
    });
    const buttons = sails.map((sail, index) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "fs-sail fs-sail-" + sail.ticks;
      b.innerHTML = '<b>' + sail.mark + '</b><span>' + ["Quarter", "Third", "Half"][index] + '</span>';
      b.addEventListener("click", () => activateSail(sail));
      find("sails").append(b);
      return b;
    });

    let station = 0, seen = new Set(), selected = null, guidedTicks = 0;
    let legs = [], solved = false, lastMiss = null;
    let gesture = null, aim = null, anim = null, finishTimer = null, pendingLanding = null, poseTimer = null;
    const position = () => legs.reduce((sum, ticks) => sum + ticks, 0);
    const snapshot = () => ({station, seen: [...seen], selected: selected?.ticks ?? null,
      guidedTicks, legs: [...legs], solved, lastMiss, message: status.textContent});
    const persist = () => onSave?.(snapshot());
    const audible = name => { if (typeof sound === "function") sound(name); };
    const quiet = () => typeof calm === "function" && calm();

    function refreshMotion() {
      mount.classList.toggle("fs-quiet", Boolean(quiet()));
      if (quiet() && pendingLanding) settleFlight();
      else if (quiet() && anim) { anim.cancel(); anim = null; }
    }

    function setPilot(ticks) {
      pilot.style.left = ticks / 12 * 100 + "%";
    }
    function demonstrateSpan(ticks) {
      // Each sail is measured from the same zero mark, even when a shorter sail
      // is explored after a longer one.
      if (anim) { anim.cancel(); anim = null; }
      if (quiet() || !pilot.animate) return;
      const distance = skyline.getBoundingClientRect().width * ticks / 12;
      anim = pilot.animate([
        {transform: "translateX(-" + distance + "px)"},
        {transform: "translateX(-" + (distance * .45) + "px) translateY(-12px)", offset: .55},
        {transform: "translateX(0)"}
      ], {duration: 420, easing: "ease-out"});
    }
    function pose(name, returnToIdle = false) {
      clearTimeout(poseTimer);
      handle.dataset.motion = name;
      if (returnToIdle) poseTimer = setTimeout(() => { handle.dataset.motion = "idle"; }, 540);
    }

    function clearGesture() {
      if (gesture && handle.hasPointerCapture(gesture.id)) handle.releasePointerCapture(gesture.id);
      gesture = null;
      aim = null;
      if (handle.dataset.motion === "walk") pose("idle");
      stage.classList.remove("fs-dragging");
      ribbon.hidden = true;
    }

    function stopFlight() {
      clearTimeout(finishTimer);
      finishTimer = null;
      pendingLanding = null;
      if (anim) anim.cancel();
      anim = null;
      stage.classList.remove("fs-in-flight");
    }

    function settleFlight() {
      const land = pendingLanding;
      if (!land) return;
      stopFlight();
      land();
    }

    function fly(from, to, land) {
      clearGesture();
      lastMiss = null;
      pendingLanding = land;
      pose("jump");
      setPilot(to);
      stage.classList.add("fs-in-flight");
      for (const b of buttons) b.disabled = true;
      undo.disabled = true;
      handle.setAttribute("aria-disabled", "true");
      audible("launch");
      if (quiet()) { settleFlight(); return; }
      const distance = -(to - from) * skyline.getBoundingClientRect().width / 12;
      if (pilot.animate) {
        anim = pilot.animate([
          { transform: "translateX(" + distance + "px) translateY(0)" },
          { transform: "translateX(" + (distance * .48) + "px) translateY(-30px)", offset: .5 },
          { transform: "translateX(0) translateY(0)" }
        ], { duration: 490, easing: "ease-in-out" });
      }
      finishTimer = setTimeout(settleFlight, 510);
    }

    function drawMeter() {
      const span = station === 0 ? selected?.ticks : station === 1 ? 3 : null;
      const base = station === 0 ? 0 : station === 1 ? guidedTicks : position();
      let reach = base;
      if (station === 0) reach = selected?.ticks ?? 0;
      if (aim) reach = base + aim.ticks;
      cells.forEach((cell, i) => {
        cell.className = "";
        if (span && (i + 1) % span === 0 && i < 11) cell.classList.add("fs-boundary");
        if (span && Math.floor(i / span) % 2 === 1) cell.classList.add("fs-alt-group");
        if (i < reach) {
          if (aim && i >= base) cell.classList.add("fs-preview");
          else if (station === 1 && guidedTicks === 6 && i >= 3 ||
                   station === 2 && legs.length > 1 && i >= legs[0]) cell.classList.add("fs-second");
          else cell.classList.add("fs-filled");
        }
      });
      // Pull out a gust from the stationary pilot, then fly it on release.
      // Keeping the origin fixed makes both legs of a sum visible while aiming.
      setPilot(aim ? base : reach);
      ribbon.hidden = !aim;
      if (aim) {
        ribbon.style.left = base / 12 * 100 + "%";
        ribbon.style.width = aim.ticks / 12 * 100 + "%";
        ribbon.firstElementChild.textContent = aim.mark;
      }
      miss.hidden = lastMiss === null;
      if (lastMiss !== null) {
        miss.style.left = lastMiss / 12 * 100 + "%";
        miss.textContent = "×";
      }
    }

    function render(message) {
      tabs.forEach((tab, i) => {
        if (i === station) tab.setAttribute("aria-current", "step");
        else tab.removeAttribute("aria-current");
      });
      stage.classList.toggle("fs-guide", station === 1 && guidedTicks === 0);
      stage.classList.toggle("fs-won", solved || guidedTicks > 0 && station === 1);
      handle.disabled = station === 0 || guidedTicks === 6 && station === 1 || solved;
      handle.setAttribute("aria-disabled", String(handle.disabled));
      target.hidden = station === 0;
      if (station > 0) {
        target.style.left = (station === 1 ? (guidedTicks ? 50 : 25) : 1000/12) + "%";
        target.querySelector("b").textContent = station === 1 ? (guidedTicks ? "Halfway · ½" : "Release here · ¼") : "Wind bell · ⅚";
        target.querySelector("span").textContent = station === 1 ? "◆" : "♪";
      }
      title.textContent = ["Meet the wind sails", "Launch Viky from the dock", solved ? "You rang the wind bell!" : "Ring the wind bell in two gusts"][station];
      task.textContent = [
        "You’re the pilot. Tap a sail to see how far it carries Viky along one whole runway.",
        guidedTicks === 6 ? "The second gust started on the first landing. Together they took Viky halfway." :
          guidedTicks === 3 ? "Try another quarter from here. Two quarter gusts reach halfway." :
            "Hold Viky, pull the wind ribbon right to the quarter flag, then let go. Or tap the quarter sail.",
        solved ? "Your flight trail shows exactly how you got there." :
          "The bell is 10 of the 12 spaces from Start. Drag from Viky or tap a sail for each gust."
      ][station];
      buttons.forEach((b, index) => {
        const sail = sails[index];
        b.disabled = solved || station === 1 && (guidedTicks === 6 || sail.ticks !== 3);
        b.classList.toggle("fs-sampled", station === 0 && seen.has(sail.ticks));
        if (station === 0) b.setAttribute("aria-pressed", String(selected === sail));
        else b.removeAttribute("aria-pressed");
        b.setAttribute("aria-label", (station === 0 ? "Explore " : "Fly ") + "one " + sail.name +
          (station === 0 && seen.has(sail.ticks) ? ", explored" : ""));
      });
      next.hidden = station === 0 ? seen.size === 0 : station === 1 ? guidedTicks === 0 : !solved;
      next.textContent = ["Try a launch", "Fly a practice mission", "Back to my adventure"][station];
      undo.hidden = station !== 2 || !legs.length || solved;
      undo.disabled = false;
      if (message !== undefined) status.textContent = message;
      drawMeter();
      persist();
    }

    function activateSail(sail) {
      if (mount.hidden || pendingLanding || solved) return;
      if (station === 0) {
        selected = sail;
        seen.add(sail.ticks);
        pose("walk", true);
        audible("wind");
        const remaining = 3 - seen.size;
        render("One " + sail.name + " is " + sail.ticks + " spaces. " + sail.groups +
          " equal groups of " + sail.ticks + " fill the runway." +
          (remaining ? " Explore another sail or try a launch." : " Ready to launch?"));
        demonstrateSpan(sail.ticks);
        return;
      }
      if (station === 1) {
        if (guidedTicks === 6) return;
        fly(guidedTicks, guidedTicks + sail.ticks, () => {
          if (sail.ticks !== 3) {
            lastMiss = guidedTicks + sail.ticks;
            pose("retry");
            audible("retry");
            render("That gust went " + sail.ticks + " spaces. Viky is back on space " + guidedTicks +
              ". Try a shorter pull to move just 3 spaces.");
            return;
          }
          guidedTicks += 3;
          pose("success");
          audible("land");
          render(guidedTicks === 3 ? "Flag reached! Your ¼ gust flew 3 of 12 spaces." :
            "¼ + ¼ = 6/12 = ½. Both gusts were the same length.");
          if (guidedTicks === 6) next.focus({preventScroll:true});
        });
        return;
      }
      const start = position(), destination = start + sail.ticks;
      fly(start, destination, () => {
        if (legs.length === 0) {
          legs.push(sail.ticks);
          pose("idle");
          audible("land");
          render("First gust: " + sail.mark + " of the runway. You’re at space " + destination + ". One gust left.");
        } else if (destination === 10) {
          legs.push(sail.ticks);
          solved = true;
          pose("success");
          audible("finish");
          render(fraction(legs[0]) + " + " + sail.mark + " = 10/12 = ⅚. The bell is ringing!");
          next.focus({preventScroll:true});
        } else {
          lastMiss = destination;
          pose("retry");
          audible("retry");
          const direction = destination < 10 ? "short of" : "past";
          const repair = legs[0] === 3 ? "No sail goes the 7 spaces left from ¼. Undo the first gust and try a different start." :
            "Viky is back on space " + start + ". Try a " + (destination < 10 ? "longer" : "shorter") + " gust.";
          render("You reached space " + destination + ", " + direction + " the bell. " + repair);
        }
      });
    }

    function enter(index) {
      clearGesture();
      stopFlight();
      pose("idle");
      station = index;
      selected = null;
      guidedTicks = 0;
      legs = [];
      solved = false;
      lastMiss = null;
      render(["The runway has 12 equal spaces. Try the quarter, third or half sail.", "Start at Viky. The flag is 3 spaces away.", "Viky has two gusts. Pick your own route."][index]);
      title.focus({preventScroll:true});
    }

    function dragWind(e) {
      const dx = e.clientX - gesture.x;
      if (dx < Math.max(10, gesture.width * .015)) return null;
      const distance = dx / gesture.width * 12;
      return sails.reduce((best, s) => Math.abs(distance - s.ticks) < Math.abs(distance - best.ticks) ? s : best);
    }
    handle.addEventListener("pointerdown", e => {
      if (!e.isPrimary || e.button !== 0 || handle.disabled || pendingLanding || gesture) return;
      const width = skyline.getBoundingClientRect().width;
      if (!width) return;
      e.preventDefault();
      gesture = { id: e.pointerId, x: e.clientX, width };
      pose("walk");
      handle.setPointerCapture(e.pointerId);
      stage.classList.add("fs-dragging");
    });
    handle.addEventListener("pointermove", e => {
      if (!gesture || e.pointerId !== gesture.id) return;
      const newAim = dragWind(e);
      if (newAim === aim) return;
      aim = newAim;
      drawMeter();
    });
    handle.addEventListener("pointerup", e => {
      if (!gesture || e.pointerId !== gesture.id) return;
      const choice = dragWind(e);
      clearGesture();
      if (choice) activateSail(choice);
      else render("Hold Viky, slide right and let go to launch. Or tap a sail below.");
    });
    handle.addEventListener("pointercancel", () => { clearGesture(); drawMeter(); });
    handle.addEventListener("keydown", e => {
      if (e.key === "Escape" && gesture) {
        clearGesture(); drawMeter();
      }
    });
    // Keyboard activation of the handle leads directly to the same launch controls.
    handle.addEventListener("click", e => {
      if (e.detail === 0 && !pendingLanding) buttons.find(b=>!b.disabled)?.focus();
    });
    undo.addEventListener("click", () => {
      if (station !== 2 || solved || pendingLanding) return;
      legs = [];
      lastMiss = null;
      pose("idle");
      audible("wind");
      render("Back at Start. The bell is still at space 10. Try a new first gust.");
      buttons[0].focus({preventScroll:true});
    });
    function leave(completed) {
      close();
      if (typeof onExit === "function") onExit(completed);
    }
    next.addEventListener("click", () => {
      if (next.hidden || pendingLanding) return;
      if (station === 2) leave(true);
      else enter(station + 1);
    });
    skip.addEventListener("click", () => leave(false));
    function open(saved) {
      clearGesture(); stopFlight(); pose("idle");
      const validTicks = ticks => sails.some(sail => sail.ticks === ticks);
      station = Number.isInteger(saved?.station) && saved.station >= 0 && saved.station <= 2 ? saved.station : 0;
      seen = new Set(Array.isArray(saved?.seen) ? saved.seen.filter(validTicks) : []);
      selected = sails.find(sail => sail.ticks === saved?.selected) ?? null;
      guidedTicks = [0, 3, 6].includes(saved?.guidedTicks) ? saved.guidedTicks : 0;
      legs = Array.isArray(saved?.legs) && saved.legs.length <= 2 && saved.legs.every(validTicks) ? [...saved.legs] : [];
      if (legs.length === 2 && position() !== 10) legs = legs.slice(0, 1);
      solved = station === 2 && legs.length === 2 && position() === 10;
      lastMiss = Number.isInteger(saved?.lastMiss) && saved.lastMiss >= 0 && saved.lastMiss <= 12 ? saved.lastMiss : null;
      mount.hidden = false;
      refreshMotion();
      const message = typeof saved?.message === "string" ? saved.message.slice(0, 600) : "The runway has 12 equal spaces. Try the quarter, third or half sail.";
      render(message);
      if (solved || station === 1 && guidedTicks > 0) pose("success");
      title.focus({preventScroll:true});
    }
    function close() {
      if (!mount.hidden) persist();
      clearGesture();
      stopFlight();
      pose("idle");
      mount.hidden = true;
    }
    return { open, close, snapshot, refreshMotion };
  };
})();

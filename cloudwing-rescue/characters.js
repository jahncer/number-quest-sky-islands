(() => {
  "use strict";

  window.createCharacterStudio = function createCharacterStudio(isCalm) {
    const dialog = document.getElementById("studio");
    const opener = document.getElementById("studio-open");
    const cast = dialog.querySelector(".studio-cast");
    const buttons = [...dialog.querySelectorAll("[data-show]")];
    const figures = [...cast.querySelectorAll(".studio-figure")];
    const actors = figures.map(figure => figure.firstElementChild);
    const caption = document.getElementById("studio-caption");
    const nextFrame = document.getElementById("studio-frame");
    const captions = {
      idle: "Viky, Kiwi and Pipkin blink in the breeze.",
      walk: "Viky and Kiwi walk. Pipkin scampers beside them.",
      jump: "Viky hops. Kiwi springs up and Pipkin opens her wings.",
      success: "Viky throws her arms up with joy. Kiwi lifts her paws and Pipkin flaps her wings.",
      retry: "Viky brushes her sleeve and gives a thumbs-up. Kiwi is ready to try again."
    };
    const cleanFrames = {idle:[0,4,8,12],walk:[0,4,8,12],jump:[0,5,10,15],success:[0,5,10,15],retry:[0,5,10,15]};
    const stillFrames = {idle:0,walk:4,jump:10,success:10,retry:5};
    let selected = "idle", frame = 0;
    function select(motion) {
      selected = motion;
      cast.dataset.motion = motion;
      frame = stillFrames[motion];
      buttons.forEach(b => b.setAttribute("aria-pressed",String(b.dataset.show === motion)));
      const calm = isCalm();
      nextFrame.hidden = !calm;
      caption.textContent = captions[motion];
      for (const [i,figure] of figures.entries()) {
        figure.getAnimations().forEach(a => a.cancel());
        const actor = actors[i];
        actor.style.removeProperty("background-position-x");
        for (const animation of actor.getAnimations()) animation.currentTime = 0;
        if (calm) continue;
        if (motion === "walk") {
          figure.animate([{transform:"translateX(0)"},{transform:"translateX(10%)"}],{duration:1280,easing:"ease-in-out",fill:"forwards"});
        } else if ((motion === "jump" || motion === "success") && !actor.classList.contains("kiwi-actor")) {
          const jump = motion === "jump";
          figure.animate([{transform:"translateY(0)"},{offset:.17,transform:"translateY(2%)"},{offset:.5,transform:jump?"translateY(-24%)":"translateY(-8%)"},{transform:"translateY(0)"}],{duration:jump?760:780,delay:i*55,easing:"ease-in-out"});
        }
      }
    }
    function open() {
      if (dialog.open) return;
      dialog.showModal();
      select("idle");
      buttons[0].focus({preventScroll:true});
    }
    opener.addEventListener("click",open);
    buttons.forEach(b=>b.addEventListener("click",()=>select(b.dataset.show)));
    document.getElementById("studio-close").addEventListener("click",()=>dialog.close());
    dialog.addEventListener("close",()=>{figures.forEach(f=>f.getAnimations().forEach(a=>a.cancel()));opener.focus({preventScroll:true});});
    nextFrame.addEventListener("click",()=>{
      const frames = cleanFrames[selected];
      frame = frames[(frames.indexOf(frame)+1)%frames.length];
      const poseIndex = frames.indexOf(frame);
      for (const actor of actors) {
        const isViky = actor.classList.contains("viky-actor");
        const fourColumns = isViky || actor.classList.contains("kiwi-actor");
        let position = (fourColumns ? poseIndex / 3 : frame / 15) * 100 + "%";
        if (isViky && selected === "idle") position = "var(--idle-x-" + poseIndex + ")";
        actor.style.setProperty("background-position-x", position);
      }
      caption.textContent = captions[selected]+" Drawing "+(frames.indexOf(frame)+1)+" of 4.";
    });
    return {open};
  };
})();

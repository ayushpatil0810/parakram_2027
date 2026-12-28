import gsap from "gsap";
import { playSound } from "./sound";

export function setupPlay(home:HTMLElement, signal:AbortSignal) {
  const field=home.querySelector<HTMLElement>(".fan")!;
  const footer=home.querySelector<HTMLElement>(".end-print")!;
  const badge=home.querySelector<HTMLElement>(".badge")!;
  let game:ReturnType<typeof import("./physics").playground> | undefined;
  let endChaos: (()=>void) | undefined;
  let inside=false, played=false;
  function startGame() {
    if (!game || !inside || signal.aborted) return;
    if (!played) {game.explode(); played=true}
  }
  const observe=new IntersectionObserver(([entry])=>{
    inside=entry.isIntersecting && entry.intersectionRatio>=.3;
    if (!inside) game?.reset();
    else startGame();
  },{threshold:.3});
  const prepare=new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting) return;
    prepare.disconnect();
    import("./physics").then(({playground})=>{
      if (signal.aborted) return;
      function layout(){
        game?.dispose();
        game=playground(field);
        startGame();
      }
      const resize=new ResizeObserver(layout);
      resize.observe(field);
      signal.addEventListener("abort",()=>resize.disconnect());
    });
  },{rootMargin:"450px"});
  prepare.observe(field);
  observe.observe(field);

  // Triple tap the smiley, or type the word anywhere on the home page.
  let taps:number[]=[], keys="";
  async function chaos(){
    if(endChaos || signal.aborted) return;
    const {playground}=await import("./physics");
    if(signal.aborted || endChaos) return;
    const deck=document.createElement("div");
    deck.className="chaos";
    deck.setAttribute("aria-hidden","true");
    field.querySelectorAll(".decal").forEach(item=>{
      const sticker=item.cloneNode(false) as HTMLElement;
      sticker.style.removeProperty("translate");
      sticker.style.removeProperty("rotate");
      deck.append(sticker);
    });
    document.body.append(deck);
    home.classList.add("wild");
    const game=playground(deck,true);
    game.explode();
    playSound("stands");
    const timer=window.setTimeout(()=>endChaos?.(),4200);
    endChaos=()=>{
      clearTimeout(timer);
      game.dispose();
      deck.remove();
      home.classList.remove("wild");
      endChaos=undefined;
    };
  }
  badge.addEventListener("click",()=>{
    const now=performance.now();
    taps=taps.filter(t=>now-t<1500);
    taps.push(now);
    if (taps.length===3) {taps=[];void chaos()}
  },{signal});
  document.addEventListener("keydown",e=>{
    if (e.key==="Escape") endChaos?.();
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || e.key.length!==1 || document.querySelector("dialog[open]")) return;
    keys=(keys+e.key.toLowerCase()).slice(-5);
    if(keys==="chaos") void chaos();
  },{signal});

  const letters=Array.from(footer.querySelectorAll("path"));
  function stretch(clientX:number) {
    const rect=footer.getBoundingClientRect();
    const pos=(clientX-rect.left)/rect.width*letters.length;
    letters.forEach((el,i)=>{
      const strength=Math.max(0,1-Math.abs(pos-i-.5)/1.75);
      gsap.to(el,{scaleY:1+strength*.45,skewX:(pos>i+.5?-1:1)*strength*4,
        duration:.36,ease:"power3.out",overwrite:"auto"});
    });
  }
  footer.addEventListener("pointermove",e=>stretch(e.clientX),{signal});
  const relax=()=>gsap.to(letters,{scaleY:1,skewX:0,duration:.6,ease:"elastic.out(1,.54)",overwrite:"auto"});
  footer.addEventListener("pointerleave",relax,{signal});
  footer.addEventListener("pointercancel",relax,{signal});

  return ()=>{
    observe.disconnect();prepare.disconnect();game?.dispose();endChaos?.();
    gsap.killTweensOf(letters);
  };
}

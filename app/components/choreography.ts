import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setupPlay } from "./play";
import { burst } from "./FieldEffects";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});

export function start() {
  const home = document.querySelector<HTMLElement>(".festival-home")!;
  const desktop = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const controller = new AbortController();
  const signal = controller.signal;
  home.classList.add("live");
  if (desktop) {
    import("lenis").then(({default:Lenis})=>{
      if (signal.aborted) return;
      const scroll = new Lenis({
        lerp:.16, smoothWheel:true, syncTouch:false,
        anchors:{duration:.88,easing:t=>1-Math.pow(1-t,3)},
        prevent: () => !!document.querySelector("dialog[open]"),
      });
      const tick = () => scroll.raf(performance.now());
      // Use an absolute target even if the footer was focused between wheel ticks.
      home.querySelector<HTMLAnchorElement>('.site-foot a[href="#top"]')?.addEventListener("click",e=>{
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        e.stopPropagation();
        scroll.scrollTo(0,{duration:.82,easing:t=>1-Math.pow(1-t,3),
          onComplete:()=>{
            if (signal.aborted) return;
            history.replaceState(history.state,"","#top");
            home.querySelector<HTMLElement>(".crest")?.focus({preventScroll:true});
          }});
      },{signal});
      scroll.on("scroll",ScrollTrigger.update);
      gsap.ticker.add(tick);
      signal.addEventListener("abort",()=>{gsap.ticker.remove(tick);scroll.destroy()});
    });
    import("./lights").then(({light})=>{
      if (!signal.aborted) light(home.querySelector("canvas.floodlights")!,signal);
    });
  }
  const opener = home.querySelector<HTMLElement>(".opener")!;
  const teams = home.querySelector<HTMLElement>("#teams")!;
  const rows = Array.from(teams.querySelectorAll(".list strong"));
  let current = -1;
  function chant(next:number) {
    if (next===current) return;
    current=next;
    teams.dispatchEvent(new CustomEvent("chant",{detail:rows[next]?.textContent || ""}));
  }
  const ctx = gsap.context(()=>{
    // The CSS variables also apply to a poster that mounts midway through a scroll.
    const rip = (y:number) => "polygon(0 0,100% 0,"+
      [0,2,5,7,11,17,18,21,24,29,34,42,44,46,48,56,59,62,68,74,76,79,85,87,90,97,100]
        .map((x,i)=> (100-x)+"% "+(y-x*.16+Math.sin(i*2.5)*1.65)+"%").join(",")+")";
    gsap.timeline({scrollTrigger:{trigger:opener,start:"top top",end:"bottom top",scrub:true,
      onUpdate:({progress})=>opener.classList.toggle("peeling",progress>.32)}})
      .to(opener,{"--flight":1,ease:"none",duration:.68},0)
      .to(opener,{"--rip":"-3%",ease:"none",duration:.77},.23)
      .fromTo(".opening-print",{clipPath:rip(119)},{clipPath:rip(-3),ease:"none",duration:.77},.23);
    gsap.from(".fixture-title .chalk path",{strokeDashoffset:820,duration:.65,ease:"power2.out",
      scrollTrigger:{trigger:".split-flap",start:"top 82%",once:true}});
    const numbers = home.querySelectorAll<HTMLElement>(".split-flap b");
    const flip = gsap.timeline({scrollTrigger:{trigger:".fixture",start:"top 78%",once:true}});
    numbers.forEach((digit,i)=>{
      const end = Number(digit.textContent);
      const steps = 4+i;
      for(let k=1;k<=steps;k++){
        const t = i*.07 + k*.105;
        flip.to(digit,{rotationX:-90,duration:.05,ease:"power1.in"},t)
          .call(()=>{digit.textContent=String((end+10-steps+k)%10)},[],t+.05)
          .fromTo(digit,{rotationX:90},{rotationX:0,duration:.055,immediateRender:false},t+.05);
      }
    });
    ScrollTrigger.create({trigger:teams,start:"top 55%",end:"bottom 45%",
      onUpdate:({progress})=>chant(Math.min(rows.length-1,Math.floor(progress*rows.length))),
      onLeave:()=>chant(-1),onLeaveBack:()=>chant(-1)});
    gsap.from(".departments .list a",{xPercent:3,rotation:2,stagger:.06,ease:"power3.out",
      scrollTrigger:{trigger:teams,start:"top 86%",end:"bottom 91%",scrub:.28}});
    gsap.from(".trophy > div",{xPercent:(i)=>[67,-54,26][i], yPercent:(i)=>[-25,18,47][i],
      rotation:(i)=>[34,-42,16][i],scale:.52,stagger:{each:.15,from:"end"},ease:"back.out(1.3)",
      scrollTrigger:{trigger:".podium",start:"top 95%",end:"center 68%",scrub:.16}});
    ScrollTrigger.create({trigger:".podium",start:"center 66%",once:true,onEnter:()=>{
      const cup = home.querySelector<HTMLElement>(".trophy")!;
      burst(cup);
    }});
    const type = home.querySelectorAll<SVGPathElement>(".end-print path");
    gsap.from(type,{scaleY:.15,transformOrigin:"50% 100%",stagger:.055,ease:"back.out(1.6)",
      scrollTrigger:{trigger:".end-print",start:"top 98%",end:"bottom 90%",scrub:.2}});
  },home);
  const cleanup = setupPlay(home,signal);
  document.fonts.ready.then(()=>{if(!signal.aborted) ScrollTrigger.refresh()});
  return () => {
    controller.abort();
    cleanup();
    ctx.revert();
    chant(-1);
    opener.classList.remove("peeling");
    home.classList.remove("live");
    home.querySelectorAll(".split-flap b").forEach((el,i)=>{el.textContent="2027"[i]});
  };
}

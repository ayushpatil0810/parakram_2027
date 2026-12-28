import Matter from "matter-js";

const { Engine, Bodies, Body, Composite } = Matter;

// Bodies move independently of the links, so the layout and tab order never move.
export function playground(field:HTMLElement, loose = false) {
  const items = Array.from(field.querySelectorAll<HTMLElement>(".decal"));
  const engine = Engine.create({gravity:{x:0,y:loose ? .57 : 0,scale:.001}});
  let frame=0, last=0, start=0;
  let held=-1, pointer=-1, dragged=false;
  let px=0, py=0;
  const anchors = items.map(el=>({x:el.offsetLeft+el.offsetWidth/2,y:el.offsetTop+el.offsetHeight/2}));
  const width=field.clientWidth, height=field.clientHeight;
  const bodies=items.map((el,i)=>Bodies.circle(anchors[i].x,anchors[i].y,el.offsetWidth*.43,
    {restitution:.78,frictionAir:loose ? .009 : .055,friction:.02}));
  const wall = {isStatic:true,restitution:.85};
  const pad=loose ? 0 : Math.min(100,innerWidth*.09);
  Composite.add(engine.world,[...bodies,
    Bodies.rectangle(width/2,-50-pad,width+300,100,wall),
    Bodies.rectangle(width/2,height+50+pad,width+300,100,wall),
    Bodies.rectangle(-50,height/2,100,height+500,wall),
    Bodies.rectangle(width+50,height/2,100,height+500,wall)]);
  function reset() {
    cancelAnimationFrame(frame);
    frame=0;
    if (held>=0) items[held].parentElement?.classList.remove("grabbed");
    held=-1;
    pointer=-1;
    items.forEach((el,i)=>{
      el.style.removeProperty("translate");
      el.style.removeProperty("rotate");
      Body.setPosition(bodies[i],anchors[i]);
      Body.setVelocity(bodies[i],{x:0,y:0});
      Body.setAngle(bodies[i],0);
      Body.setAngularVelocity(bodies[i],0);
    });
  }
  function paint(now:number) {
    const dt=Math.min(33,now-last);
    last=now;
    if (!loose && held<0 && now-start>1850) return reset();
    const steps=dt>20?2:1;
    for (let n=0;n<steps;n++) {
      bodies.forEach((b,i)=>{
        if (loose) return;
        const target=i===held ? {x:px,y:py} : anchors[i];
        const kick=held<0 && now-start<220;
        const pull=i===held ? .32 : kick ? .008 : .072;
        const drag=i===held ? .46 : kick ? .98 : .79;
        const ratio=dt/(steps*16.67);
        const v=(speed:number,distance:number)=>Math.max(-42,Math.min(42,speed*Math.pow(drag,ratio)+distance*pull*ratio));
        Body.setVelocity(b,{x:v(b.velocity.x,target.x-b.position.x),y:v(b.velocity.y,target.y-b.position.y)});
        Body.setAngularVelocity(b,b.angularVelocity*.8-b.angle*.055);
      });
      Engine.update(engine,Math.max(1,dt/steps));
    }
    bodies.forEach((b,i)=>{
      const x=b.position.x-anchors[i].x,y=b.position.y-anchors[i].y;
      items[i].style.translate=x+"px "+y+"px";
      items[i].style.rotate="calc(var(--slant,0deg) + "+b.angle+"rad)";
    });
    frame=requestAnimationFrame(paint);
  }
  function wake() {
    start=performance.now();
    if (!frame) {last=start;frame=requestAnimationFrame(paint)}
  }
  function explode() {
    reset();
    bodies.forEach((b,i)=>{
      const a=2*Math.PI*i/bodies.length;
      const x=loose?width/2:anchors[i].x, y=loose?height*.4:anchors[i].y;
      Body.setPosition(b,{x:x+(loose?Math.cos(a)*width*.16:(width/2-x)*.85),y:y+(loose?Math.sin(a)*height*.13:(height/2-y)*.8)});
      Body.setVelocity(b,{x:loose?Math.cos(a)*19:(x-width/2)*.09,y:loose?Math.sin(a)*20-6:(i%2?-1:1)*12});
      Body.setAngularVelocity(b,(Math.random()-.5)*.46);
    });
    wake();
  }
  const input=new AbortController();
  const signal=input.signal;
  if (!loose) {
    let sx=0,sy=0,chosen=-1;
    field.addEventListener("pointerdown",e=>{
      if (!e.isPrimary || e.button!==0) return;
      dragged=false;
      chosen=items.indexOf((e.target as Element).closest(".decal") as HTMLElement);
      if (chosen<0) return;
      pointer=e.pointerId;sx=e.clientX;sy=e.clientY;
    },{signal});
    window.addEventListener("pointermove",e=>{
      if (pointer!==e.pointerId || chosen<0) return;
      if (!dragged && Math.hypot(e.clientX-sx,e.clientY-sy)<8) return;
      if (!dragged) {
        dragged=true;held=chosen;
        items[held].setPointerCapture(pointer);
        items[held].parentElement!.classList.add("grabbed");
      }
      const box=field.getBoundingClientRect();
      px=Math.min(width,Math.max(0,e.clientX-box.left));py=Math.min(height,Math.max(0,e.clientY-box.top));
      wake();
    },{signal});
    function release(e:PointerEvent) {
      if (pointer!==e.pointerId) return;
      pointer=-1;
      if(held>=0){
        items[held].parentElement!.classList.remove("grabbed");
        held=-1;wake();
      }
    }
    window.addEventListener("pointerup",release,{signal});
    window.addEventListener("pointercancel",release,{signal});
    field.addEventListener("click",e=>{
      if (dragged && e.detail) {e.preventDefault();e.stopPropagation();dragged=false}
    },{capture:true,signal});
  }
  return {explode,reset,dispose(){
    input.abort();reset();
    items.forEach(el=>el.parentElement?.classList.remove("grabbed"));
    Composite.clear(engine.world,false);
    Engine.clear(engine);
  }};
}

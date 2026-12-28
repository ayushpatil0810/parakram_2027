let enabled=false;
let clips:Record<"strike"|"stands", HTMLAudioElement> | undefined;
export function hasSound() {return enabled}
export function playSound(name:"strike"|"stands") {
  if (!enabled || !clips || document.hidden) return;
  const audio=clips[name];
  if (!audio.paused) return;
  audio.currentTime=0;
  audio.play().catch(()=>{});
}
export function toggleSound(){
  enabled=!enabled;
  if (enabled) {
    if (!clips) {
      clips={strike:new Audio("/sounds/strike.wav"),stands:new Audio("/sounds/stands.wav")};
      clips.strike.volume=.46;clips.stands.volume=.29;
    }
    playSound("strike");
  } else if (clips) {
    clips.strike.pause();clips.stands.pause();
  }
  return enabled;
}

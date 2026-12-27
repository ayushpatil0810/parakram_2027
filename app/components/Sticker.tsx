import { sports } from "../data/sports";

export default function Sticker({ slug }: { slug: string }) {
  const index = sports.findIndex(s => s.slug === slug);
  const col = (index % 4) * 100 / 3;
  const row = Math.floor(index / 4) * 100;
  return <span key={slug} aria-hidden="true" className="decal"
    style={{ backgroundPosition: col + "% " + row + "%" }}/>;
}

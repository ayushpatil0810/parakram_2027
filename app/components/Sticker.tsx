// Grid coordinates belong to the artwork, independently of the event order.
const sheets = [
  { url: "stickers", rows: [
    ["cricket", "football", "kabaddi", "badminton"],
    ["table-tennis", "chess", "volleyball", "basketball"],
  ] },
  { url: "extras", rows: [["throwball", "tug-of-war", "carrom"]] },
];

const stickers = new Map(sheets.flatMap(({url, rows}) =>
  rows.flatMap((row, y) => row.map((slug, x) => [slug, {
    backgroundImage: "url(/posters/" + url + ".webp)",
    backgroundSize: row.length * 100 + "% " + rows.length * 100 + "%",
    backgroundPosition: x * 100 / (row.length - 1) + "% " + y * 100 + "%",
  }] as const))
));

export default function Sticker({ slug }: { slug: string }) {
  return <span key={slug} aria-hidden="true" className="decal" style={stickers.get(slug)}/>;
}

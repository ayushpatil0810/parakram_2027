import Link from "@/app/components/MatchLink";
import { notFound } from "next/navigation";
import Inside from "../../components/Inside";
import Sticker from "../../components/Sticker";
import { Arrow } from "../../components/Graphics";
import { sports, getSportBySlug } from "../../data/sports";

export function generateStaticParams() {
  return sports.map(s => ({ sport: s.slug }));
}

const chants: Record<string,string> = {
  cricket: "Two runs to win. One ball left. Who’s taking strike?",
  football: "One through ball can put your whole department on its feet.",
  kabaddi: "Seven defenders. One breath. Bring the point home.",
  badminton: "A drop at the net. A smash down the line. Make them cover every inch.",
  "table-tennis": "Read the spin before you swing.",
  chess: "A quiet room. A ticking clock. Find the move they missed.",
  volleyball: "Three touches to turn a save into a spike.",
  basketball: "Call the screen, cut to the rim and beat the buzzer.",
};

export default async function SportPage({params}: {params: Promise<{sport:string}>}) {
  const sport = getSportBySlug((await params).sport);
  if (!sport) notFound();
  const next = sports[(sports.indexOf(sport)+1) % sports.length];
  return <Inside>
    <div className="sub-nav"><Link href="/sports"><Arrow angle={180}/> All sports</Link><Link href={"/sports/"+next.slug}>{next.name} <Arrow/></Link></div>
    <section className="detail">
      <div><h1 className="display">{sport.name}</h1><p>{chants[sport.slug]}</p></div>
      <div className="facts">
        <Sticker slug={sport.slug}/>
        <h2>{sport.isTeamSport ? sport.teamSize + " a side" : sport.teamSize === 1 ? "Individual" : "Singles & doubles"}</h2>
        {sport.isTeamSport && <p>{sport.roles.join(" · ")}</p>}
        <p>DIT Pimpri, Pune<br/>2027 fixtures to be announced</p>
        <Link href="/register" className="action">Registration <Arrow angle={-45}/></Link>
      </div>
    </section>
  </Inside>;
}

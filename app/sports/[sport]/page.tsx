import Link from "@/app/components/MatchLink";
import { notFound } from "next/navigation";
import KeepUp from "../../components/KeepUp";
import Inside from "../../components/Inside";
import Sticker from "../../components/Sticker";
import { Arrow } from "../../components/Graphics";
import { sports, getSportBySlug } from "../../data/sports";
import PuneriPati from "../../components/PuneriPati";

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
  throwball: "Catch it clean. Send it into the gap before they reset.",
  "tug-of-war": "Dig in your heels. Wait for the call. Pull as one.",
  carrom: "The queen is in. Can you find the cover?",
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
      <div>
        <h1 className="display">{sport.name}</h1>
        <p>{chants[sport.slug]}</p>
        <PuneriPati sport={sport.slug}/>
      </div>
      <div className="facts">
        <Sticker slug={sport.slug}/>
        <h2>{sport.eligibility}</h2>
        <p>DIT Pimpri, Pune<br/>2027 fixtures to be announced<br/>To play, contact your department coordinator.</p>
        <Link href="/jersey" className="action">Get jersey <Arrow angle={-45}/></Link>
        {sport.slug === "basketball" && <KeepUp/>}
      </div>
    </section>
  </Inside>;
}

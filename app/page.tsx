import Link from "@/app/components/MatchLink";
import { PaperShower } from "./components/FieldEffects";
import HeroSection from "./components/HeroSection";
import Footer from "./components/Footer";
import { Arrow, Cross } from "./components/Graphics";
import { departments } from "./data/departments";
import { pastWinners } from "./data/archive";
import { sports } from "./data/sports";
import Sticker from "./components/Sticker";

export default function Home() {
  return <div className="fest" id="top">
    <main>
      <HeroSection/>
      <section className="about" id="about">
        <div className="terrace" data-field="">
          <div className="crowd"/>
          <h2 className="display"><span>Khel.</span> <em>Dil se.</em></h2>
          <PaperShower onEntry/>
        </div>
        <div className="manifesto">
          <p>Every year since 2018, Parakram has turned DIT Pimpri into one big inter-department rivalry. For 2027, we’re playing eight sports, from the first raid on the kabaddi mat to the last move on the chessboard.</p>
          <Link href="/sports" className="action">All eight sports <Arrow angle={-45}/></Link>
        </div>
        <nav className="fan" aria-label="Explore all sports">
          {sports.map(sport =>
            <Link key={sport.slug} href={"/sports/"+sport.slug}>
              <Sticker slug={sport.slug}/>
              <strong>{sport.name}</strong>
            </Link>
          )}
        </nav>
      </section>
      <section id="schedule" className="fixture">
        <h2 className="display">Schedule</h2>
        <div><p>Match dates and venues are still being decided. The 2027 fixtures will appear here once confirmed.</p>
          <Link className="action" href="/register">Registration <Arrow angle={-45}/></Link>
        </div>
      </section>
      <section className="lineup departments" id="teams">
        <h2 className="display">Find your <br/>side<span>.</span></h2>
        <div className="list">
          {departments.map(d => <Link href={"/teams/"+d.slug} key={d.slug}>
            <strong>{d.shortName}</strong><span>{d.name}</span><Arrow angle={-45}/>
          </Link>)}
        </div>
      </section>
      <section className="archive">
        <h2 className="display">Past winners</h2>
        {pastWinners.map(w => <details key={w.year} name="archive">
          <summary>{w.year} <strong>{w.team}</strong><Cross/></summary>
          <p>{w.department} · Captain {w.captain}<br/>{w.score} against {w.runnerUp} · {w.highlight}</p>
        </details>)}
      </section>
    </main>
    <Footer/>
  </div>;
}

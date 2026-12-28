import Link from "@/app/components/MatchLink";
import { PaperShower } from "./components/FieldEffects";
import HeroSection from "./components/HeroSection";
import Footer from "./components/Footer";
import { Arrow } from "./components/Graphics";
import Departments from "./components/Departments";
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
          <p>Every year since 2018, Parakram has turned DIT Pimpri into one big inter-department rivalry. For 2027, we’re playing {sports.length} sports, from the first raid on the kabaddi mat to the last move on the chessboard.</p>
          <Link href="/sports" className="action">All {sports.length} sports <Arrow angle={-45}/></Link>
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
      <Departments/>
      <section className="archive">
        <h2 className="display">Past winners</h2>
        <div className="podium" data-field="" aria-hidden="true">
          <div className="trophy"/>
          <PaperShower onEntry/>
        </div>
        <ol>
          {pastWinners.map(w => <li key={w.year}>
            <time>{w.year}</time><strong>{w.team}</strong>
          </li>)}
        </ol>
      </section>
    </main>
    <Footer/>
  </div>;
}

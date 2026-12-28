import Link from "@/app/components/MatchLink";
import { PaperShower } from "./components/FieldEffects";
import HeroSection from "./components/HeroSection";
import Footer from "./components/Footer";
import { Arrow } from "./components/Graphics";
import Departments from "./components/Departments";
import { pastWinners } from "./data/archive";
import { sports } from "./data/sports";
import Sticker from "./components/Sticker";
import Showtime from "./components/Showtime";
import { Masthead } from "./components/Graphics";
import "./showtime.css";
import localFont from "next/font/local";

const khand = localFont({
  src: "../node_modules/@fontsource/khand/files/khand-devanagari-700-normal.woff2",
  weight: "700", preload: false, variable: "--khand",
});

export default function Home() {
  return <div className="fest festival-home" id="top">
    <Showtime/>
    <main>
      <HeroSection/>
      <section className="about" id="about">
        <div className="terrace" data-field="">
          <div className="crowd"/>
          <h2 className={"display " + khand.variable} lang="mr">
            <span>राडा होणार,</span>{" "}
            <em>पोरं नाही ऐकणार!
              <svg viewBox="0 0 424 42" aria-hidden="true" fill="currentColor">
                <path d="M1 22C91 3 297-5 423 11L395 14C294 9 181 15 123 21C215 15 293 17 361 25C226 22 136 29 63 41L76 29L178 14L7 31Z"/>
              </svg>
            </em>
          </h2>
          <PaperShower onEntry/>
        </div>
        <div className="manifesto">
          <p>Every year since 2018, Parakram has turned DIT Pimpri into one big inter-department rivalry. For 2027, we’re playing {sports.length} sports, from the first raid on the kabaddi mat to the last move on the chessboard.</p>
          <Link href="/sports" className="action">All {sports.length} sports <Arrow angle={-45}/></Link>
        </div>
        <nav className="fan" aria-label="Explore all sports">
          {sports.map(sport =>
            <Link key={sport.slug} href={"/sports/"+sport.slug} draggable={false}>
              <Sticker slug={sport.slug}/>
              <strong>{sport.name}</strong>
            </Link>
          )}
        </nav>
      </section>
      <section id="schedule" className="fixture">
        <div className="fixture-title">
          <h2 className="display">Schedule</h2>
          <div className="split-flap" aria-hidden="true">
            {Array.from("2027",(digit,i)=><span key={i}><b>{digit}</b></span>)}
          </div>
          <svg className="chalk" viewBox="0 0 320 60" aria-hidden="true">
            <path d="M4 26Q122 2 309 14Q128 23 51 50Q194 30 264 35"/>
          </svg>
        </div>
        <div><p>Match dates and venues are still being decided. The 2027 fixtures will appear here once confirmed.</p>
          <Link className="action" href="/register">Registration <Arrow angle={-45}/></Link>
        </div>
      </section>
      <Departments/>
      <section className="archive">
        <h2 className="display">Past winners</h2>
        <div className="podium" data-field="" aria-hidden="true">
          <div className="trophy">
            {["bowl","stem","base"].map(piece=><div key={piece} className={piece}/>)}
          </div>
          <PaperShower onEntry/>
        </div>
        <ol>
          {pastWinners.map(w => <li key={w.year}>
            <time>{w.year}</time><strong>{w.team}</strong>
          </li>)}
        </ol>
      </section>
    </main>
    <div className="end-print"><Masthead/></div>
    <Footer/>
  </div>;
}

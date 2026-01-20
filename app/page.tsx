import Navigation from "./components/Navigation";
import HeroSection from "./components/HeroSection";
import AboutSection from "./components/AboutSection";
import PastWinnersSection from "./components/PastWinnersSection";
import DepartmentTeamsSection from "./components/DepartmentTeamsSection";
import ScheduleSection from "./components/ScheduleSection";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <>
      <Navigation />
      <main>
        <HeroSection />
        <AboutSection />
        <PastWinnersSection />
        <DepartmentTeamsSection />
        <ScheduleSection />
      </main>
      <Footer />
    </>
  );
}

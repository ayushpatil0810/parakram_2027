import Inside from "../components/Inside";
import { Arrow } from "../components/Graphics";
import Link from "@/app/components/MatchLink";

export const metadata = { title: "Registration" };

export default function Register() {
  return <Inside>
    <section className="waiting print">
      <h1 className="display">Registration<br/><em>coming soon</em></h1>
      <p>Sign-ups for Parakram 2027 at DIT Pimpri will open here. The opening date is still to be announced.</p>
      <Link href="/sports" className="action">Explore sports <Arrow angle={-45}/></Link>
    </section>
  </Inside>;
}

import Link from "@/app/components/MatchLink";
import Inside from "./components/Inside";

export default function NotFound() {
  return <Inside><section className="waiting print">
    <h1 className="display">Out of bounds</h1>
    <p>We couldn’t find that page.</p>
    <Link href="/" className="action">Back to Parakram</Link>
  </section></Inside>;
}

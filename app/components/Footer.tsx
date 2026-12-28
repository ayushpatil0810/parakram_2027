import StaffLink from "next/link";
import Link from "@/app/components/MatchLink";
import { Arrow, Crest } from "./Graphics";

export default function Footer() {
  return <footer className="site-foot">
    <Link href="/" aria-label="Parakram home"><Crest/></Link>
    <span>Parakram 2027<br/>DIT Pimpri, Pune</span>
    <Link href="/sports">Sports</Link>
    <Link href="/jersey">Jersey studio</Link>
    <Link href="/orders">My order</Link>
    <StaffLink href="/admin">Staff</StaffLink>
    <a href="#top" aria-label="Back to top" className="round"><Arrow angle={-90}/></a>
  </footer>;
}

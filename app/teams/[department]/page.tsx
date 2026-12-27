import Link from "@/app/components/MatchLink";
import { notFound } from "next/navigation";
import { departments, getDepartmentBySlug } from "../../data/departments";
import Inside from "../../components/Inside";
import { Arrow } from "../../components/Graphics";

export function generateStaticParams() {
  return departments.map(d => ({ department: d.slug }));
}

export default async function Teams({params}: {params: Promise<{department:string}>}) {
  const dept = getDepartmentBySlug((await params).department);
  if (!dept) notFound();
  return <Inside>
    <div className="sub-nav"><Link href="/#teams"><Arrow angle={180}/> Departments</Link></div>
    <section className="detail">
      <div><h1 className="display">{dept.shortName}</h1><p>{dept.name}</p></div>
      <div className="facts">
        <h2>{dept.teams.map(t => t.name).join(" / ")}</h2>
        <p>These team names are from the previous edition. The 2027 squads will be announced after registration.</p>
        <Link href="/jersey" className="action">Jersey studio <Arrow angle={-45}/></Link>
      </div>
    </section>
  </Inside>;
}

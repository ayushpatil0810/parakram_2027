import Navigation from "./Navigation";
import Footer from "./Footer";

export default function Inside({ children }: { children: React.ReactNode }) {
  return <div id="top" className="fest">
    <Navigation/>
    <main className="inside">{children}</main>
    <Footer/>
  </div>;
}

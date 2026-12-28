import localFont from "next/font/local";
import "./puneri-pati.css";

const tiro = localFont({
  src: "../../node_modules/@fontsource/tiro-devanagari-marathi/files/tiro-devanagari-marathi-devanagari-400-normal.woff2",
  weight: "400",
  preload: false,
});

const patya: Record<string, string> = {
  "cricket": "सोपा कॅच होता म्हणणाऱ्यांनी पुढचा पकडावा.",
  "football": "लाथ मारण्याच्या कलेला इथे प्रोत्साहन दिले जाते.",
  "kabaddi": "पाय ओढण्याचा अनुभव इथे कामी येईल.",
  "basketball": "उंचीचा उपयोग कधीतरी करावा.",
  "volleyball": "उड्या मारण्यास अधिकृत परवानगी आहे.",
  "throwball": "फेकाफेकीला इथे गुण मिळतात.",
  "tug-of-war": "एकमेकांचे पाय ओढून झाले असतील तर दोरी ओढावी.",
  "badminton": "फुलाची काळजी करू नये.",
  "carrom": "सोंगट्या हलवण्याचा अनुभव असल्यास उत्तम.",
  "chess": "डोकं वापरण्यास सक्त परवानगी आहे.",
  "table-tennis": "टेबल अभ्यासासाठीच असतं असं कोणी सांगितलं?"
};

export default function PuneriPati({sport}: {sport:string}) {
  const joke = patya[sport];
  if (!joke) return null;
  return <aside className={"pati " + tiro.className} lang="mr">
    <i aria-hidden="true"/><i aria-hidden="true"/>
    <span>{joke}</span>
    <i aria-hidden="true"/><i aria-hidden="true"/>
  </aside>;
}

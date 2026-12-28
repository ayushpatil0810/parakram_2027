export interface Sport {
  name: string;
  slug: string;
  eligibility: "Boys & Girls" | "Boys only" | "Girls only";
}

export const sports: Sport[] = [
  { name: "Cricket", slug: "cricket", eligibility: "Boys & Girls" },
  { name: "Football", slug: "football", eligibility: "Boys only" },
  { name: "Kabaddi", slug: "kabaddi", eligibility: "Boys only" },
  { name: "Basketball", slug: "basketball", eligibility: "Boys & Girls" },
  { name: "Volleyball", slug: "volleyball", eligibility: "Boys only" },
  { name: "Throwball", slug: "throwball", eligibility: "Girls only" },
  { name: "Tug of War", slug: "tug-of-war", eligibility: "Boys & Girls" },
  { name: "Badminton", slug: "badminton", eligibility: "Boys & Girls" },
  { name: "Carrom", slug: "carrom", eligibility: "Boys & Girls" },
  { name: "Chess", slug: "chess", eligibility: "Boys & Girls" },
  { name: "Table Tennis", slug: "table-tennis", eligibility: "Boys & Girls" },
];

export function getSportBySlug(slug: string): Sport | undefined {
    return sports.find((sport) => sport.slug === slug);
}

export interface Department {
  name: string;
  shortName: string;
  slug: string;
}

export const departments: Department[] = [
  { name: "Artificial Intelligence and Data Science", shortName: "AI&DS", slug: "ai-ds" },
  { name: "Automation and Robotics", shortName: "A&R", slug: "automation-robotics" },
  { name: "Civil Engineering", shortName: "CIVIL", slug: "civil" },
  { name: "Computer Engineering", shortName: "COMP", slug: "comp" },
  { name: "Electrical Engineering", shortName: "ELEC", slug: "electrical" },
  { name: "Electronics and Telecommunication", shortName: "ENTC", slug: "entc" },
  { name: "First Year Engineering", shortName: "FY", slug: "fy" },
  { name: "Information Technology", shortName: "IT", slug: "it" },
  { name: "Instrumentation Engineering", shortName: "INST", slug: "instrumentation" },
  { name: "Mechanical Engineering", shortName: "MECH", slug: "mech" },
];

export function getDepartmentBySlug(slug: string) {
  return departments.find(dept => dept.slug === slug);
}

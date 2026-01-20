/**
 * Department & Team Data
 * Shared data module for all department/team information
 */

export interface Player {
    name: string;
    role: string;
    isCaptain?: boolean;
}

export interface Team {
    name: string;
    shortName: string;
    color: string;
    players: Player[];
}

export interface Department {
    name: string;
    shortName: string;
    slug: string;
    teams: [Team, Team];
}

export const departments: Department[] = [
    {
        name: "First Year",
        shortName: "FY",
        slug: "fy",
        teams: [
            {
                name: "Rookie Risers",
                shortName: "RR",
                color: "#9333EA",
                players: [],
            },
            {
                name: "Fresh Force",
                shortName: "FF",
                color: "#7C3AED",
                players: [],
            },
        ],
    },
    {
        name: "Computer Engineering",
        shortName: "COMP",
        slug: "comp",
        teams: [
            {
                name: "Binary Blasters",
                shortName: "BB",
                color: "#E54B2A",
                players: [
                    { name: "Arjun Mehta", role: "Batsman", isCaptain: true },
                    { name: "Rohan Sharma", role: "All-rounder" },
                    { name: "Karthik Iyer", role: "Bowler" },
                    { name: "Aditya Patel", role: "Wicketkeeper" },
                    { name: "Vikram Singh", role: "Batsman" },
                    { name: "Nikhil Rao", role: "Bowler" },
                ],
            },
            {
                name: "Code Crushers",
                shortName: "CC",
                color: "#C9A227",
                players: [
                    { name: "Suresh Nair", role: "All-rounder", isCaptain: true },
                    { name: "Rahul Verma", role: "Batsman" },
                    { name: "Ankit Joshi", role: "Bowler" },
                    { name: "Prateek Gupta", role: "Batsman" },
                    { name: "Manish Kumar", role: "Wicketkeeper" },
                    { name: "Sanjay Reddy", role: "Bowler" },
                ],
            },
        ],
    },
    {
        name: "Mechanical Engineering",
        shortName: "MECH",
        slug: "mech",
        teams: [
            {
                name: "Iron Wolves",
                shortName: "IW",
                color: "#8B7355",
                players: [
                    { name: "Virat Menon", role: "Batsman", isCaptain: true },
                    { name: "Harsh Pandey", role: "Bowler" },
                    { name: "Ajay Thakur", role: "All-rounder" },
                    { name: "Deepak Chauhan", role: "Batsman" },
                    { name: "Rajesh Yadav", role: "Wicketkeeper" },
                    { name: "Mohan Pillai", role: "Bowler" },
                ],
            },
            {
                name: "Steel Spartans",
                shortName: "SS",
                color: "#4A5568",
                players: [
                    { name: "Akash Mishra", role: "All-rounder", isCaptain: true },
                    { name: "Gaurav Tiwari", role: "Batsman" },
                    { name: "Pankaj Dubey", role: "Bowler" },
                    { name: "Yash Sharma", role: "Batsman" },
                    { name: "Kunal Saxena", role: "Wicketkeeper" },
                    { name: "Abhishek Roy", role: "Bowler" },
                ],
            },
        ],
    },
    {
        name: "Electronics & Communication",
        shortName: "ENTC",
        slug: "entc",
        teams: [
            {
                name: "Circuit Breakers",
                shortName: "CB",
                color: "#2D5A27",
                players: [
                    { name: "Sachin Patel", role: "Bowler", isCaptain: true },
                    { name: "Tarun Agarwal", role: "Batsman" },
                    { name: "Naveen Kulkarni", role: "All-rounder" },
                    { name: "Siddharth Jain", role: "Batsman" },
                    { name: "Varun Menon", role: "Wicketkeeper" },
                    { name: "Ashwin Nair", role: "Bowler" },
                ],
            },
            {
                name: "Signal Strikers",
                shortName: "SG",
                color: "#3D7A37",
                players: [
                    { name: "Ravi Kumar", role: "Batsman", isCaptain: true },
                    { name: "Shubham Desai", role: "Bowler" },
                    { name: "Omkar Patil", role: "All-rounder" },
                    { name: "Tejas Sawant", role: "Batsman" },
                    { name: "Nitin More", role: "Wicketkeeper" },
                    { name: "Pratik Gaikwad", role: "Bowler" },
                ],
            },
        ],
    },
    {
        name: "Information Technology",
        shortName: "IT",
        slug: "it",
        teams: [
            {
                name: "Data Dragons",
                shortName: "DD",
                color: "#FF6B4A",
                players: [
                    { name: "Yuvraj Singh", role: "All-rounder", isCaptain: true },
                    { name: "Amit Sharma", role: "Batsman" },
                    { name: "Vishal Reddy", role: "Bowler" },
                    { name: "Karan Malhotra", role: "Batsman" },
                    { name: "Rohit Pillai", role: "Wicketkeeper" },
                    { name: "Sandeep Nair", role: "Bowler" },
                ],
            },
            {
                name: "Cloud Commanders",
                shortName: "CM",
                color: "#5B8DEF",
                players: [
                    { name: "MS Dhawan", role: "Wicketkeeper", isCaptain: true },
                    { name: "Aryan Kapoor", role: "Batsman" },
                    { name: "Ishaan Verma", role: "Bowler" },
                    { name: "Dev Patel", role: "All-rounder" },
                    { name: "Sahil Gupta", role: "Batsman" },
                    { name: "Tanmay Joshi", role: "Bowler" },
                ],
            },
        ],
    },
];

/**
 * Get a department by its URL slug
 */
export function getDepartmentBySlug(slug: string): Department | undefined {
    return departments.find((dept) => dept.slug === slug);
}

/**
 * Get all department slugs for static generation
 */
export function getAllDepartmentSlugs(): string[] {
    return departments.map((dept) => dept.slug);
}

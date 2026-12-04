import type { Dict } from "./es";

const ui: Dict["ui"] = {
  htmlLang: "en",
  metaTitle: "BPO Games Colombia · The BPO League",
  metaDescription:
    "A knockout tournament for Colombian BPOs and contact centers. Compete on performance, climb the bracket and win cash prizes.",
  ogLocale: "en_US",
  signIn: "Sign in",
  navLabel: "Main",
  crestAlt: "BPO Games Colombia crest",
  bracketAlt: "16-team knockout bracket",
  medalAlt: "Medal for place",
  language: "Language",
  switchTo: "Español",
  switchToCode: "es",
};

const nav: Dict["nav"] = [
  { href: "#como-funciona", label: "How it works" },
  { href: "#reglas", label: "Rules" },
  { href: "#premios", label: "Prizes" },
  { href: "#calendario", label: "Schedule" },
  { href: "#preguntas", label: "FAQ" },
];

const hero: Dict["hero"] = {
  badge: "Registration open · 2027 Season",
  title: ["The league of", "Colombia's BPOs"],
  subtitle:
    "Your contact center against the best in the country. Knockout format, daily results and cash prizes. Here the biggest doesn't win: the best player does.",
  primary: "Register my BPO",
  secondary: "See how it works",
  chips: ["16 teams", "6 weeks of competition", "Cash prizes"],
};

const stats: Dict["stats"] = [
  { value: "16", label: "BPOs competing" },
  { value: "6", label: "Weeks of matches" },
  { value: "1", label: "Point for each day won" },
  { value: "3", label: "Points to advance" },
];

const how: Dict["how"] = {
  eyebrow: "How it works",
  title: "A knockout tournament, just like the World Cup",
  lead: "Every BPO is a club. Every business day is a match. Results come from your team's real sales.",
  steps: [
    { n: "1", title: "Register your BPO", text: "Enter your center's name and crest, and receive your access pass." },
    { n: "2", title: "Play every day", text: "Monday to Friday your team faces its bracket rival. Every day won is worth 1 point." },
    { n: "3", title: "Reach the final", text: "The first to 3 points moves on. Reach 3 defeats and you're out." },
  ],
  space: {
    title: "Your pass, your pitch",
    text: "With your pass you enter a private space for your BPO: your name, your crest, your agents and your results. Nobody else sees your data.",
    items: ["Scoreboard for your BPO", "Your bracket and next rival", "Ranking of your agents", "Match history"],
  },
};

const fair: Dict["fair"] = {
  eyebrow: "Fair play",
  title: "Any size can win",
  text: "We know some centers have hundreds of agents and others just a handful. That's why the score is based on performance, not raw volume, so a small, disciplined team can beat a giant.",
  points: [
    { title: "Fair scoring", text: "Results are adjusted to the size of the team." },
    { title: "Verified data", text: "Every sale is validated before it counts toward the score." },
    { title: "Equal rules", text: "The same rulebook and the same metrics for everyone." },
  ],
  note: "The exact scoring method will be published with the official rulebook.",
};

const rules: Dict["rules"] = {
  eyebrow: "Rulebook",
  title: "The rules of the match",
  groups: [
    {
      title: "Weekly format",
      items: [
        "5 competition days per week, Monday to Friday.",
        "Each day counts as 1 match and 1 point.",
        "Weekends are a break between rounds.",
      ],
    },
    {
      title: "How teams advance",
      items: [
        "The first team to win 3 days advances to the next round.",
        "A team that loses 3 days is eliminated.",
        "Knockout format until a champion is crowned.",
      ],
    },
    {
      title: "Requirements to take part",
      items: [
        "Registration completed and paid before the deadline.",
        "A minimum of monthly sales to be eligible for cash prizes.",
        "Acceptance of the league's official rulebook.",
      ],
    },
  ],
  warning: "To qualify for cash prizes, your BPO must meet the monthly sales minimum set in the rulebook.",
};

const prizes: Dict["prizes"] = {
  eyebrow: "Prizes",
  title: "Play for glory and for the prize",
  lead: "The top three teams in the league win cash prizes. Sample amounts (PLACEHOLDER).",
  podium: [
    { place: 1, name: "Champion", amount: "USD 10,000", perks: ["Cash prize", "Champion's trophy", "Dedicated account manager for 1 month", "Social media recognition"] },
    { place: 2, name: "Runner-up", amount: "USD 5,000", perks: ["Cash prize", "Runner-up trophy", "Social media recognition"] },
    { place: 3, name: "Third place", amount: "USD 2,500", perks: ["Cash prize", "Bronze trophy", "Social media recognition"] },
  ],
};

const schedule: Dict["schedule"] = {
  eyebrow: "Schedule",
  title: "The road to the final",
  lead: "Dates to be confirmed. We'll let you know well in advance.",
  phases: [
    { name: "Registration", detail: "Register your BPO and get your pass", when: "Open" },
    { name: "Qualifying week", detail: "Try the system before the first match", when: "TBC" },
    { name: "Round of 16", detail: "16 → 8 teams", when: "TBC" },
    { name: "Quarter-finals", detail: "8 → 4 teams", when: "TBC" },
    { name: "Semi-finals", detail: "4 → 2 teams", when: "TBC" },
    { name: "The Grand Final", detail: "The champion is decided", when: "TBC" },
  ],
};

const faq: Dict["faq"] = {
  eyebrow: "Frequently asked questions",
  title: "Before you step onto the pitch",
  items: [
    { q: "Who can take part?", a: "Any BPO or contact center that sells by phone, whatever its size. Each center competes as a club under its own name." },
    { q: "How are matches decided?", a: "Each business day is a match won with the team's sales results. The first to win 3 days moves on." },
    { q: "Does my small team stand a chance against a big one?", a: "Yes. The score is adjusted to team size to reward performance, not just volume." },
    { q: "What does my BPO see once registered?", a: "A private space with your name and crest: your scoreboard, your bracket, your next rival and your agent ranking. Your center's data is not visible to others." },
    { q: "How do I pay the registration fee?", a: "When you register we contact you to confirm payment and activate your pass. Payment methods will be published before registration closes." },
    { q: "What happens if my team is eliminated?", a: "You keep access to your space and your history for the whole season." },
  ],
};

const contact: Dict["contact"] = {
  title: "Ready to step onto the pitch?",
  text: "Register your BPO today or write to us if you have questions. Spots are limited to 16 teams.",
  primary: "Register my BPO on WhatsApp",
  secondary: "Send an email",
};

const footer: Dict["footer"] = {
  tagline: "The league of Colombia's BPOs",
  legal: "© 2027 BPO Games. All rights reserved.",
};

export const en: Dict = { ui, nav, hero, stats, how, fair, rules, prizes, schedule, faq, contact, footer };

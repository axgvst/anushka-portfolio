// VERIFIED CONTENT — every string below is sourced from /workspace/portfolio-research/anushka-profile.md
// (Master résumé, Dec 7 2026 TikTok résumé, Buena Vida project notes) plus owner-approved decisions
// (GPA 3.9, Expected June 2028). DO NOT add, embellish, or invent facts, metrics, or dates.

export const profile = {
  name: "Anushka Bharadwaj",
  positioning: "Product · Marketing · Operations",
  program: "SCU MBA '28",
  location: "San Jose, CA",
  email: "anushka.bharadwaj@gmail.com",
  linkedin: "https://www.linkedin.com/in/anushka-b-6083b7a9/",
  summary:
    "MBA candidate focused on product and marketing, with experience in customer journeys, loyalty programs, and e-commerce research. At Isha Life, I map shopping friction and work with product, marketing, and engineering on loyalty and checkout tests. At Scotiabank, I helped roll out Scene+ rewards across about 20 branches and used Salesforce and Excel to keep mortgage closings and pipelines on track.",
  authorization: "U.S. authorized; no sponsorship needed.",
};

// Curatorial note: arranged facts (no new claims)
export const curatorialNote = {
  lede: "Psychology, art, retail, finance, and product, in one practice.",
  paragraphs: [
    "Anushka trained as a Psychology Specialist at the University of Toronto Scarborough, with coursework in decision making, advanced statistics, and research methods.",
    "Her early work was in galleries. As a Youth Council Executive at the Art Gallery of Ontario, she worked with artist Abbas Akhavan on the Gallery Intervention Project and helped curate themed installations.",
    "She then moved through retail merchandising at Aritzia, service-parts logistics at Compugen, and client advisory at Scotiabank, where she helped roll out Scene+ rewards across about 20 branches.",
    "Today she volunteers as a Project Manager for Isha Life North America, mapping e-commerce shopping journeys and shaping a loyalty program, while completing her MBA at Santa Clara University's Leavey School of Business.",
  ],
  facts: [
    { label: "MBA", value: "Santa Clara University, Leavey School of Business" },
    { label: "GPA", value: "3.9" },
    { label: "Expected", value: "June 2028" },
    { label: "Work authorization", value: "U.S. authorized; no sponsorship needed" },
  ],
};

export type Role = {
  id: string;
  org: string;
  title: string;
  place: string;
  dates: string;
  points: string[];
};

export const experience: Role[] = [
  {
    id: "isha",
    org: "Isha Foundation · Isha Life North America",
    title: "Volunteer Project Manager",
    place: "Remote",
    dates: "Jan 2026 – Present",
    points: [
      "Benchmark Isha Life’s e-commerce site against competing wellness retailers and compare storefronts across regions to improve navigation, product discovery, and checkout.",
      "Map the shopping journey to spot where visitors disengage, abandon carts, or miss reasons to return.",
      "Developed a loyalty program proposal to encourage repeat purchases; researched comparable rewards programs and presented recommendations to the North America team.",
      "Work with product, marketing, and engineering on feasibility, approvals, and plans for A/B tests and email campaigns.",
    ],
  },
  {
    id: "scotiabank-fa",
    org: "Scotiabank",
    title: "Financial Advisor & Project Lead",
    place: "Ontario, Canada",
    dates: "Jul 2022 – Jan 2024",
    points: [
      "Managed a portfolio of 700+ clients across credit, investments, insurance, and mortgages.",
      "Selected as a Scene+ ambassador within three months; helped roll out the loyalty program across approximately 20 branches and trained 10+ advisors.",
      "Built an Excel rewards calculator that converted a customer’s spending assumptions into estimated Scene+ points and dollar value.",
      "Built a mortgage closing tracker with owners and due dates, and used Salesforce, Excel, and Power BI to flag closings and aging leads.",
    ],
  },
  {
    id: "scotiabank-cx",
    org: "Scotiabank",
    title: "Customer Experience Associate",
    place: "Ontario, Canada",
    dates: "Jul 2021 – Jul 2022",
    points: [
      "Identified credit and investment needs during everyday banking transactions.",
      "Created a three-month onboarding plan and shared FAQ to help new hires answer recurring customer questions.",
      "Coordinated with wealth advisors, underwriting, and risk teams to resolve complex client requests.",
    ],
  },
  {
    id: "compugen",
    org: "Compugen Inc.",
    title: "Service Parts Receiver, Parts Logistics",
    place: "Ontario, Canada",
    dates: "Nov 2020 – Jul 2021",
    points: [
      "Managed service-parts receiving, inventory, and procurement workflows in JD Edwards ERP; tracked low-stock SKUs and reconciled weekly cycle counts.",
      "Coordinated with procurement, warehouse, and field teams to confirm delivery dates and arrange substitutions during supply disruptions.",
      "Received the Encore Award for Customer Focus and Best Team Player, April 2021.",
    ],
  },
  {
    id: "aritzia",
    org: "Aritzia",
    title: "Seasonal Retail Merchandiser",
    place: "Toronto, Ontario",
    dates: "Dec 2016 – Feb 2017",
    points: [
      "Executed visual merchandising changes by moving merchandise, shelving, and fixtures.",
      "Worked with sales associates and incorporated staff feedback into displays.",
    ],
  },
  {
    id: "ago",
    org: "Art Gallery of Ontario",
    title: "Youth Council Executive",
    place: "Toronto, Ontario",
    dates: "Oct 2015 – Oct 2017",
    points: [
      "Worked with artist Abbas Akhavan on the Gallery Intervention Project and helped curate themed installations.",
      "Developed ideas for Free After Three youth programs and gallery nights; coordinated artists, venue staff, and volunteers.",
      "Also served as Artist’s Assistant to Jérôme Havre (Jan 2016), collaborating in French on an installation.",
    ],
  },
];

export type CaseStudy = {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  medium: string; // museum-plaque style "medium" line
  dates: string;
  context: string;
  challenge: string;
  approach: string[];
  outcomes: string[];
};

export const work: CaseStudy[] = [
  {
    id: "isha",
    index: "I",
    title: "Isha Life North America",
    subtitle: "E-Commerce Friction Audit & Loyalty Program A/B Strategy",
    medium: "Journey mapping · Competitive benchmarking · Loyalty design",
    dates: "2026 – Present",
    context:
      "Volunteer Project Manager for Isha Foundation’s Isha Life North America, analyzing website performance and customer behavior to identify revenue opportunities that support foundation programs.",
    challenge:
      "Find where visitors disengage, abandon carts, or miss reasons to return, and encourage repeat purchases.",
    approach: [
      "Benchmarked the site against competing wellness retailers and compared Isha Life storefronts across regions.",
      "Mapped the shopping journey across navigation, product discovery, and checkout.",
      "Proposed subscriptions, product bundles, cart improvements, and free-shipping thresholds to increase average order value.",
      "Researched comparable rewards programs and developed a loyalty program proposal.",
    ],
    outcomes: [
      "Presented loyalty recommendations to the North America team.",
      "Working with product, marketing, and engineering on feasibility, approvals, and plans for A/B tests and email campaigns, using repeat purchases and average order value as measures of success.",
    ],
  },
  {
    id: "buena-vida",
    index: "II",
    title: "Buena Vida Specialty Coffee",
    subtitle: "Omnichannel B2C & B2B Growth Strategy · SCU MBA",
    medium: "MKTG 3000 · Team 6 · Instagram (B2C) & LinkedIn (B2B)",
    dates: "Fall 2026",
    context:
      "Client project for Buena Vida, a Costa Rican specialty coffee brand grown with regenerative farming. Anushka owned customer lifetime value, segmentation and targeting, Product in the four Ps, and allocating and controlling resources.",
    challenge:
      "Instagram reached about 460K views in 90 days, about half from non-followers, but follow rate fell from 2.43% to 1.49%, only 4.7% of profile visitors tapped the bio link, and zero orders were tracked.",
    approach: [
      "Estimated one café’s lifetime value at about $35,568 (illustrative; assumed 45% margin and 10% discount rate, with client-reported 95% retention).",
      "Prioritized independent cafés in Costa Rica now and the U.S. later; tested home brewers with a small Instagram pilot.",
      "Proposed a weekly “What’s Brewing at Buena Vida?” series, with every product post showing one bag with name, roast level, tasting notes, and size readable.",
      "On LinkedIn, proposed a swipeable wholesale guide for cafés and hotels.",
    ],
    outcomes: [
      "A core pilot of about $300 of coffee, with optional creator collaborations up to $750.",
      "The full $1,050 breaks even at about 94 orders; spending increases only when follower conversion, coded orders, or engagement improve.",
    ],
  },
  {
    id: "scene-plus",
    index: "III",
    title: "Scotiabank Scene+ Rollout",
    subtitle: "Multi-Branch Rewards Adoption & Pipeline Operations",
    medium: "Loyalty rollout · Training · Excel · Salesforce · Power BI",
    dates: "2022 – 2024",
    context:
      "Selected as a Scene+ ambassador within the first three months as an advisor, representing the branch on a regional committee for a national loyalty program serving more than 10 million members.",
    challenge:
      "Help advisors across approximately 20 branches introduce Scene+ rewards and explain the value during client conversations, while keeping mortgage closings and pipelines on track.",
    approach: [
      "Built an Excel calculator that translated reward points into dollars using a client’s spending assumptions, plus a points reference and a bank of responses to common objections.",
      "Co-led in-person and virtual training and personally trained more than 10 advisors using role-play.",
      "Tracked product-linked activations and loyalty enrollment in Excel to identify where coaching was needed.",
      "Built a mortgage closing tracker and a one-page weekly Excel report from Salesforce exports for branch huddles.",
    ],
    outcomes: [
      "Supported a phased rollout across approximately 20 branches.",
      "Shared the closing tracker with peers to improve first-time-right submissions and reduce last-minute escalations.",
    ],
  },
  {
    id: "ops-retail",
    index: "IV",
    title: "Compugen & Aritzia",
    subtitle: "Enterprise Operations & Retail Merchandising",
    medium: "JD Edwards ERP · Inventory · Visual merchandising",
    dates: "2016 – 2021",
    context:
      "Service Parts Receiver at Compugen (Nov 2020 – Jul 2021) and Seasonal Retail Merchandiser at Aritzia (Dec 2016 – Feb 2017).",
    challenge:
      "Keep enterprise deployments supplied during supply disruptions, and keep a retail sales floor organized and welcoming.",
    approach: [
      "Managed receiving, inventory, and procurement workflows in JD Edwards ERP; tracked low-stock SKUs and forecast demand for enterprise deployments.",
      "Consolidated or reallocated inventory to reduce surplus, obsolete stock, stockouts, and rush shipments.",
      "At Aritzia, executed visual merchandising changes and incorporated staff feedback into displays.",
    ],
    outcomes: [
      "Maintained full stock availability for high-demand deployments and kept those projects on schedule.",
      "Received Compugen’s Encore Award for Customer Focus and Best Team Player, April 2021.",
    ],
  },
  {
    id: "ago",
    index: "V",
    title: "Art Gallery of Ontario",
    subtitle: "Cultural Stewardship & Visitor Engagement",
    medium: "Youth Council · Curation · Programming",
    dates: "2015 – 2017",
    context:
      "Youth Council Executive (Oct 2015 – Oct 2017) and Artist’s Assistant to Jérôme Havre (Jan 2016).",
    challenge:
      "Bring young audiences into the gallery through installations, programs, and events.",
    approach: [
      "Worked with artist Abbas Akhavan on the Gallery Intervention Project and helped curate themed installations.",
      "Developed ideas for Free After Three youth programs and gallery nights; coordinated artists, venue staff, and volunteers.",
      "Designed flyers and brochures and served as liaison to the school art department.",
      "Collaborated in French with the artist in residence Jérôme Havre; made puppet sculptures and molds.",
    ],
    outcomes: [
      "Served as liaison to the school art department to bring students into gallery programs, and worked with peers to complete the Havre installation.",
    ],
  },
];

export const education = [
  {
    school: "Santa Clara University, Leavey School of Business",
    degree: "Master of Business Administration",
    detail: "GPA 3.9 · Expected June 2028 · Santa Clara, CA",
    note: "Coursework in business ethics, leadership, marketing, and descriptive data analytics.",
  },
  {
    school: "University of Toronto Scarborough",
    degree: "Honours BSc, Psychology Specialist",
    detail: "2020 · Toronto, Ontario",
    note: "Coursework in decision making, advanced statistics, and research methods.",
  },
];

export const capabilities = {
  practice: [
    "Customer journey mapping",
    "Loyalty & retention strategy",
    "A/B test planning",
    "Funnel & conversion analysis",
    "Competitive research",
    "Stakeholder coordination",
    "Workshop facilitation",
    "Process documentation",
  ],
  tools: ["Excel", "Power BI", "Salesforce CRM", "JD Edwards ERP", "Google Sheets & Workspace", "Foundational SQL"],
  credentials: [
    "Canadian Investment Funds Course (CIFC)",
    "French Grade 12 Language Certificate",
    "Encore Award, Compugen (2021)",
  ],
};

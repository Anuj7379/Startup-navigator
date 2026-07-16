export const topicSeeds = [
  "Company Registration",
  "Funding",
  "Angel Investors",
  "Venture Capital",
  "Bootstrapping",
  "Startup Validation",
  "Legal Compliance",
  "GST & Taxation",
  "Accounting",
  "Hiring",
  "Payroll",
  "HR",
  "Branding",
  "Marketing",
  "SEO",
  "Social Media",
  "Product Development",
  "Business Growth",
  "Scaling",
  "AI Tools",
  "No-Code Tools",
  "Pitch Deck",
  "Fundraising",
  "Government Schemes",
  "Startup Case Studies",
  "Networking",
  "International Expansion"
];

export const categoryDescriptions = {
  "Company Registration": "Choose the right business structure, register compliantly, and prepare founder documentation.",
  Funding: "Compare funding paths, instruments, milestones, and investor expectations.",
  "Angel Investors": "Understand angel readiness, outreach, terms, and relationship management.",
  "Venture Capital": "Learn VC fit, fund economics, diligence, and board-ready execution.",
  Bootstrapping: "Build sustainable startup traction through customer revenue and disciplined cash flow.",
  "Startup Validation": "Validate the problem, customer segment, willingness to pay, and go-to-market assumptions.",
  "Legal Compliance": "Manage contracts, licenses, privacy, employment, and statutory obligations.",
  "GST & Taxation": "Plan tax registrations, invoicing, filings, deductions, and advisor workflows.",
  Accounting: "Set up books, MIS, cash-flow tracking, and investor-grade reporting.",
  Hiring: "Design early team roles, scorecards, interviews, and compensation bands.",
  Payroll: "Run compliant payroll, benefits, deductions, payslips, and employee records.",
  HR: "Create policies, onboarding, performance systems, and people operations.",
  Branding: "Define positioning, narrative, identity, and market perception.",
  Marketing: "Build acquisition loops, launch plans, campaigns, and measurement.",
  SEO: "Grow organic demand with technical SEO, content strategy, and conversion intent.",
  "Social Media": "Plan channel strategy, content cadence, community building, and analytics.",
  "Product Development": "Move from discovery to MVP, roadmap, metrics, and release discipline.",
  "Business Growth": "Improve retention, monetization, partnerships, and repeatable sales motion.",
  Scaling: "Scale operations, leadership cadence, infrastructure, and governance.",
  "AI Tools": "Use AI responsibly for research, automation, support, product, and operations.",
  "No-Code Tools": "Prototype and automate with no-code stacks before committing engineering spend.",
  "Pitch Deck": "Craft a clear investor deck with market, traction, business model, and ask.",
  Fundraising: "Run a structured raise process from target list to term sheet and close.",
  "Government Schemes": "Find startup grants, incentives, incubators, and public support programs.",
  "Startup Case Studies": "Study real startup patterns, failures, pivots, and growth decisions.",
  Networking: "Build founder, mentor, customer, and investor relationships intentionally.",
  "International Expansion": "Assess new markets, entities, localization, regulation, and cross-border operations."
};

export const articleSeeds = topicSeeds.map((topic) => ({
  title: `${topic} Playbook for Founders`,
  excerpt: `A practical founder guide to ${topic.toLowerCase()} with decisions, risks, checklists, and execution steps.`,
  content: `# ${topic} Playbook

## Why it matters
${categoryDescriptions[topic]} Founders should treat this area as an operating system, not a one-time task.

## Core actions
- Define the business goal before choosing tools or vendors.
- Document assumptions, owners, deadlines, and success metrics.
- Use expert help for regulated, financial, or legal decisions.
- Review progress every month and update the operating checklist.

## Founder checklist
- Clarify the current stage and immediate risk.
- Gather the minimum required documents and data.
- Compare at least three options before committing budget.
- Keep records in a shared, access-controlled repository.
- Convert learnings into repeatable templates for the team.

## Common mistakes
- Optimizing for vanity metrics before proof of customer value.
- Delaying compliance until it blocks revenue, hiring, or investment.
- Copying another startup without adjusting for market, geography, and stage.
- Failing to track unit economics, retention, and cash impact.

## Next step
Create a one-page action plan for ${topic.toLowerCase()} with the owner, cost, timeline, dependencies, and measurable outcome.`,
  tags: [topic, "startup", "founder", "playbook"]
}));

export const resourceSeeds = [
  {
    title: "Investor Pitch Deck Template",
    description: "A concise slide structure for seed-stage fundraising conversations.",
    type: "template",
    url: "https://www.ycombinator.com/library/4T-how-to-design-a-better-pitch-deck",
    provider: "Y Combinator",
    topic: "Pitch Deck",
    tags: ["pitch deck", "fundraising", "template"],
    isFeatured: true
  },
  {
    title: "Startup India Recognition Guide",
    description: "Official guidance for Indian startup recognition and benefits.",
    type: "guide",
    url: "https://www.startupindia.gov.in/",
    provider: "Startup India",
    topic: "Government Schemes",
    tags: ["india", "government", "scheme"],
    isFeatured: true
  },
  {
    title: "Lean Validation Interview Checklist",
    description: "Questions and scoring prompts for customer discovery interviews.",
    type: "checklist",
    url: "https://www.strategyzer.com/library/the-mom-test",
    provider: "Strategyzer",
    topic: "Startup Validation",
    tags: ["validation", "interviews", "customers"],
    isFeatured: true
  },
  {
    title: "SEO Starter Guide",
    description: "Search engine fundamentals for technical and content SEO planning.",
    type: "guide",
    url: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide",
    provider: "Google Search Central",
    topic: "SEO",
    tags: ["seo", "organic", "content"],
    isFeatured: false
  },
  {
    title: "No-Code Stack Evaluation Matrix",
    description: "A framework for choosing no-code tools by cost, data ownership, and scalability.",
    type: "template",
    url: "https://www.airtable.com/templates",
    provider: "Airtable",
    topic: "No-Code Tools",
    tags: ["no-code", "automation", "matrix"],
    isFeatured: false
  }
];

const S = (n) => "architecture-service/" + n;

export const vouchers = {
  id: "vouchers", domain: 0, title: "Getting the exam for free as a student", icon: S("AWSTrainingCertification"), minutes: 6,
  summary: "How AWS Student Rewards works, what it gives you, and how to choose between Cloud Practitioner and AI Practitioner for your one free voucher.",
  quiz: [],
  blocks: [
    ["key", "Checked November 2026. Programs change often, so confirm the current terms on the official AWS Builder Center FAQ and Student Rewards page before you plan around them."],
    ["h", "AWS Student Rewards (AWS Builder Center)"],
    ["p", "Students with a college or university email can verify their status (through SheerID) on AWS Builder Center and unlock rewards as they earn Builder Center badges:"],
    ["tbl", { head: ["Milestone", "Reward"], rows: [
      ["Verify student status + complete your Builder Center profile", "12 months of AWS Skill Builder (paid tier): official prep courses, practice question sets, labs"],
      ["7 badges", "$10 in AWS credits"],
      ["14 badges", "Another $20 in AWS credits"],
      ["21 badges", "One AWS Foundational certification exam voucher (covers the full exam fee)"],
    ] }],
    ["trap", "It's <strong>one voucher for one foundational exam</strong>: Cloud Practitioner (CLF-C02) <em>or</em> AI Practitioner (AIF-C01), not both. The badges are Builder Center community badges (profile, posts, comments, challenges), not Skill Builder course badges."],
    ["h", "Which one should you use it on?"],
    ["dec", [
      ["You're new to AWS and want the broadest base (and you plan to go for Solutions Architect next)", "Cloud Practitioner (CLF-C02)"],
      ["You mainly want to show AI/GenAI literacy (Bedrock, RAG, responsible AI)", "AI Practitioner (AIF-C01)"],
      ["You want both", "Use the free voucher on one; after passing any AWS exam you get a 50% discount voucher for your next exam"],
    ]],
    ["p", "Both exams share foundations (shared responsibility, IAM, core services, pricing). Studying both tracks here is efficient: the Cloud Practitioner track makes the AWS parts of AI Practitioner easy, and vice versa."],
    ["h", "Other ways to save"],
    ["ul", [
      "<strong>50% off your next exam</strong> after passing any AWS certification (found in your AWS Certification account benefits).",
      "<strong>Promotions</strong>: AWS periodically runs offers such as discounted AI Practitioner exams with a free Cloud Practitioner voucher for passing (the 2026 offer required passing AIF-C01 by Sep 30 and using the CLF voucher by Nov 30, 2026, so it has ended). Watch the AWS Certification and Pearson VUE pages for new ones.",
      "<strong>AWS Educate</strong> and <strong>AWS Skill Builder</strong> free tiers: free courses and the official practice question sets (20 questions each), closest to real exam style.",
      "<strong>Free practice</strong>: this platform, plus the free AWS Free Tier for hands-on exploration (set an AWS Budgets alert first!).",
    ]],
    ["h", "Exam logistics"],
    ["tbl", { head: ["", "Cloud Practitioner", "AI Practitioner"], rows: [
      ["Code", "CLF-C02", "AIF-C01"],
      ["Questions / time", "65 (50 scored) / 90 min", "65 (50 scored) / 90 min"],
      ["Passing score", "700 / 1000", "700 / 1000"],
      ["Regular price", "100 USD", "100 USD"],
      ["Delivery", "Pearson VUE test center or online proctored", "Pearson VUE test center or online proctored"],
    ] }],
    ["tip", "Non-native English speakers can request the ESL +30 minutes accommodation in their AWS Certification account before scheduling. Request it once and it applies to future exams."],
  ],
  cards: [
    ["Student Rewards: badges for the free voucher", "21 AWS Builder Center badges."],
    ["How many exams does the student voucher cover?", "One foundational exam: CLF-C02 or AIF-C01."],
    ["Discount after passing any AWS exam", "50% off your next exam."],
  ],
};

const commonMethod = [
  ["h", "How to answer"],
  ["ol", [
    "<strong>Find the question type.</strong> Most foundational questions are 'which service does X?' or 'what is the benefit/responsibility?' Identify the noun the question is asking for (a service, a concept, a pricing model, a responsibility).",
    "<strong>Find the keyword.</strong> 'Lowest cost', 'least operational overhead', 'managed', 'serverless', 'audit', 'detect' vs 'prevent', 'customer responsibility'.",
    "<strong>Eliminate</strong> services from the wrong category (a database offered for a networking need) and made-up features.",
    "<strong>Pick the most specific managed answer.</strong> AWS foundational exams reward knowing the purpose-built service.",
  ]],
  ["h", "Time and scoring"],
  ["ul", [
    "65 questions in 90 minutes: about 80 seconds each. Flag and move on; review at the end.",
    "15 questions are unscored and unmarked. Don't panic over an unfamiliar one; it may not count.",
    "No penalty for guessing: never leave blanks.",
    "Compensatory scoring: you need 700 overall, not in each domain.",
  ]],
  ["h", "Study loop on this platform"],
  ["ol", [
    "Lesson → Visual Lab (if any) → lesson quiz in review mode. Read every explanation, including for options you didn't choose.",
    "After each domain: the domain mini-exam.",
    "Daily: 10 minutes of flashcards.",
    "Last week: full timed mock exams until you consistently score 80%+.",
    "Also take AWS's free official practice question set on Skill Builder.",
  ]],
];

export const clfStrategy = {
  id: "clf-strategy", domain: 0, title: "How the Cloud Practitioner exam works", icon: S("AWSTrainingCertification"), minutes: 8,
  summary: "CLF-C02 format, the four domains, and a simple method for foundational questions.",
  quiz: [],
  blocks: [
    ["h", "The exam at a glance"],
    ["tbl", { head: ["Item", "Detail"], rows: [
      ["Code", "CLF-C02 (exam guide v1.3, October 2026)"],
      ["Questions", "65: 50 scored + 15 unscored"], ["Time", "90 minutes"],
      ["Types", "Multiple choice (1 of 4) and multiple response (2+ of 5+)"],
      ["Passing score", "700 on a 100–1,000 scale"],
      ["Target candidate", "Up to 6 months of exposure to AWS, any role (technical, sales, finance, management, student)"],
    ] }],
    ["tbl", { head: ["Domain", "Weight"], rows: [
      ["1 · Cloud Concepts", "24%"], ["2 · Security and Compliance", "30%"], ["3 · Cloud Technology and Services", "34%"], ["4 · Billing, Pricing, and Support", "12%"],
    ] }],
    ["info", "Out of scope for the candidate: coding, designing architectures, troubleshooting, implementation and performance testing. You need to know <em>what</em> services do and <em>why</em> you'd use them, not how to configure them."],
    ...commonMethod,
    ["trap", "Recent guide changes the exam already reflects: <strong>AWS Support plans</strong> are now Basic, Business Support+, Enterprise Support and Unified Operations (Developer, Business and Enterprise On-Ramp are being retired), and <strong>Amazon QuickSight</strong> appears as <strong>Amazon Quick</strong>. Older study material may still show the old names."],
  ],
  cards: [
    ["CLF-C02 domain weights", "Cloud Concepts 24%, Security & Compliance 30%, Technology & Services 34%, Billing/Pricing/Support 12%."],
    ["CLF-C02 time and passing score", "90 minutes, 700/1000."],
  ],
};

export const aifStrategy = {
  id: "aif-strategy", domain: 0, title: "How the AI Practitioner exam works", icon: S("AmazonBedrock"), minutes: 8,
  summary: "AIF-C01 format, the five domains, what's new in the 2026 guide (agentic AI, MCP, AgentCore), and how to approach AI questions.",
  quiz: [],
  blocks: [
    ["h", "The exam at a glance"],
    ["tbl", { head: ["Item", "Detail"], rows: [
      ["Code", "AIF-C01 (exam guide v1.2, October 2026)"],
      ["Questions", "65: 50 scored + 15 unscored"], ["Time", "90 minutes"],
      ["Types", "Multiple choice and multiple response"],
      ["Passing score", "700 on a 100–1,000 scale"],
      ["Target candidate", "Up to 6 months of exposure to AI/ML on AWS; uses AI solutions but doesn't necessarily build them"],
    ] }],
    ["tbl", { head: ["Domain", "Weight"], rows: [
      ["1 · Fundamentals of AI and ML", "20%"], ["2 · Fundamentals of GenAI", "24%"], ["3 · Applications of Foundation Models", "28%"],
      ["4 · Guidelines for Responsible AI", "14%"], ["5 · Security, Compliance, and Governance for AI Solutions", "14%"],
    ] }],
    ["info", "Out of scope: coding models, feature engineering, hyperparameter tuning, building ML pipelines, statistical analysis, implementing security protocols. Recommended background: EC2, S3, Lambda, Amazon Bedrock, SageMaker AI, the shared responsibility model, IAM and pricing models. The Cloud Practitioner track here covers that background."],
    ["h", "What's new in the 2026 guide"],
    ["ul", [
      "<strong>Agentic AI</strong>: agents, tools, memory, multi-agent patterns, workflow orchestration and the <strong>Model Context Protocol (MCP)</strong>.",
      "New services: <strong>Amazon Bedrock AgentCore</strong> (including AgentCore Identity and Policy), <strong>Strands Agents</strong>, <strong>Kiro</strong>, <strong>Amazon Quick</strong>, <strong>Amazon Nova</strong>, <strong>AWS Transform</strong>.",
      "Context engineering, prompt caching, model distillation, LLM-as-a-judge, Bedrock Prompt Management and Model Evaluation.",
      "Security topics: prompt injection, data leakage, output validation, hallucination grounding, the Generative AI Security Scoping Matrix.",
    ]],
    ...commonMethod,
    ["tip", "Many AIF questions are a choice among <em>prompt engineering → RAG → fine-tuning → pre-training</em>. The cheapest technique that meets the need wins: change the prompt first, add your data with RAG second, change the model's weights last."],
  ],
  cards: [
    ["AIF-C01 domain weights", "AI/ML 20%, GenAI 24%, FM applications 28%, Responsible AI 14%, Security & governance 14%."],
    ["Customization cost ladder (cheapest first)", "Prompt engineering → RAG → fine-tuning → continued pre-training → pre-training from scratch."],
  ],
};

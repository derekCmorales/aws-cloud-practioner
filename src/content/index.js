import { vouchers, clfStrategy, aifStrategy } from "./shared/start.js";
import { CLF_SCENES, AIF_SCENES } from "./shared/scenes.js";
import clfLessons from "./clf/lessons.js";
import clfQ12 from "./clf/questions-1-2.js";
import clfQ34 from "./clf/questions-3-4.js";
import { CLF_CHEATS, CLF_KEYWORDS } from "./clf/cheats.js";
import aifLessons from "./aif/lessons.js";
import aifQ12 from "./aif/questions-1-2.js";
import aifQ35 from "./aif/questions-3-5.js";
import { AIF_CHEATS, AIF_KEYWORDS } from "./aif/cheats.js";

const S = (n) => "architecture-service/" + n;
const start = (blurb) => ({ id: 0, name: "Start Here", short: "Start", weight: 0, color: "var(--text)", blurb });

// Domains and weights from the official exam guides (CLF-C02 v1.3, AIF-C01 v1.2, October 2026).
export const TRACKS = {
  clf: {
    id: "clf", code: "CLF-C02", short: "CLF", name: "AWS Certified Cloud Practitioner",
    headline: "Understand <span>the AWS Cloud</span> from the ground up, then pass the exam.",
    EXAM: { minutes: 90, pass: 70, passScaled: 700, dist: { 1: 16, 2: 19, 3: 22, 4: 8 } },
    DOMAINS: [
      start("How the exam works, and how to get it free as a student."),
      { id: 1, name: "Cloud Concepts", short: "Concepts", weight: 24, color: "var(--text)", blurb: "Benefits of the cloud, Well-Architected, migration and cloud economics." },
      { id: 2, name: "Security and Compliance", short: "Security", weight: 30, color: "var(--text)", blurb: "Shared responsibility, IAM, compliance, logging and security services." },
      { id: 3, name: "Cloud Technology and Services", short: "Technology", weight: 34, color: "var(--text)", blurb: "Global infrastructure, compute, databases, networking, storage, AI and more." },
      { id: 4, name: "Billing, Pricing, and Support", short: "Billing", weight: 12, color: "var(--text)", blurb: "Pricing models, cost tools and AWS Support plans." },
    ],
    LESSONS: [clfStrategy, vouchers, ...clfLessons],
    QUESTIONS: [...clfQ12, ...clfQ34],
    SCENES: CLF_SCENES, CHEATS: CLF_CHEATS, KEYWORDS: CLF_KEYWORDS,
    orbit: { outer: [S("AmazonEC2"), S("AmazonSimpleStorageService"), S("AWSLambda"), S("AmazonDynamoDB"), S("AmazonCloudFront"), S("AmazonVirtualPrivateCloud"), S("AWSIdentityandAccessManagement"), S("AmazonRDS")], inner: [S("AWSBudgets"), S("AWSShield"), S("AmazonRoute53"), S("AWSSupport")] },
    plan: [
      "<b>Week 1:</b> Start Here + Domain 1 (Cloud Concepts) + Domain 2 (Security). Lesson quiz after each lesson.",
      "<b>Week 2:</b> Domain 3 (Technology & Services), the biggest domain. Step through every Visual Lab.",
      "<b>Week 3:</b> Domain 4 (Billing & Support), domain mini-exams, daily flashcards.",
      "<b>Week 4:</b> Timed mock exams until you consistently score 80%+. Review every wrong answer.",
    ],
  },
  aif: {
    id: "aif", code: "AIF-C01", short: "AIF", name: "AWS Certified AI Practitioner",
    headline: "Understand <span>AI, GenAI and agents</span> on AWS, then pass the exam.",
    EXAM: { minutes: 90, pass: 70, passScaled: 700, dist: { 1: 13, 2: 16, 3: 18, 4: 9, 5: 9 } },
    DOMAINS: [
      start("How the exam works, what's new in 2026, and how to get it free as a student."),
      { id: 1, name: "Fundamentals of AI and ML", short: "AI & ML", weight: 20, color: "var(--text)", blurb: "Core terms, learning and inference types, use cases, ML lifecycle and metrics." },
      { id: 2, name: "Fundamentals of GenAI", short: "GenAI", weight: 24, color: "var(--text)", blurb: "Tokens, embeddings, transformers, agentic AI, MCP, AWS GenAI services and costs." },
      { id: 3, name: "Applications of Foundation Models", short: "FM apps", weight: 28, color: "var(--text)", blurb: "Model selection, parameters, RAG, prompting, fine-tuning and evaluation." },
      { id: 4, name: "Guidelines for Responsible AI", short: "Responsible", weight: 14, color: "var(--text)", blurb: "Fairness, bias, guardrails, transparency and explainability." },
      { id: 5, name: "Security, Compliance, and Governance for AI", short: "Security", weight: 14, color: "var(--text)", blurb: "Securing AI systems, data governance and the GenAI Security Scoping Matrix." },
    ],
    LESSONS: [aifStrategy, vouchers, ...aifLessons],
    QUESTIONS: [...aifQ12, ...aifQ35],
    SCENES: AIF_SCENES, CHEATS: AIF_CHEATS, KEYWORDS: AIF_KEYWORDS,
    orbit: { outer: [S("AmazonBedrock"), S("AmazonSageMakerAI"), S("AmazonComprehend"), S("AmazonRekognition"), S("AmazonTextract"), S("AmazonLex"), S("AmazonPolly"), S("AmazonTranscribe")], inner: [S("AmazonBedrockAgentCore"), S("AmazonNova"), S("AmazonQ"), S("AmazonQuickSuite")] },
    plan: [
      "<b>Optional first:</b> skim the Cloud Practitioner track's security, IAM and pricing lessons (AIF assumes that background).",
      "<b>Week 1:</b> Domain 1 (AI & ML fundamentals) + Domain 2 (GenAI, agents, MCP).",
      "<b>Week 2:</b> Domain 3 (FM applications: RAG, prompting, fine-tuning, evaluation), the biggest domain.",
      "<b>Week 3:</b> Domains 4 and 5 (Responsible AI, security, governance) + domain mini-exams.",
      "<b>Final days:</b> timed mock exams to 80%+, flashcards daily.",
    ],
  },
};

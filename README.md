# AWS Foundations Academy

A free, original study platform for two AWS foundational certifications, switchable from the sidebar:

| Track | Exam | Lessons | Visual Labs | Questions | Flashcards |
|---|---|---|---|---|---|
| **AWS Certified Cloud Practitioner** | CLF-C02 (exam guide v1.3, Oct 2026) | 19 | 8 | 106 | 104 |
| **AWS Certified AI Practitioner** | AIF-C01 (exam guide v1.2, Oct 2026) | 14 | 6 | 105 | 86 |

- Lessons mapped to every task statement in the official exam guides, including 2026 updates: new AWS Support plans (Business Support+, Enterprise, Unified Operations), Amazon Quick, agentic AI, MCP, Amazon Bedrock AgentCore, Strands Agents, Kiro, context engineering, prompt caching, distillation, LLM-as-a-judge and the Generative AI Security Scoping Matrix.
- Animated, step-by-step diagrams with AWS architecture icons (shared responsibility, global infrastructure, RAG, agents + MCP, ML lifecycle, Bedrock Guardrails, secure GenAI, and more).
- Practice: lesson quizzes, 20-question timed domain mini-exams, full 65-question / 90-minute mocks weighted by domain (unseen questions first), review mode with an explanation for every option, topic drills, missed/flagged/unseen sets.
- Spaced-repetition flashcards, cheat sheets, exam keyword decoder, readiness score.
- A guide to getting the exam free as a student (AWS Student Rewards on AWS Builder Center).
- Minimal light/dark UI. Progress is stored in the browser.

> Not affiliated with or endorsed by Amazon Web Services. All questions and lessons are original. Use the official exam guides and AWS Skill Builder's free official practice question sets alongside this.

## Run locally

Requires Node.js 22.18+.

```bash
npm install
npm run check   # validates content for both tracks
npm run dev
npm run build
```

## Deploy to Cloudflare Workers

Static-assets Worker configured in `cloudflare.config.ts` (Cloudflare `cf` CLI + Vite).

- **GitHub Actions** (`.github/workflows/deploy.yml`): add repository secrets `CLOUDFLARE_API_TOKEN` (permission: Workers Scripts Edit) and `CLOUDFLARE_ACCOUNT_ID`, then push to `main` or run the workflow. URL: `https://aws-foundations-academy.<your-subdomain>.workers.dev`.
- **Locally**: `npx cf auth login && npm run build && npx cf deploy --prebuilt --mode production`.

## Content layout

```
src/content/index.js            tracks, domains, weights, exam settings
src/content/shared/start.js     exam strategy lessons + free voucher guide
src/content/shared/scenes.js    animated diagrams (+ reused ones in saa-scenes.js)
src/content/clf/*               Cloud Practitioner lessons, questions, cheat sheets
src/content/aif/*               AI Practitioner lessons, questions, cheat sheets
```

AWS service icons come from the official AWS Architecture Icons (via the MIT-licensed `aws-icons` npm package), used for architecture diagrams as AWS permits. AWS and AWS service names are trademarks of Amazon.com, Inc. or its affiliates.

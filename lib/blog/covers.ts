/**
 * Unique editorial cover paths (1200x675) mapped 1-to-1 per article slug so no
 * two articles share the same card or hero artwork.
 */
export const GENERIC_CATEGORY_COVER_PATHS = new Set<string>([
  "/images/blog/ai-tools.png",
  "/images/blog/software.png",
  "/images/blog/technology.png",
  "/images/blog/comparisons.png",
  "/images/blog/tutorials.png",
]);

export const ARTICLE_COVER_MAP: Record<string, string> = {
  // 2027 Global Trending Draft Pack (20)
  "small-language-models-in-production-2027-guide":
    "/images/blog/posts/small-language-models-in-production-2027-guide.png",
  "ai-evals-observability-tools-langsmith-arize-braintrust-2027":
    "/images/blog/posts/ai-evals-observability-tools-langsmith-arize-braintrust-2027.png",
  "local-ai-stack-ollama-vllm-edge-privacy-2027":
    "/images/blog/posts/local-ai-stack-ollama-vllm-edge-privacy-2027.png",
  "ai-meeting-sales-support-tools-avoiding-bloat-2027":
    "/images/blog/posts/ai-meeting-sales-support-tools-avoiding-bloat-2027.png",
  "verification-tax-reviewing-ai-generated-code-2027":
    "/images/blog/posts/verification-tax-reviewing-ai-generated-code-2027.png",
  "multi-agent-orchestration-langgraph-temporal-durable-workflows-2027":
    "/images/blog/posts/multi-agent-orchestration-langgraph-temporal-durable-workflows-2027.png",
  "zero-downtime-database-migrations-high-traffic-apps-2027":
    "/images/blog/posts/zero-downtime-database-migrations-high-traffic-apps-2027.png",
  "frontend-architecture-react-server-components-edge-2027":
    "/images/blog/posts/frontend-architecture-react-server-components-edge-2027.png",
  "agentic-commerce-and-autonomous-saas-apis-2027":
    "/images/blog/posts/agentic-commerce-and-autonomous-saas-apis-2027.png",
  "rag-is-not-dead-hybrid-retrieval-graph-memory-2027":
    "/images/blog/posts/rag-is-not-dead-hybrid-retrieval-graph-memory-2027.png",
  "ai-security-threats-prompt-injection-excessive-agency-2027":
    "/images/blog/posts/ai-security-threats-prompt-injection-excessive-agency-2027.png",
  "finops-for-ai-engineering-cutting-llm-spend-2027":
    "/images/blog/posts/finops-for-ai-engineering-cutting-llm-spend-2027.png",
  "langgraph-vs-crewai-vs-openai-agents-sdk-2027":
    "/images/blog/posts/langgraph-vs-crewai-vs-openai-agents-sdk-2027.png",
  "pinecone-vs-pgvector-vs-qdrant-vector-databases-2027":
    "/images/blog/posts/pinecone-vs-pgvector-vs-qdrant-vector-databases-2027.png",
  "claude-code-vs-cursor-vs-codex-cli-terminal-agents-2027":
    "/images/blog/posts/claude-code-vs-cursor-vs-codex-cli-terminal-agents-2027.png",
  "open-weights-vs-proprietary-llms-enterprise-2027":
    "/images/blog/posts/open-weights-vs-proprietary-llms-enterprise-2027.png",
  "how-to-build-secure-mcp-server-postgres-tutorial-2027":
    "/images/blog/posts/how-to-build-secure-mcp-server-postgres-tutorial-2027.png",
  "how-to-pass-ai-era-system-design-interviews-2027":
    "/images/blog/posts/how-to-pass-ai-era-system-design-interviews-2027.png",
  "llmops-slm-optimization-engineer-career-guide-2027":
    "/images/blog/posts/llmops-slm-optimization-engineer-career-guide-2027.png",
  "ai-trust-and-eval-engineer-career-roadmap-2027":
    "/images/blog/posts/ai-trust-and-eval-engineer-career-roadmap-2027.png",

  // 2026 Trending AI Infrastructure, Hiring & Engineering Guides
  "model-context-protocol-mcp-explained-ai-engineers-2026":
    "/images/blog/posts/model-context-protocol-mcp-explained-ai-engineers-2026.png",
  "vibe-coding-vs-software-engineering-hiring-shift-2026":
    "/images/blog/posts/vibe-coding-vs-software-engineering-hiring-shift-2026.png",
  "context-engineering-replacing-prompt-engineering-2026":
    "/images/blog/posts/context-engineering-replacing-prompt-engineering-2026.png",
  "agentic-ai-engineer-roadmap-skills-resume-2026":
    "/images/blog/posts/agentic-ai-engineer-roadmap-skills-resume-2026.png",

  // Phase 5 CMS Articles
  "best-ai-tools-for-small-businesses":
    "/images/blog/posts/best-ai-tools-for-small-businesses.png",
  "chatgpt-vs-claude-vs-gemini-comparison":
    "/images/blog/posts/chatgpt-vs-claude-vs-gemini-comparison.png",
  "best-ai-coding-assistants-for-developers":
    "/images/blog/posts/best-ai-coding-assistants-for-developers.png",
  "zapier-vs-make-vs-n8n-comparison":
    "/images/blog/posts/zapier-vs-make-vs-n8n-comparison.png",
  "what-is-an-ai-agent-beginners-guide":
    "/images/blog/posts/what-is-an-ai-agent-beginners-guide.png",

  // Engineering & Technical Interview Guides
  "top-15-fullstack-interview-questions-2026":
    "/images/blog/posts/top-15-fullstack-interview-questions-2026.png",
  "system-design-interview-questions-faang":
    "/images/blog/posts/system-design-interview-questions-faang.png",
  "top-behavioral-interview-questions-star":
    "/images/blog/posts/top-behavioral-interview-questions-star.png",
  "advanced-react-javascript-interview-questions":
    "/images/blog/posts/advanced-react-javascript-interview-questions.png",
  "backend-high-concurrency-interview-questions":
    "/images/blog/posts/backend-high-concurrency-interview-questions.png",
  "top-dsa-interview-patterns-google-meta":
    "/images/blog/posts/top-dsa-interview-patterns-google-meta.png",
  "machine-learning-llm-interview-questions":
    "/images/blog/posts/machine-learning-llm-interview-questions.png",
  "advanced-sql-analytics-interview-questions":
    "/images/blog/posts/advanced-sql-analytics-interview-questions.png",

  // ATS, Resume Optimization & GEO Guides
  "what-is-an-ats-resume":
    "/images/blog/posts/what-is-an-ats-resume.png",
  "how-to-check-ats-score":
    "/images/blog/posts/how-to-check-ats-score.png",
  "how-to-make-ats-friendly-resume":
    "/images/blog/posts/how-to-make-ats-friendly-resume.png",
  "how-to-improve-ats-score":
    "/images/blog/posts/how-to-improve-ats-score.png",
  "ats-resume-keywords":
    "/images/blog/posts/ats-resume-keywords.png",
  "ats-resume-format":
    "/images/blog/posts/ats-resume-format.png",
  "why-ats-rejects-resumes":
    "/images/blog/posts/why-ats-rejects-resumes.png",
  "why-90-percent-resumes-rejected":
    "/images/blog/posts/why-90-percent-resumes-rejected.png",
  "tech-salary-negotiation-guide-2026":
    "/images/blog/posts/tech-salary-negotiation-guide-2026.png",
  "ats-proof-fresher-resume-guide":
    "/images/blog/posts/ats-proof-fresher-resume-guide.png",
  "case-study-fresher-to-sde-ats-transformation":
    "/images/blog/posts/case-study-fresher-to-sde-ats-transformation.png",
  "step-by-step-guide-100-point-ats-analyzer":
    "/images/blog/posts/step-by-step-guide-100-point-ats-analyzer.png",
  "how-to-optimize-resume-for-ats-india":
    "/images/blog/posts/how-to-optimize-resume-for-ats-india.png",
  "generative-engine-optimization-geo-guide":
    "/images/blog/posts/generative-engine-optimization-geo-guide.png",
  "resume-quantification-guide-india":
    "/images/blog/posts/resume-quantification-guide-india.png",
  "linkedin-profile-optimization-india-2026":
    "/images/blog/posts/linkedin-profile-optimization-india-2026.png",
  "fresher-job-search-india-2026":
    "/images/blog/posts/fresher-job-search-india-2026.png",
  "ai-resume-writing-tips-2026":
    "/images/blog/posts/ai-resume-writing-tips-2026.png",
  "cover-letter-india-2026":
    "/images/blog/posts/cover-letter-india-2026.png",
  "remote-job-india-2026":
    "/images/blog/posts/remote-job-india-2026.png",
  "interview-anxiety-tips-india":
    "/images/blog/posts/interview-anxiety-tips-india.png",
  "how-to-become-ai-engineer-india-2026":
    "/images/blog/posts/how-to-become-ai-engineer-india-2026.png",
  "top-ai-tools-and-certifications-to-boost-resume-2026":
    "/images/blog/posts/top-ai-tools-and-certifications-to-boost-resume-2026.png",
  "high-paying-ai-and-remote-tech-jobs-india-2026":
    "/images/blog/posts/high-paying-ai-and-remote-tech-jobs-india-2026.png",
  "fresher-off-campus-tech-jobs-guide-india-2026":
    "/images/blog/posts/fresher-off-campus-tech-jobs-guide-india-2026.png",
};

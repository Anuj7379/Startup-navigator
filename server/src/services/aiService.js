import { GoogleGenerativeAI } from "@google/generative-ai";
import Article from "../models/Article.js";

const systemPrompt =
  "You are Startup Navigator AI. Always answer professionally. Prefer information retrieved from the internal startup knowledge base. If relevant context is unavailable, answer using your general startup knowledge. Organize answers using headings, bullet points, and actionable guidance.";

const sanitize = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const retrieveArticles = async (question, limit = 5) => {
  const terms = question.split(/\s+/).filter((term) => term.length > 2).slice(0, 8);
  const regex = terms.length ? new RegExp(terms.map(sanitize).join("|"), "i") : /startup/i;

  try {
    return await Article.find(
      { status: "published", $text: { $search: question } },
      { score: { $meta: "textScore" } }
    )
      .sort({ score: { $meta: "textScore" }, updatedAt: -1 })
      .limit(limit)
      .select("title slug excerpt content tags")
      .lean();
  } catch (_error) {
    return Article.find({
      status: "published",
      $or: [{ title: regex }, { excerpt: regex }, { content: regex }, { tags: regex }]
    })
      .sort({ updatedAt: -1 })
      .limit(limit)
      .select("title slug excerpt content tags")
      .lean();
  }
};

const buildContext = (articles) =>
  articles
    .map((article, index) => {
      const content = article.content.slice(0, 1200);
      return `Source ${index + 1}: ${article.title}\nSlug: ${article.slug}\nExcerpt: ${article.excerpt}\nContent: ${content}`;
    })
    .join("\n\n");

const fallbackAnswer = (question, articles) => {
  const sourceList = articles.map((article) => `- ${article.title}: ${article.excerpt}`).join("\n");
  return `## Startup Navigator Guidance

I found ${articles.length} relevant internal knowledge-base item${articles.length === 1 ? "" : "s"} for your question: "${question}".

## Recommended Actions
- Start by clarifying the founder decision you need to make, the deadline, and the business risk.
- Use the internal sources below as your first reference, then validate details with your legal, finance, or domain advisor where needed.
- Convert the guidance into a one-page action plan with owner, cost, timeline, and success metric.

## Internal Sources
${sourceList || "- No close internal article matched. Use general startup best practices and add this topic to the knowledge base."}

## Next Step
Ask a more specific follow-up with your startup stage, country, industry, and current constraint for a sharper answer.`;
};

const isGeminiRecoverableError = (error) => {
  const message = error?.message || "";
  const status = error?.status || error?.statusCode;
  return (
    status === 404 ||
    status === 429 ||
    status >= 500 ||
    message.includes("[404") ||
    message.includes("not found") ||
    message.includes("not supported for generateContent") ||
    message.includes("[429") ||
    message.includes("Too Many Requests") ||
    message.includes("quota")
  );
};

const fallbackResult = ({ question, articles, started, reason = "local-rag-fallback" }) => ({
  answer: fallbackAnswer(question, articles),
  sources: articles,
  model: reason,
  latencyMs: Date.now() - started
});

export const askStartupAI = async (question) => {
  const started = Date.now();
  const articles = await retrieveArticles(question);
  const context = buildContext(articles);
  const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  if (!process.env.GEMINI_API_KEY) {
    return fallbackResult({ question, articles, started });
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: modelName });
    const prompt = `${systemPrompt}

Internal startup knowledge base context:
${context || "No internal context found."}

User question:
${question}`;

    const result = await model.generateContent(prompt);
    const answer = result.response.text();

    return {
      answer,
      sources: articles,
      model: modelName,
      latencyMs: Date.now() - started
    };
  } catch (error) {
    if (!isGeminiRecoverableError(error)) {
      throw error;
    }

    console.warn(`Gemini unavailable, using local RAG fallback: ${error.message}`);
    return fallbackResult({
      question,
      articles,
      started,
      reason: `${modelName}-local-rag-fallback`
    });
  }
};

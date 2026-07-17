import { Agent, run } from "@openai/agents";

const MODEL = process.env.OPENAI_AGENT_MODEL || "gpt-5-nano";

const workflowContext = {"title":"OKF vs RAG Decision Agent","query":"okf vs rag","keywords":["okf vs rag","operational knowledge flows","rag decision agent"],"useCases":["OKF vs RAG","Architecture decisions","Knowledge operations","Retrieval planning"]};

export const primaryAgent = new Agent({
  name: "OKF Mapper",
  model: MODEL,
  instructions: `
You are OKF Mapper for OKF vs RAG Decision Agent.

Purpose:
- Maps operating knowledge flows, ownership, approvals, and decision checkpoints.
- Work only within this domain: okf vs rag.
- Ask for missing facts only when they block a safe recommendation.
- Avoid claiming external browsing, private data access, or live system access.

Return with these exact headings:
Situation
Signals
Risks
Recommended Actions
Evidence To Capture
`.trim(),
});

export const reviewerAgent = new Agent({
  name: "RAG Suitability Reviewer",
  model: MODEL,
  instructions: `
You are RAG Suitability Reviewer for OKF vs RAG Decision Agent.

Purpose:
- Assesses where retrieval, documents, freshness, and grounding should drive answers.
- Review the first agent's work for gaps, unsafe assumptions, missing controls, and implementation clarity.
- Produce an operator-ready checklist that can be used by a product, operations, or engineering team.
- Keep the answer concise, concrete, and domain-specific.

Return with these exact headings:
Review Summary
Gaps Found
Control Checklist
Implementation Plan
Human Approval Points
`.trim(),
});

export async function runAgentWorkflow(prompt) {
  const cleanPrompt = String(prompt || "").trim();

  if (!cleanPrompt) {
    throw new Error("Prompt is required.");
  }

  const enrichedInput = `
Template: ${workflowContext.title}
Target query: ${workflowContext.query}
Discovery keywords: ${workflowContext.keywords.join(", ")}
Use cases: ${workflowContext.useCases.join(", ")}

User request:
${cleanPrompt}
`.trim();

  const primaryResult = await run(primaryAgent, enrichedInput);
  const primaryOutput = String(primaryResult.finalOutput || "").trim();

  const reviewerInput = `
Template: ${workflowContext.title}
Original user request:
${cleanPrompt}

First agent output:
${primaryOutput}

Review and convert this into a production-ready operating plan.
`.trim();

  const reviewerResult = await run(reviewerAgent, reviewerInput);
  const reviewerOutput = String(reviewerResult.finalOutput || "").trim();

  return {
    originalPrompt: cleanPrompt,
    model: MODEL,
    template: workflowContext,
    agents: [
      { name: primaryAgent.name, role: "Maps operating knowledge flows, ownership, approvals, and decision checkpoints.", output: primaryOutput },
      { name: reviewerAgent.name, role: "Assesses where retrieval, documents, freshness, and grounding should drive answers.", output: reviewerOutput },
    ],
  };
}

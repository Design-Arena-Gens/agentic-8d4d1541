import { NextRequest } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "demo-key",
});

export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const { productInfo } = await req.json();

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const steps = [
          {
            key: "marketAnalysis",
            prompt: `Analyze the market for this product:
Product: ${productInfo.productName}
Description: ${productInfo.description}
Target Customer: ${productInfo.targetCustomer}
Problem Solved: ${productInfo.problemSolved}

Provide a comprehensive market analysis including:
- Market size and growth potential
- Market trends and dynamics
- Key market drivers
- Market maturity and opportunities
Be specific and data-driven.`,
          },
          {
            key: "targetSegments",
            prompt: `Based on this product, identify and describe the target customer segments:
Product: ${productInfo.productName}
Description: ${productInfo.description}
Target Customer: ${productInfo.targetCustomer}

Provide:
- 3-5 specific customer segments
- Demographics, psychographics, and behaviors for each
- Pain points and needs
- Size and value of each segment`,
          },
          {
            key: "competitorAnalysis",
            prompt: `Analyze potential competitors for:
Product: ${productInfo.productName}
Description: ${productInfo.description}

Identify:
- Direct competitors (5-7 companies)
- Indirect competitors
- Their strengths and weaknesses
- Market positioning
- Competitive advantages and gaps`,
          },
          {
            key: "positioning",
            prompt: `Develop positioning strategy for:
Product: ${productInfo.productName}
Description: ${productInfo.description}
Target: ${productInfo.targetCustomer}

Create:
- Unique value proposition
- Positioning statement
- Key differentiators
- Brand personality
- Competitive positioning`,
          },
          {
            key: "messaging",
            prompt: `Create marketing messaging for:
Product: ${productInfo.productName}
Target: ${productInfo.targetCustomer}

Develop:
- Core messaging pillars (3-5)
- Value propositions for each segment
- Tagline options
- Elevator pitch
- Key benefits vs features`,
          },
          {
            key: "pricingStrategy",
            prompt: `Recommend pricing strategy for:
Product: ${productInfo.productName}
Stage: ${productInfo.stage}
${productInfo.budget ? `Budget: ${productInfo.budget}` : ""}

Provide:
- Pricing model recommendations
- Price points and tiers
- Competitive pricing analysis
- Value-based pricing rationale
- Discounting strategy`,
          },
          {
            key: "channels",
            prompt: `Recommend marketing channels for:
Product: ${productInfo.productName}
Target: ${productInfo.targetCustomer}
${productInfo.budget ? `Budget: ${productInfo.budget}` : ""}

Suggest:
- Top 5-7 marketing channels
- Channel strategy for each
- Budget allocation
- Expected ROI
- Channel priority and timing`,
          },
          {
            key: "launchPlan",
            prompt: `Create a launch plan for:
Product: ${productInfo.productName}
Stage: ${productInfo.stage}
${productInfo.timeline ? `Timeline: ${productInfo.timeline}` : ""}

Include:
- Pre-launch activities (weeks before)
- Launch day activities
- Post-launch activities (first 90 days)
- Key milestones and deadlines
- Resource requirements`,
          },
          {
            key: "metrics",
            prompt: `Define success metrics for:
Product: ${productInfo.productName}
Stage: ${productInfo.stage}

Specify:
- Key performance indicators (KPIs)
- North star metric
- Leading and lagging indicators
- Target benchmarks
- Tracking methodology`,
          },
          {
            key: "risks",
            prompt: `Identify risks and mitigation strategies for:
Product: ${productInfo.productName}
Market: ${productInfo.targetCustomer}

List:
- Top 5-7 risks
- Likelihood and impact
- Mitigation strategies
- Contingency plans
- Early warning indicators`,
          },
        ];

        for (let i = 0; i < steps.length; i++) {
          const step = steps[i];

          // Send progress update
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ step: i })}\n\n`)
          );

          try {
            // Generate content using OpenAI
            const completion = await openai.chat.completions.create({
              model: "gpt-4o-mini",
              messages: [
                {
                  role: "system",
                  content:
                    "You are an expert GTM (Go-To-Market) strategist with deep experience in product launches, marketing strategy, and business development. Provide detailed, actionable, and strategic recommendations.",
                },
                {
                  role: "user",
                  content: step.prompt,
                },
              ],
              temperature: 0.7,
              max_tokens: 1500,
            });

            const content = completion.choices[0]?.message?.content || "";

            // Send the generated content
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  step: i,
                  data: { [step.key]: content },
                })}\n\n`
              )
            );
          } catch (error) {
            console.error(`Error generating ${step.key}:`, error);
            // Continue with next step even if one fails
          }
        }

        // Send completion signal
        controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: "Failed to generate strategy" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

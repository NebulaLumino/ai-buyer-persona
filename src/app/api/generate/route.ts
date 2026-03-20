import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { product, targetMarket } = await req.json();
    if (!product?.trim() || !targetMarket?.trim()) {
      return NextResponse.json({ error: "Product and target market are required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert product marketer and user researcher. Create detailed, realistic buyer personas that product teams can actually use. Be specific, data-driven, and include real-world details.`,
        },
        {
          role: "user",
          content: `Create 3 detailed buyer personas for:

**Product:** ${product}
**Target Market:** ${targetMarket}

For EACH persona provide ALL of the following:

## Persona [N]: [Persona Name]

### Demographics
- Age range:
- Location:
- Job title:
- Annual income range:
- Education:
- Family status:
- Industries they work in:

### Professional Profile
- Day in the life:
- Primary job responsibilities:
- How they measure success:
- Tools/tech they use daily:
- Stakeholders they report to:

### Goals & Motivations
- Primary professional goal this product addresses:
- Secondary goals:
- What they want to achieve professionally:
- How this product fits into their goals:

### Frustrations & Pain Points
- Top 3 frustrations with current solutions:
- Specific incidents that trigger buying behavior:
- What they hate about alternatives:
- Biggest risks they see in buying:

### Information Sources
- Where they get industry news:
- Key influencers in their decisions:
- How they research solutions:
- Preferred content formats:

### Buying Behavior
- Who else is involved in the decision:
- Average sales cycle they'd expect:
- Budget range they control/influence:
- What would make them buy immediately:
- What would make them walk away:

### Quote That Defines This Persona
[A realistic quote this persona would say in their own words]

Make each persona distinct and memorable. Give them real names and faces (describe their look briefly).`,
        },
      ],
      max_tokens: 1500,
      temperature: 0.75,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to generate personas." }, { status: 500 });
  }
}

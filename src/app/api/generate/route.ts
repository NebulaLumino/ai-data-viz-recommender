import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { datasetType, variables, sampleSize, story } = body;

  if (!datasetType) {
    return NextResponse.json({ error: "Dataset type is required" }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  const prompt = `You are an expert data visualization scientist. Based on the following information, recommend the best data visualizations for a scientific study.

**Dataset Type:** ${datasetType}
**Variables:** ${variables || "Not specified"}
**Sample Size:** ${sampleSize || "Not specified"}
**Story to Tell:** ${story || "Not specified"}

Please provide:

## RECOMMENDED CHART TYPES
For each recommended chart type:
- Chart name
- Why it's ideal for this data
- What relationships it reveals
- Best for which audience

## AXIS & ENCODING RECOMMENDATIONS
For each variable:
- Which axis (X or Y)
- Variable to encode (color, size, shape)
- Scale type: linear, log, categorical
- Aggregation method if needed

## COLOR SCHEME RECOMMENDATIONS
- Recommended color palette (colorblind-safe, print-friendly)
- Diverging vs sequential palette guidance
- Specific hex color codes for 5–7 colors

## TOOL RECOMMENDATIONS
Recommend the best tools/packages for this visualization:
- Python: matplotlib, seaborn, plotly, altair
- R: ggplot2, lattice
- Web: D3.js, Observable Plot, Chart.js
- Desktop: Prism, GraphPad, Igor Pro

## EXPORT & ACCESSIBILITY
- Recommended file formats (PNG, SVG, PDF)
- Minimum resolution guidelines
- Accessibility: alt text templates, colorblind checks

## OPTIONAL: ADVANCED VISUALIZATIONS
Any multi-panel, interactive, or publication-quality visualization suggestions.

Be specific and actionable. Consider scientific publication standards (Nature, Science, PNAS formatting).`;

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${err}` }, { status: 502 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "No response generated.";
    return NextResponse.json({ result: content });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

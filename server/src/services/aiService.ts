import { IAiSuggestions } from '../models/Complaint';

// Rule-based keyword engine — always available as fallback
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Plumbing: ['water', 'leak', 'pipe', 'tap', 'drain', 'clog', 'flood', 'toilet', 'washroom', 'sink', 'blockage'],
  Electricity: ['light', 'fan', 'socket', 'wire', 'power', 'electric', 'switch', 'bulb', 'voltage', 'tripped', 'sparking'],
  Furniture: ['chair', 'table', 'bed', 'cupboard', 'almirah', 'broken', 'door', 'window', 'lock', 'hinge', 'drawer'],
  Cleanliness: ['dirt', 'clean', 'garbage', 'waste', 'smell', 'odour', 'cockroach', 'pest', 'sweep', 'mop', 'dustbin'],
};

const DEPARTMENT_MAP: Record<string, string> = {
  Plumbing: 'Maintenance – Plumbing',
  Electricity: 'Maintenance – Electrical',
  Furniture: 'Maintenance – Civil/Furniture',
  Cleanliness: 'Housekeeping',
  Other: 'General Maintenance',
};

const PRIORITY_KEYWORDS: Record<string, string[]> = {
  High: ['urgent', 'immediately', 'dangerous', 'flood', 'sparking', 'fire', 'no water', 'no power', 'broken lock', 'safety'],
  Medium: ['several days', 'not working', 'leaking', 'smell', 'intermittent', 'sometimes'],
  Low: ['minor', 'small', 'cosmetic', 'paint', 'stain', 'crack'],
};

function scoreText(text: string, keywords: string[]): number {
  const lower = text.toLowerCase();
  return keywords.reduce((score, kw) => score + (lower.includes(kw) ? 1 : 0), 0);
}

function ruleBased(description: string, currentCategory?: string): Omit<IAiSuggestions, 'analyzedAt' | 'source'> {
  const scores = Object.entries(CATEGORY_KEYWORDS).map(([cat, kws]) => ({
    cat,
    score: scoreText(description, kws),
  }));
  scores.sort((a, b) => b.score - a.score);
  const topCat = scores[0].score > 0 ? scores[0].cat : (currentCategory ?? 'Other');

  const priorityScores = Object.entries(PRIORITY_KEYWORDS).map(([p, kws]) => ({
    p,
    score: scoreText(description, kws),
  }));
  priorityScores.sort((a, b) => b.score - a.score);
  const suggestedPriority = priorityScores[0].score > 0 ? priorityScores[0].p : 'Medium';

  const words = description.trim().split(/\s+/);
  const summary = words.length > 20 ? words.slice(0, 20).join(' ') + '…' : description;

  return {
    suggestedCategory: topCat,
    suggestedPriority,
    summary,
    department: DEPARTMENT_MAP[topCat] ?? DEPARTMENT_MAP['Other'],
    confidence: Math.min(100, Math.round((scores[0].score / 3) * 100)),
  };
}

// Bedrock analysis — only called when BEDROCK_ENABLED=true
async function bedrockAnalyze(
  description: string,
  hostel: string,
): Promise<Omit<IAiSuggestions, 'analyzedAt' | 'source'> | null> {
  if (process.env.BEDROCK_ENABLED !== 'true') return null;

  try {
    const { BedrockRuntimeClient, InvokeModelCommand } = await import('@aws-sdk/client-bedrock-runtime');
    const client = new BedrockRuntimeClient({ region: process.env.AWS_REGION || 'us-east-1' });

    const prompt = `You are a campus facility management assistant. A student from ${hostel} reported: "${description}"

Respond ONLY with valid JSON in this format:
{
  "suggestedCategory": "<Plumbing|Electricity|Furniture|Cleanliness|Other>",
  "suggestedPriority": "<High|Medium|Low>",
  "summary": "<one sentence summary, max 100 chars, no PII>",
  "department": "<responsible department name>",
  "confidence": <0-100>
}`;

    const command = new InvokeModelCommand({
      modelId: process.env.BEDROCK_MODEL_ID || 'amazon.titan-text-lite-v1',
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        inputText: prompt,
        textGenerationConfig: { maxTokenCount: 200, temperature: 0.1 },
      }),
    });

    const response = await client.send(command);
    const body = JSON.parse(new TextDecoder().decode(response.body));
    const text: string = body.results?.[0]?.outputText ?? '';

    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;

    const parsed = JSON.parse(match[0]) as Record<string, unknown>;

    // Validate Bedrock response fields before trusting them
    const validCategories = ['Plumbing', 'Electricity', 'Furniture', 'Cleanliness', 'Other'];
    const validPriorities = ['High', 'Medium', 'Low'];
    const cat = validCategories.includes(parsed.suggestedCategory as string) ? parsed.suggestedCategory as string : undefined;
    const pri = validPriorities.includes(parsed.suggestedPriority as string) ? parsed.suggestedPriority as string : undefined;

    return {
      suggestedCategory: cat,
      suggestedPriority: pri,
      summary: typeof parsed.summary === 'string' ? parsed.summary.slice(0, 150) : undefined,
      department: typeof parsed.department === 'string' ? parsed.department.slice(0, 100) : undefined,
      confidence: typeof parsed.confidence === 'number' ? Math.min(100, Math.max(0, parsed.confidence)) : undefined,
    };
  } catch {
    return null;
  }
}

export async function analyzeComplaint(
  complaintId: string,
  description: string,
  hostel: string,
  currentCategory?: string,
): Promise<IAiSuggestions> {
  // Try Bedrock first; fall back to rule-based
  const aiResult = await bedrockAnalyze(description, hostel);

  if (aiResult) {
    return { ...aiResult, source: 'ai', analyzedAt: new Date() };
  }

  const ruleResult = ruleBased(description, currentCategory);
  return { ...ruleResult, source: 'rule-based', analyzedAt: new Date() };
}

// Find potential duplicate complaints (same hostel, similar description keywords)
export async function findPotentialDuplicates(
  description: string,
  hostel: string,
  excludeId?: string,
): Promise<string[]> {
  const { Complaint } = await import('../models/Complaint');
  const words = description.toLowerCase().split(/\s+/).filter((w) => w.length > 4);
  if (words.length === 0) return [];

  const recent = await Complaint.find({
    hostel,
    status: { $in: ['Submitted', 'Under Review', 'In Progress'] },
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, // last 7 days
  })
    .select('_id description')
    .limit(50)
    .lean();

  const duplicates: string[] = [];
  for (const c of recent) {
    const matchCount = words.filter((w) => c.description.toLowerCase().includes(w)).length;
    if (matchCount >= Math.min(3, Math.ceil(words.length * 0.4))) {
      duplicates.push(String(c._id));
    }
  }
  return duplicates.slice(0, 5);
}

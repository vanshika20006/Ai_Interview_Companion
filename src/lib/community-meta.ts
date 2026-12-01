export const ROOMS = [
  "DSA",
  "Resume Review",
  "Mock Interview",
  "Placement Experience",
  "General",
] as const;

export type CommunityRoom = (typeof ROOMS)[number];

export const POST_TYPES = ["Discussion", "Question", "Experience", "Resource"] as const;
export type PostType = (typeof POST_TYPES)[number];

export const DIFFICULTIES = ["Easy", "Medium", "Hard"] as const;
export type DifficultyLevel = (typeof DIFFICULTIES)[number];

export const VERDICTS = ["Selected", "Waitlisted", "In Process", "Rejected"] as const;
export type InterviewVerdict = (typeof VERDICTS)[number];

export const SUGGESTED_TAGS = [
  "DSA",
  "Dynamic Programming",
  "Graphs",
  "Trees",
  "System Design",
  "React",
  "TypeScript",
  "Node.js",
  "SQL",
  "Resume",
  "HR",
  "OA",
] as const;

export interface CommunityPostMeta {
  postType?: PostType;
  company?: string;
  role?: string;
  difficulty?: DifficultyLevel;
  verdict?: InterviewVerdict;
  tags?: string[];
  acceptedCommentId?: string;
}

export interface PostTemplate {
  id: string;
  label: string;
  room: CommunityRoom;
  postType: PostType;
  titlePlaceholder: string;
  body: string;
  defaultTags: string[];
}

export const POST_TEMPLATES: PostTemplate[] = [
  {
    id: "experience",
    label: "Placement Experience",
    room: "Placement Experience",
    postType: "Experience",
    titlePlaceholder: "[Company] [Role] Interview Experience — [Verdict]",
    defaultTags: ["Interview", "OA", "System Design"],
    body: `### Selection Process Overview
- **Online Assessment (OA):** Describe coding & aptitude questions asked.
- **Technical Round 1:** Core DSA / CS fundamentals topics covered.
- **Technical Round 2 / System Design:** Project deep-dive or architecture discussion.
- **HR / Managerial Round:** Behavioral questions asked.

### Key Takeaways & Tips
- Share what helped you stand out or what you wish you prepared earlier.`,
  },
  {
    id: "dsa-help",
    label: "DSA Doubt / Approach",
    room: "DSA",
    postType: "Question",
    titlePlaceholder: "Stuck on [Problem Name] — optimizing O(n²) to O(n)",
    defaultTags: ["DSA", "Dynamic Programming"],
    body: `### Problem Statement / Link
Briefly describe the problem or paste the LeetCode link.

### My Current Approach
Explain your intuition and where you're getting TLE or wrong answer.

\`\`\`ts
// Paste your code snippet here
function solve() {
  // ...
}
\`\`\`

### Expected vs Actual Complexity
- **Current Time / Space:** 
- **Target Complexity:** `,
  },
  {
    id: "resume-review",
    label: "Resume Critique",
    room: "Resume Review",
    postType: "Question",
    titlePlaceholder: "Looking for feedback on my [Target Role] resume (ATS: XX/100)",
    defaultTags: ["Resume", "ATS"],
    body: `### Background
- **Degree & Grad Year:** e.g., B.Tech / M.Tech IT, 2026
- **Target Roles:** e.g., Full Stack Developer / SDE-1
- **Current ATS Score:** XX/100

### Specific Areas I Want Feedback On
1. Project bullet-point impact & quantification
2. Technical skills ordering
3. Missing keywords for target role`,
  },
  {
    id: "resource",
    label: "Curated Resource",
    room: "General",
    postType: "Resource",
    titlePlaceholder: "Cheat sheet / Roadmap for [Topic]",
    defaultTags: ["System Design", "SQL"],
    body: `### Summary
Explain why this resource or framework helped your placement prep.

### Key Concepts Covered
- Concept 1
- Concept 2
- Concept 3`,
  },
];

const META_REGEX = /\n*<!--\s*community_meta:(\{[\s\S]*?\})\s*-->\s*$/;

export function encodePostBody(cleanBody: string, meta?: CommunityPostMeta): string {
  const trimmed = cleanBody.replace(META_REGEX, "").trim();
  if (!meta) return trimmed;

  const normalized: CommunityPostMeta = {};
  if (meta.postType) normalized.postType = meta.postType;
  if (meta.company?.trim()) normalized.company = meta.company.trim().slice(0, 60);
  if (meta.role?.trim()) normalized.role = meta.role.trim().slice(0, 80);
  if (meta.difficulty) normalized.difficulty = meta.difficulty;
  if (meta.verdict) normalized.verdict = meta.verdict;
  if (meta.acceptedCommentId?.trim()) normalized.acceptedCommentId = meta.acceptedCommentId.trim();
  if (meta.tags?.length) {
    const cleanTags = Array.from(
      new Set(
        meta.tags
          .map((t) => t.trim().replace(/^#/, ""))
          .filter((t) => t.length > 0)
          .slice(0, 6),
      ),
    );
    if (cleanTags.length) normalized.tags = cleanTags;
  }

  if (Object.keys(normalized).length === 0) return trimmed;
  return `${trimmed}\n\n<!-- community_meta:${JSON.stringify(normalized)} -->`;
}

export function decodePostBody(rawBody: string): { content: string; meta: CommunityPostMeta } {
  const match = rawBody.match(META_REGEX);
  if (!match || !match[1]) {
    return { content: rawBody, meta: {} };
  }
  const content = rawBody.slice(0, match.index).trimEnd();
  try {
    const parsed = JSON.parse(match[1]) as CommunityPostMeta;
    const meta: CommunityPostMeta = {};
    if (parsed.postType && POST_TYPES.includes(parsed.postType)) meta.postType = parsed.postType;
    if (typeof parsed.company === "string" && parsed.company.trim())
      meta.company = parsed.company.trim();
    if (typeof parsed.role === "string" && parsed.role.trim()) meta.role = parsed.role.trim();
    if (parsed.difficulty && DIFFICULTIES.includes(parsed.difficulty))
      meta.difficulty = parsed.difficulty;
    if (parsed.verdict && VERDICTS.includes(parsed.verdict)) meta.verdict = parsed.verdict;
    if (typeof parsed.acceptedCommentId === "string" && parsed.acceptedCommentId.trim()) {
      meta.acceptedCommentId = parsed.acceptedCommentId.trim();
    }
    if (Array.isArray(parsed.tags)) {
      meta.tags = parsed.tags
        .filter((t): t is string => typeof t === "string" && t.trim().length > 0)
        .map((t) => t.trim())
        .slice(0, 6);
    }
    return { content, meta };
  } catch {
    return { content: rawBody, meta: {} };
  }
}

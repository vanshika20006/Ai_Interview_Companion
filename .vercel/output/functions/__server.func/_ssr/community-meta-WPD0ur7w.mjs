//#region node_modules/.nitro/vite/services/ssr/assets/community-meta-WPD0ur7w.js
var ROOMS = [
	"DSA",
	"Resume Review",
	"Mock Interview",
	"Placement Experience",
	"General"
];
var POST_TYPES = [
	"Discussion",
	"Question",
	"Experience",
	"Resource"
];
var DIFFICULTIES = [
	"Easy",
	"Medium",
	"Hard"
];
var VERDICTS = [
	"Selected",
	"Waitlisted",
	"In Process",
	"Rejected"
];
var SUGGESTED_TAGS = [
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
	"OA"
];
var POST_TEMPLATES = [
	{
		id: "experience",
		label: "Placement Experience",
		room: "Placement Experience",
		postType: "Experience",
		titlePlaceholder: "[Company] [Role] Interview Experience — [Verdict]",
		defaultTags: [
			"Interview",
			"OA",
			"System Design"
		],
		body: `### Selection Process Overview
- **Online Assessment (OA):** Describe coding & aptitude questions asked.
- **Technical Round 1:** Core DSA / CS fundamentals topics covered.
- **Technical Round 2 / System Design:** Project deep-dive or architecture discussion.
- **HR / Managerial Round:** Behavioral questions asked.

### Key Takeaways & Tips
- Share what helped you stand out or what you wish you prepared earlier.`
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
- **Target Complexity:** `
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
3. Missing keywords for target role`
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
- Concept 3`
	}
];
var META_REGEX = /\n*<!--\s*community_meta:(\{[\s\S]*?\})\s*-->\s*$/;
function encodePostBody(cleanBody, meta) {
	const trimmed = cleanBody.replace(META_REGEX, "").trim();
	if (!meta) return trimmed;
	const normalized = {};
	if (meta.postType) normalized.postType = meta.postType;
	if (meta.company?.trim()) normalized.company = meta.company.trim().slice(0, 60);
	if (meta.role?.trim()) normalized.role = meta.role.trim().slice(0, 80);
	if (meta.difficulty) normalized.difficulty = meta.difficulty;
	if (meta.verdict) normalized.verdict = meta.verdict;
	if (meta.acceptedCommentId?.trim()) normalized.acceptedCommentId = meta.acceptedCommentId.trim();
	if (meta.tags?.length) {
		const cleanTags = Array.from(new Set(meta.tags.map((t) => t.trim().replace(/^#/, "")).filter((t) => t.length > 0).slice(0, 6)));
		if (cleanTags.length) normalized.tags = cleanTags;
	}
	if (Object.keys(normalized).length === 0) return trimmed;
	return `${trimmed}\n\n<!-- community_meta:${JSON.stringify(normalized)} -->`;
}
function decodePostBody(rawBody) {
	const match = rawBody.match(META_REGEX);
	if (!match || !match[1]) return {
		content: rawBody,
		meta: {}
	};
	const content = rawBody.slice(0, match.index).trimEnd();
	try {
		const parsed = JSON.parse(match[1]);
		const meta = {};
		if (parsed.postType && POST_TYPES.includes(parsed.postType)) meta.postType = parsed.postType;
		if (typeof parsed.company === "string" && parsed.company.trim()) meta.company = parsed.company.trim();
		if (typeof parsed.role === "string" && parsed.role.trim()) meta.role = parsed.role.trim();
		if (parsed.difficulty && DIFFICULTIES.includes(parsed.difficulty)) meta.difficulty = parsed.difficulty;
		if (parsed.verdict && VERDICTS.includes(parsed.verdict)) meta.verdict = parsed.verdict;
		if (typeof parsed.acceptedCommentId === "string" && parsed.acceptedCommentId.trim()) meta.acceptedCommentId = parsed.acceptedCommentId.trim();
		if (Array.isArray(parsed.tags)) meta.tags = parsed.tags.filter((t) => typeof t === "string" && t.trim().length > 0).map((t) => t.trim()).slice(0, 6);
		return {
			content,
			meta
		};
	} catch {
		return {
			content: rawBody,
			meta: {}
		};
	}
}
//#endregion
export { SUGGESTED_TAGS as a, encodePostBody as c, ROOMS as i, POST_TEMPLATES as n, VERDICTS as o, POST_TYPES as r, decodePostBody as s, DIFFICULTIES as t };

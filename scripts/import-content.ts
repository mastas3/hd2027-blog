#!/usr/bin/env node
/**
 * Import HD content from ~/.stasclaw/shared-knowledge/ into Astro blog posts.
 *
 * Usage:
 *   npx tsx scripts/import-content.ts            # import all
 *   npx tsx scripts/import-content.ts --since 3  # import last 3 days
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'fs';
import { join, basename } from 'path';

const SHARED_KNOWLEDGE = join(process.env.HOME!, '.stasclaw', 'shared-knowledge');
const BLOG_DIR = join(import.meta.dirname, '..', 'src', 'content', 'blog');

// Ensure output dir exists
if (!existsSync(BLOG_DIR)) mkdirSync(BLOG_DIR, { recursive: true });

interface PostData {
	title: string;
	description: string;
	pubDate: string;
	category: string;
	tags: string[];
	content: string;
	slug: string;
}

// Pattern matchers: filename pattern -> category
const PATTERNS: Array<{
	regex: RegExp;
	category: string;
	extractDate: (match: RegExpMatchArray) => string;
	slugPrefix: string;
}> = [
	{
		regex: /^gate-of-day-(\d{4}-\d{2}-\d{2})\.md$/,
		category: 'gate-of-day',
		extractDate: (m) => m[1],
		slugPrefix: 'gate-of-day',
	},
	{
		regex: /^hd-content-gate-of-day-(\d{4}-\d{2}-\d{2})\.md$/,
		category: 'gate-of-day',
		extractDate: (m) => m[1],
		slugPrefix: 'gate-of-day',
	},
	{
		regex: /^hd-content-transit-(\d{4}-\d{2}-\d{2})\.md$/,
		category: 'transit',
		extractDate: (m) => m[1],
		slugPrefix: 'transit',
	},
	{
		regex: /^hd-content-article-(.+)-(\d{4}-\d{2}-\d{2})\.md$/,
		category: 'article',
		extractDate: (m) => m[2],
		slugPrefix: 'article',
	},
	{
		regex: /^hd-content-weekly-(.+)-(\d{4}-\d{2}-\d{2})\.md$/,
		category: 'weekly',
		extractDate: (m) => m[2],
		slugPrefix: 'weekly',
	},
	{
		regex: /^hd-content-type-guidance-(.+)-(\d{4}-\d{2}-\d{2})\.md$/,
		category: 'weekly',
		extractDate: (m) => m[2],
		slugPrefix: 'weekly-type-guidance',
	},
	{
		regex: /^hd-event-analysis-(.+)-(\d{4}-\d{2}-\d{2})\.md$/,
		category: 'event-analysis',
		extractDate: (m) => m[2],
		slugPrefix: 'event-analysis',
	},
	{
		regex: /^hd-lead-magnet-(.+)-(\d{4}-\d{2}-\d{2})\.md$/,
		category: 'lead-magnet',
		extractDate: (m) => m[2],
		slugPrefix: 'guide',
	},
];

function extractTitle(content: string): string {
	// Try to get title from first # heading
	const h1Match = content.match(/^#\s+(.+)$/m);
	if (h1Match) {
		// Clean up emoji and tags
		return h1Match[1]
			.replace(/\[.*?\]/g, '')
			.replace(/[^\x20-\x7E\u00A0-\uFFFF]/g, '') // remove emoji
			.trim();
	}
	return 'Untitled';
}

function extractDescription(content: string): string {
	// Try to get first meaningful paragraph
	const lines = content.split('\n');
	for (const line of lines) {
		const trimmed = line.trim();
		if (
			trimmed &&
			!trimmed.startsWith('#') &&
			!trimmed.startsWith('**Tags') &&
			!trimmed.startsWith('**Date') &&
			!trimmed.startsWith('**Event') &&
			!trimmed.startsWith('**Created') &&
			!trimmed.startsWith('**Gate') &&
			!trimmed.startsWith('**Center') &&
			!trimmed.startsWith('**Series') &&
			!trimmed.startsWith('[') &&
			!trimmed.startsWith('---') &&
			!trimmed.startsWith('Tags:') &&
			!trimmed.startsWith('tags:') &&
			!trimmed.startsWith('date:') &&
			!trimmed.startsWith('type:') &&
			!trimmed.startsWith('sun_gate') &&
			!trimmed.startsWith('platforms') &&
			!trimmed.startsWith('week:') &&
			!trimmed.startsWith('sun_gates') &&
			trimmed.length > 20
		) {
			// Clean up markdown
			const cleaned = trimmed
				.replace(/\*\*/g, '')
				.replace(/\*/g, '')
				.replace(/`/g, '')
				.replace(/[^\x20-\x7E\u00A0-\uFFFF]/g, '')
				.trim();
			if (cleaned.length > 20) {
				return cleaned.length > 200 ? cleaned.slice(0, 197) + '...' : cleaned;
			}
		}
	}
	return 'A Human Design analysis and exploration.';
}

function extractTags(content: string): string[] {
	const tags = new Set<string>();
	// Match [tag] patterns
	const bracketMatches = content.matchAll(/\[([a-z0-9-]+)\]/g);
	for (const m of bracketMatches) {
		if (!['hd-content', 'hd-events'].includes(m[1])) {
			tags.add(m[1]);
		}
	}
	// Match tags: frontmatter
	const tagsLine = content.match(/^tags:\s*\[(.+)\]/m);
	if (tagsLine) {
		tagsLine[1].split(',').forEach(t => {
			const cleaned = t.trim().replace(/['"]/g, '');
			if (cleaned && !['hd-content', 'hd-events'].includes(cleaned)) {
				tags.add(cleaned);
			}
		});
	}
	return [...tags].slice(0, 8);
}

function stripExistingFrontmatter(content: string): string {
	// Remove YAML frontmatter if present
	if (content.startsWith('---')) {
		const end = content.indexOf('---', 3);
		if (end !== -1) {
			content = content.slice(end + 3).trim();
		}
	}
	return content;
}

function processFile(filename: string): PostData | null {
	for (const pattern of PATTERNS) {
		const match = filename.match(pattern.regex);
		if (!match) continue;

		const date = pattern.extractDate(match);
		const raw = readFileSync(join(SHARED_KNOWLEDGE, filename), 'utf-8');
		const content = stripExistingFrontmatter(raw);
		const title = extractTitle(content);
		const description = extractDescription(content);
		const tags = extractTags(raw);

		// Build unique slug
		const namePart = filename
			.replace(/^(hd-content-|hd-event-analysis-|hd-lead-magnet-)/, '')
			.replace(/\.md$/, '');
		const slug = namePart;

		return {
			title,
			description,
			pubDate: date,
			category: pattern.category,
			tags,
			content,
			slug,
		};
	}
	return null;
}

// Parse args
const args = process.argv.slice(2);
const sinceIdx = args.indexOf('--since');
let sinceDate: Date | null = null;
if (sinceIdx !== -1 && args[sinceIdx + 1]) {
	const days = parseInt(args[sinceIdx + 1], 10);
	sinceDate = new Date();
	sinceDate.setDate(sinceDate.getDate() - days);
}

// Process files
const files = readdirSync(SHARED_KNOWLEDGE).filter(f => f.endsWith('.md'));
let imported = 0;
let skipped = 0;

for (const file of files) {
	const post = processFile(file);
	if (!post) {
		continue;
	}

	if (sinceDate && new Date(post.pubDate) < sinceDate) {
		skipped++;
		continue;
	}

	const outPath = join(BLOG_DIR, `${post.slug}.md`);

	const frontmatter = [
		'---',
		`title: "${post.title.replace(/"/g, '\\"')}"`,
		`description: "${post.description.replace(/"/g, '\\"')}"`,
		`pubDate: "${post.pubDate}"`,
		`category: "${post.category}"`,
		`tags: [${post.tags.map(t => `"${t}"`).join(', ')}]`,
		`draft: false`,
		'---',
		'',
	].join('\n');

	writeFileSync(outPath, frontmatter + post.content + '\n');
	console.log(`  + ${post.slug}.md (${post.category})`);
	imported++;
}

console.log(`\nImported ${imported} posts, skipped ${skipped}.`);

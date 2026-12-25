import { z } from "zod";
import { request } from "../../packages/data/platform";
const count = z.number().nonnegative().finite();
const maybe = count.nullish();
const totals = z.array(
	z.object({ difficulty: z.string(), submissions: count, count }),
);
const profile = z.object({
	totalSolved: count,
	easySolved: maybe,
	mediumSolved: maybe,
	hardSolved: maybe,
	ranking: maybe,
	reputation: maybe,
	contributionPoint: maybe,
	totalQuestions: maybe,
	submissionCalendar: z.unknown().optional(),
	matchedUserStats: z
		.object({ acSubmissionNum: totals, totalSubmissionNum: totals })
		.nullish(),
	recentSubmissions: z
		.array(
			z.object({
				title: z.string(),
				titleSlug: z.string(),
				timestamp: z.coerce.number().finite(),
				statusDisplay: z.string(),
				lang: z.string(),
			}),
		)
		.catch([]),
});
const contest = z.object({
	contestAttend: maybe,
	contestRating: maybe,
	contestGlobalRanking: maybe,
	contestTopPercentage: maybe,
	contestBadges: z.object({ name: z.string() }).nullish(),
	contestParticipation: z
		.array(
			z.object({
				rating: maybe,
				ranking: maybe,
				problemsSolved: maybe,
				contest: z.object({ title: z.string(), startTime: maybe }).nullish(),
			}),
		)
		.catch([]),
});
const skillGroup = z.array(
	z.object({ tagName: z.string(), problemsSolved: count }),
);
const schemas = {
	profile,
	contest,
	skill: z.object({
		fundamental: skillGroup,
		intermediate: skillGroup,
		advanced: skillGroup,
	}),
	language: z.object({
		languageProblemCount: z.array(
			z.object({ languageName: z.string(), problemsSolved: count }),
		),
	}),
	calendar: z.object({
		activeYears: z.array(count).catch([]),
		submissionCalendar: z.unknown(),
	}),
	badges: z.object({
		badgesCount: maybe,
		badges: z.array(
			z.object({ displayName: z.string(), creationDate: z.string().nullish() }),
		),
	}),
};
export type PublicData = {
	[K in keyof typeof schemas]?: z.infer<(typeof schemas)[K]>;
};
export async function fetchPart<K extends keyof PublicData>(
	name: string,
	part: K,
	signal: AbortSignal,
	year?: number,
) {
	const value = await request(
		{ method: "leetcode", handle: name, part, year },
		signal,
	);
	return schemas[part].parse(value) as PublicData[K];
}
export function calendarDays(input: unknown) {
	try {
		const map = z
			.record(z.string(), count)
			.parse(typeof input === "string" ? JSON.parse(input) : input);
		return Object.entries(map)
			.filter(([t, n]) => /^\d{9,10}$/.test(t) && n > 0)
			.map(
				([t, n]) =>
					[new Date(Number(t) * 1000).toISOString().slice(0, 10), n] as const,
			)
			.sort(([a], [b]) => a.localeCompare(b));
	} catch {
		return [];
	}
}
export function numbers(data: PublicData) {
	const p = data.profile,
		c = data.contest;
	const all = p?.matchedUserStats?.totalSubmissionNum.find(
		(r) => r.difficulty === "All",
	);
	const ac = p?.matchedUserStats?.acSubmissionNum.find(
		(r) => r.difficulty === "All",
	);
	const contests = c?.contestParticipation ?? [];
	const best = contests
		.filter((v) => v.ranking)
		.sort((a, b) => Number(a.ranking) - Number(b.ranking))[0];
	const peak = contests
		.filter((v) => v.rating)
		.sort((a, b) => Number(b.rating) - Number(a.rating))[0];
	return {
		"Problems solved": p?.totalSolved,
		Easy: p?.easySolved,
		Medium: p?.mediumSolved,
		Hard: p?.hardSolved,
		"Profile rank": p?.ranking,
		"Problems attempted": all?.count,
		Submissions: all?.submissions,
		"Accepted submissions": ac?.submissions,
		"Acceptance rate":
			all?.submissions && ac
				? ((100 * ac.submissions) / all.submissions).toFixed(1) + "%"
				: null,
		"Contest rating": c?.contestRating ? Math.round(c.contestRating) : null,
		"Peak contest rating": peak?.rating ? Math.round(peak.rating) : null,
		"Best contest place": best?.ranking,
		"Best contest": best?.contest?.title,
		"Contest rank": c?.contestGlobalRanking,
		"Contests entered": c?.contestAttend,
		"Contest percentile (top)":
			c?.contestTopPercentage != null ? c.contestTopPercentage + "%" : null,
		"Contest badge": c?.contestBadges?.name,
		Badges: data.badges?.badgesCount,
		Reputation: p?.reputation,
		"Contribution points": p?.contributionPoint,
	};
}

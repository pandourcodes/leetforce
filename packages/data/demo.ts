import { sample, submission } from "./index";
const examples = [
	[
		"Two Sum",
		"Easy",
		"Hash map",
		"def twoSum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        if target-x in seen:\n            return [seen[target-x], i]\n        seen[x] = i",
	],
	[
		"Watermelon",
		"800",
		"Math",
		'#include <iostream>\nint main(){ int n; std::cin >> n; std::cout << (n>2 && n%2==0 ? "YES" : "NO"); }',
	],
	[
		"Search Insert Position",
		"Easy",
		"Binary search",
		"from bisect import bisect_left\ndef searchInsert(nums, target):\n    return bisect_left(nums, target)",
	],
	[
		"Valid Parentheses",
		"Easy",
		"Stack",
		"def isValid(s):\n    stack = []\n    for c in s:\n        if c in '([{': stack.append(c)\n        elif not stack or '([{'.index(stack.pop()) != ')]}'.index(c): return False\n    return not stack",
	],
	[
		"Reverse String",
		"Easy",
		"Two pointers",
		"function reverseString(s){\n let left=0, right=s.length-1;\n while(left < right){\n  [s[left],s[right]]=[s[right],s[left]];\n  left++; right--;\n }\n}",
	],
	[
		"Climbing Stairs",
		"Easy",
		"Dynamic programming",
		"def climbStairs(n):\n    dp=[1,1]+[0]*n\n    for i in range(2,n+1): dp[i]=dp[i-1]+dp[i-2]\n    return dp[n]",
	],
	[
		"Group Anagrams",
		"Medium",
		"Sorting",
		"def groupAnagrams(words):\n    groups = {}\n    for word in words:\n        groups.setdefault(tuple(sorted(word)), []).append(word)\n    return list(groups.values())",
	],
	[
		"Contains Duplicate",
		"Easy",
		"Set",
		"def containsDuplicate(nums):\n    return len(set(nums)) != len(nums)",
	],
];
export async function seed() {
	if (await sample.rows.count()) return;
	let s = 17;
	const rand = () => {
		s = (s * 16807) % 2147483647;
		return s / 2147483647;
	};
	const rows = Array.from({ length: 248 }, (_, i) => {
		const j = i < 8 ? i : Math.floor(rand() * 8);
		const [title, difficulty, tag, code] = examples[j];
		const date = new Date(
			Date.now() -
				(i < 8 ? i * 6 + 1 : 55 + Math.floor(rand() * 245) * 24 + rand() * 22) *
					3600000,
		).toISOString();
		return submission.parse({
			id: "demo" + i,
			title,
			difficulty,
			code,
			tags: [tag],
			date,
			platform: j === 1 ? "Codeforces" : "LeetCode",
			language: j === 1 ? "C++" : j === 4 ? "JavaScript" : "Python",
			verdict: "Accepted",
		});
	});
	await sample.restore({
		rows,
		attempts: rows.slice(0, 50).map((r, i) => ({
			id: r.id,
			source: r.id,
			date: r.date,
			topic: r.tags[0],
			correct: i % 6 !== 0,
		})),
	});
}

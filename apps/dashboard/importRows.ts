import { submission, day } from "../../packages/data";
function columns(line: string) {
	const fields: string[] = [];
	let s = "",
		quoted = false;
	for (let i = 0; i < line.length; i++) {
		const c = line[i];
		if (c === '"') {
			if (quoted && line[i + 1] === '"') {
				s += '"';
				i++;
			} else quoted = !quoted;
		} else if (c === "," && !quoted) {
			fields.push(s.trim());
			s = "";
		} else s += c;
	}
	if (quoted) throw Error("Check the quotation marks in your CSV.");
	return [...fields, s.trim()];
}
export function readCsv(text: string) {
	const [header, ...lines] = text
		.trim()
		.split(/\r?\n/)
		.filter((v) => v.trim());
	if (
		!header ||
		columns(header).join(",").toLowerCase() !==
			"title,date,verdict,language,difficulty,tags" ||
		!lines.length
	)
		throw Error(
			"Use the CSV template with its header and at least one submission.",
		);
	return lines.map((line, i) => {
		const fields = columns(line),
			[title, raw, verdict, language, difficulty, tags] = fields;
		const date = new Date(
			raw?.length === 10 ? raw + "T12:00:00" : raw?.replace(" ", "T"),
		);
		if (
			fields.length !== 6 ||
			!title ||
			!verdict ||
			!Number.isFinite(date.getTime()) ||
			day(date) !== raw.slice(0, 10)
		)
			throw Error(
				"Check CSV row " + (i + 2) + ". Use YYYY-MM-DD HH:mm for the date.",
			);
		return submission.parse({
			id: crypto.randomUUID(),
			title,
			date: date.toISOString(),
			verdict: /^(?:accepted|ac)$/i.test(verdict) ? "Accepted" : verdict,
			platform: "LeetCode",
			language,
			difficulty,
			tags: tags
				.split("|")
				.map((t) => t.trim())
				.filter(Boolean),
			code: "",
		});
	});
}

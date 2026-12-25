import { submission, day } from "../../packages/data";
const headerFields =
	"title,year,month,day,hour,minute,second,verdict,language,difficulty,tags";
function cell(value: string) {
	const text = value.replace(/[\r\n]/g, " ").trim();
	return (
		'"' + (/^[=+@-]/.test(text) ? "'" : "") + text.replaceAll('"', '""') + '"'
	);
}
export function historyCsv(
	recent: {
		title: string;
		timestamp: number;
		statusDisplay: string;
		lang: string;
	}[],
) {
	const rows = recent.map((r) => {
		const date = new Date(r.timestamp * 1000);
		return [
			cell(r.title),
			date.getFullYear(),
			date.getMonth() + 1,
			date.getDate(),
			date.getHours(),
			date.getMinutes(),
			date.getSeconds(),
			cell(r.statusDisplay),
			cell(r.lang),
			"",
			"",
		].join(",");
	});
	return "\uFEFF" + [headerFields, ...rows, ""].join("\r\n");
}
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
	const layout = columns(header || "")
		.join(",")
		.toLowerCase();
	const split = layout === headerFields;
	if (
		(!split && layout !== "title,date,verdict,language,difficulty,tags") ||
		!lines.length
	)
		throw Error(
			"Use the CSV template with its header and at least one submission.",
		);
	return lines.map((line, i) => {
		const fields = columns(line);
		if (split) {
			const [year, month, d, h, m, s] = fields.splice(1, 6);
			const pad = (v: string) => String(v || "0").padStart(2, "0");
			fields.splice(
				1,
				0,
				year +
					"-" +
					pad(month) +
					"-" +
					pad(d) +
					"T" +
					pad(h) +
					":" +
					pad(m) +
					":" +
					pad(s),
			);
		}
		const [title, raw, verdict, language, difficulty, tags] = fields;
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
				"Check CSV row " +
					(i + 2) +
					(split
						? ". Use separate numeric date and time fields, a title and a verdict."
						: ". Use YYYY-MM-DD HH:mm for the date."),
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

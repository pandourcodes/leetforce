import type { Props } from "./main";
import { Visualizer } from "./Visualizer";
import { Practice } from "./Practice";
import { Reports } from "./Reports";
import { Profile } from "./Profile";
import { Quiz } from "./Quiz";
import {
	Bot,
	ChartColumn,
	MessagesSquare,
	Dna,
	Map as MapIcon,
	Route,
	Sparkles,
	Waypoints,
	BrainCircuit,
} from "lucide-react";
import { Review } from "./Review";
export const features = {
	Analysis: Sparkles,
	Visualizer: Waypoints,
	"Quiz Lab": BrainCircuit,
	"Programming DNA": Dna,
	"Knowledge Map": MapIcon,
	"Learning Roadmap": Route,
	"AI Tutor": Bot,
	"Interview Lab": MessagesSquare,
	Reports: ChartColumn,
};
export { Review };
export function Feature({
	page,
	ctx,
	select,
}: {
	page: string;
	ctx: Props;
	select: (id: string) => void;
}) {
	const { r, rows } = ctx;
	if (page === "Reports") return <Reports {...ctx} />;
	if (["Programming DNA", "Knowledge Map", "Learning Roadmap"].includes(page))
		return <Profile ctx={ctx} page={page} />;
	if (page === "Visualizer")
		return <Visualizer initial={sessionStorage.topic} />;
	if (page === "Quiz Lab") return <Quiz {...ctx} />;
	return (
		<section className="card">
			{!r ? (
				<p>Import a completed solution first.</p>
			) : (
				<>
					<select
						aria-label="Choose submission"
						value={r.id}
						onChange={(e) => select(e.target.value)}
					>
						{rows.map((v) => (
							<option key={v.id} value={v.id}>
								{v.title} · {new Date(v.date).toLocaleString()}
							</option>
						))}
					</select>
					{page === "Analysis" ? (
						<Review {...ctx} r={r} key={r.id} />
					) : (
						<Practice r={r} key={r.id} interview={page === "Interview Lab"} />
					)}{" "}
				</>
			)}
		</section>
	);
}
export { Connections } from "./Connections";

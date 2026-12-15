import {
	ReactFlow,
	Background,
	Controls,
	type Node,
	type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { classify, type Row, key } from "../../packages/data";
export default function Graph({
	rows,
	names,
	pick,
}: {
	rows: Row[];
	names: string[];
	pick: (v: string) => void;
}) {
	const nodes: Node[] = [],
		edges: Edge[] = [];
	const seen = new Set<string>();
	const samples = rows
		.filter((r) => {
			if (
				seen.has(key(r)) ||
				!names.some((v) => classify(r.code).includes(v) || r.tags.includes(v))
			)
				return false;
			seen.add(key(r));
			return true;
		})
		.slice(0, 10);
	samples.forEach((r, i) => {
		nodes.push({
			id: "s" + i,
			data: { label: r.title },
			position: { x: 0, y: i * 72 },
			style: { background: "#272e47", color: "white", borderRadius: 10 },
		});
	});
	names.forEach((v, i) => {
		const count = rows.filter((r) => classify(r.code).includes(v)).length;
		const tag = rows.some((r) => r.tags.includes(v));
		nodes.push({
			id: v,
			data: { label: v + " · " + count },
			position: { x: 370, y: i * 61 },
			style: {
				background: count ? "#7342ce" : tag ? "#26579c" : "#444859",
				color: "white",
				borderRadius: 12,
			},
		});
		samples.forEach((r, j) => {
			if (classify(r.code).includes(v) || r.tags.includes(v))
				edges.push({ id: j + v, source: "s" + j, target: v });
		});
	});
	return (
		<div style={{ height: 490 }}>
			<ReactFlow
				key={names.join()}
				defaultNodes={nodes.map(
					(n) =>
						({ ...n, sourcePosition: "right", targetPosition: "left" }) as Node,
				)}
				defaultEdges={edges}
				fitView
				nodesConnectable={false}
				onNodeClick={(_, n) => {
					if (names.includes(n.id)) pick(n.id);
				}}
			>
				<Background />
				<Controls />
			</ReactFlow>
		</div>
	);
}

import type { Props } from "./main";
import { Trophy, ArrowLeftRight } from "lucide-react";
import { Compare } from "./Compare";
import { Progress } from "./Progress";
export { Review } from "./Review";
export { Connections } from "./Connections";
export const features = { Progress: Trophy, Compare: ArrowLeftRight };
export function Feature({ page, ctx }: { page: string; ctx: Props }) {
	return page === "Compare" ? <Compare {...ctx} /> : <Progress {...ctx} />;
}

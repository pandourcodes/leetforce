import { it, expect } from "vitest";
import { classify, backup, risks } from "./index";
it("requires valid backups", () =>
	expect(backup.safeParse({ rows: [{}] }).success).toBe(false));
it("ignores comments", () => expect(classify("// lower_bound(x)")).toEqual([]));
it("flags risky bounds", () => expect(risks("i <= a.length")).toHaveLength(1));

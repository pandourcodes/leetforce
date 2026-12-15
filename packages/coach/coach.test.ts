import { it, expect } from "vitest";
import { decode } from "./index";
it("rejects malformed results", () => {
	expect(decode("null")).toBeUndefined();
	expect(decode('{"explanation":"ok"}')).toBeUndefined();
});

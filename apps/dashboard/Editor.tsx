import { Editor, DiffEditor, loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor/editor";
import Worker from "monaco-editor/editor/editor.worker.js?worker";
import "monaco-editor/languages/definitions/python/register";
import "monaco-editor/languages/definitions/cpp/register";
import "monaco-editor/languages/definitions/javascript/register";
import "monaco-editor/languages/definitions/java/register";
Object.assign(self, { MonacoEnvironment: { getWorker: () => new Worker() } });
loader.config({ monaco });
export default function Code({
	code,
	language,
	other,
}: {
	code: string;
	language: string;
	other?: string;
}) {
	const props = {
		theme: "vs-dark",
		height: "100%",
		language: language.includes("++") ? "cpp" : language.toLowerCase(),
		options: {
			readOnly: true,
			minimap: { enabled: false },
			automaticLayout: true,
			fontSize: 14,
			scrollBeyondLastLine: false,
		},
	};
	return other ? (
		<DiffEditor {...props} original={code} modified={other} />
	) : (
		<Editor {...props} value={code} />
	);
}

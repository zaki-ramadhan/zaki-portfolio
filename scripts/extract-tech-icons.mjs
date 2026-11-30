import fs from "node:fs";
import path from "node:path";

const iconsJsonPath = path.resolve("node_modules/tech-stack-icons/icons.json");
const outDir = path.resolve("public/tech-icons");

if (!fs.existsSync(iconsJsonPath)) {
	console.warn("tech-stack-icons/icons.json not found, skipping SVG extraction.");
	process.exit(0);
}

fs.mkdirSync(outDir, { recursive: true });
const icons = JSON.parse(fs.readFileSync(iconsJsonPath, "utf8"));

let count = 0;
for (const [name, entry] of Object.entries(icons)) {
	const svgMap = entry?.svg;
	if (!svgMap) continue;
	const svg = svgMap.dark || svgMap.light || svgMap.grayscale || Object.values(svgMap)[0];
	if (typeof svg === "string" && svg.trim().startsWith("<svg")) {
		fs.writeFileSync(path.join(outDir, `${name}.svg`), svg);
		count++;
	}
}

console.log(`Extracted ${count} tech-stack-icons SVGs to public/tech-icons/`);


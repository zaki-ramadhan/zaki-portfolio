import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
	plugins: [react(), tailwindcss()],
	base: mode === 'production' ? "/zaki-portfolio/" : "/",
	build: {
		sourcemap: true,
		rollupOptions: {
			output: {
				manualChunks: {
					"vendor-react": ["react", "react-dom", "react-router-dom"],
					"vendor-firebase": ["firebase/app", "firebase/firestore", "firebase/storage"],
					"vendor-motion": ["motion"],
				},
			},
		},
	},
	server: {
		hmr: true,
	},
	resolve: {
		alias: {
			"@": path.resolve(
				__dirname,
				"./src"
			),
			"@components": path.resolve(
				__dirname,
				"./src/components"
			),
			"@utils": path.resolve(
				__dirname,
				"./src/utils"
			),
			"@assets": path.resolve(
				__dirname,
				"./src/assets"
			),
			"@images": path.resolve(
				__dirname,
				"./src/assets/images"
			),
			"@sections": path.resolve(
				__dirname,
				"./src/sections"
			),
		},
	},
}));

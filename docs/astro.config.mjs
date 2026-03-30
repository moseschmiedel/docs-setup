// @ts-check

import starlight from "@astrojs/starlight";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import starlightThemeObsidian from "starlight-theme-obsidian";

const [githubOwner, githubRepo] = (process.env.GITHUB_REPOSITORY ?? "").split("/");
const isGitHubActions = process.env.GITHUB_ACTIONS === "true";

export default defineConfig({
	site: githubOwner ? `https://${githubOwner}.github.io` : undefined,
	base: isGitHubActions && githubRepo ? `/${githubRepo}` : undefined,
	integrations: [
		starlight({
			title: "Project Documentation",
			favicon: "/favicon.svg",
			customCss: ["./src/styles/global.css"],
			plugins: [starlightThemeObsidian({
				backlinks: false,
				graph: false,
			})],
			social: [
				{
					icon: "github",
					label: "GitHub",
					href: "https://github.com/your-org/your-repo",
				},
			],
			sidebar: [
				{
					label: "Guides",
					autogenerate: { directory: "guides" },
				},
				{
					label: "Reference",
					autogenerate: { directory: "reference" },
				},
				{
					label: "Source Code",
					collapsed: true,
					autogenerate: { directory: "source-code" },
				},
			],
		}),
	],
	vite: {
		plugins: [tailwindcss()],
	},
});

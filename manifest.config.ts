import { defineManifest } from "@crxjs/vite-plugin";
import pkg from "./package.json";

export default defineManifest({
  manifest_version: 3,
  name: pkg.name,
  version: pkg.version,
  icons: {
    16: "public/icons/icon-16.png",
    48: "public/icons/icon-48.png",
    128: "public/icons/icon-128.png",
  },
  action: {
    default_icon: {
      16: "public/icons/icon-16.png",
      48: "public/icons/icon-48.png",
      128: "public/icons/icon-128.png",
    },
    default_popup: "src/popup/index.html",
  },
  permissions: ["sidePanel", "contentSettings", "scripting", "tabs", "commands"],
  content_scripts: [
    {
      js: ["src/content/main.tsx"],
      matches: ["https://*/*"],
    },
    {
      js: ["src/command/main.tsx"],
      matches: ["https://*/*"],
    },
  ],
  side_panel: {
    default_path: "src/sidepanel/index.html",
  },
  background: {
    service_worker: "src/background.ts",
    type: "module",
  },
  web_accessible_resources: [
    {
      resources: ["src/command/index.css"],
      matches: ["https://*/*"],
    },
    {
      resources: ["assets/*.css"],
      matches: ["<all_urls>"],
    },
  ],
  commands: {
    "toggle-command-palette": {
      suggested_key: {
        default: "Ctrl+Shift+K",
        mac: "Command+Shift+K",
      },
      description: "Toggle the command palette",
    },
  },
});

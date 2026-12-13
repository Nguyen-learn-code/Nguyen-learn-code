#!/usr/bin/env node
// One-off: downloads technology logos into scripts/data/icons/ so the build can
// embed them (SVGs shown in a README <img> cannot load external resources).
// Run again only when you add a technology:  node scripts/fetch-icons.mjs
//
// Sources: Devicon (MIT), Simple Icons (CC0) and the projects' own repositories.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'icons');
const dev = (n, v = 'original') => `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${n}/${n}-${v}.svg`;
const si = (slug) => `https://cdn.simpleicons.org/${slug}`;
const gh = (repo, file) => `https://raw.githubusercontent.com/${repo}/${file}`;

export const SOURCES = {
  csharp: dev('csharp'),
  java: dev('java'),
  cplusplus: dev('cplusplus'),
  typescript: dev('typescript'),
  dotnetcore: dev('dotnetcore'),
  efcore: gh('dotnet/efcore', 'main/logo/ef-logo.svg'),
  grpc: dev('grpc', 'plain'),
  signalr: gh('SignalR/SignalR', 'main/packageIcon.png'),
  swagger: dev('swagger'),
  rabbitmq: dev('rabbitmq'),
  mosquitto: si('eclipsemosquitto'),
  mqtt: si('mqtt'),
  postgresql: dev('postgresql'),
  sqlserver: dev('microsoftsqlserver'),
  mongodb: dev('mongodb'),
  jwt: si('jsonwebtokens'),
  oauth: dev('oauth'),
  xunit: gh('xunit/media', 'main/logo-128-transparent.png'),
  nunit: gh('nunit/resources', 'master/images/icon/nunit.svg'),
  testcontainers: gh('testcontainers/testcontainers-dotnet', 'develop/docs/logo.svg'),
  fluentvalidation: gh('FluentValidation/FluentValidation', 'main/logo/fluent-validation-icon.png'),
  docker: dev('docker'),
  googlecloud: dev('googlecloud'),
  jenkins: dev('jenkins'),
  git: dev('git'),
  react: dev('react'),
  expo: si('expo'),
  vite: dev('vitejs'),
  axios: dev('axios', 'plain'),
  tailwind: dev('tailwindcss'),
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.mkdirSync(DIR, { recursive: true });
  for (const [key, url] of Object.entries(SOURCES)) {
    const res = await fetch(url, { headers: { 'User-Agent': 'beyond-the-horizon-profile' } });
    if (!res.ok) { console.warn(`  ✗ ${key}: ${res.status}`); continue; }
    const buf = Buffer.from(await res.arrayBuffer());
    const ext = url.endsWith('.png') ? 'png' : 'svg';
    let out = buf;
    if (ext === 'svg') // strip comments / metadata to keep the embedded size down
      out = Buffer.from(buf.toString('utf8').replace(/<\?xml[^>]*>|<!--[\s\S]*?-->|<metadata[\s\S]*?<\/metadata>|<title>[\s\S]*?<\/title>/g, '').replace(/>\s+</g, '><').trim());
    if (key === 'grpc') out = Buffer.from(out.toString('utf8').replace('<svg ', '<svg fill="#244C5A" ')); // plain variant has no colour
    fs.writeFileSync(path.join(DIR, `${key}.${ext}`), out);
    console.log(`  ✓ ${key}.${ext}  ${(out.length / 1024).toFixed(1)} KB`);
  }
}

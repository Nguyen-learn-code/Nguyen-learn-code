// Real GitHub data for the Contribution Voyage.
// In GitHub Actions it uses GraphQL with GITHUB_TOKEN; locally (no token) it
// falls back to the public REST API + the public contributions calendar.

const UA = { 'User-Agent': 'beyond-the-horizon-profile' };

async function json(url, opts = {}) {
  const res = await fetch(url, { ...opts, headers: { ...UA, ...(opts.headers || {}) } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

const level = (c, max) => (c === 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((c / Math.max(max, 1)) * 4))));

function finish(raw) {
  // raw.days: [{date, count}] sorted ascending, ~371 entries starting on a Sunday
  const days = raw.days;
  const max = Math.max(...days.map((d) => d.count), 1);
  for (const d of days) d.level ??= level(d.count, max);
  // streaks (today may still be in progress: don't break the current streak on it)
  let longest = 0, run = 0;
  for (const d of days) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) current++;
    else if (i === days.length - 1) continue;
    else break;
  }
  const activeDays = days.filter((d) => d.count > 0).length;
  const best = days.reduce((a, b) => (b.count > a.count ? b : a), days[0]);
  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
  for (const d of days) weekdayTotals[new Date(d.date + 'T00:00:00Z').getUTCDay()] += d.count;
  return { ...raw, streak: { current, longest }, activeDays, bestDay: best, weekdayTotals };
}

async function viaGraphQL(login, token) {
  const query = `query($login:String!){ user(login:$login){
    login name createdAt followers{totalCount}
    pullRequests{totalCount} issues{totalCount}
    repositories(ownerAffiliations:OWNER, isFork:false, privacy:PUBLIC, first:100, orderBy:{field:PUSHED_AT,direction:DESC}){
      totalCount nodes{ name stargazerCount languages(first:10, orderBy:{field:SIZE,direction:DESC}){ edges{ size node{ name } } } } }
    contributionsCollection{ totalCommitContributions totalPullRequestContributions totalIssueContributions
      contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount contributionLevel } } } } } }`;
  const r = await json('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login } }),
  });
  if (r.errors) throw new Error(JSON.stringify(r.errors));
  const u = r.data.user;
  const lv = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
  const days = u.contributionsCollection.contributionCalendar.weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: lv[d.contributionLevel] ?? 0 })));
  const langs = {};
  for (const repo of u.repositories.nodes) for (const e of repo.languages.edges) langs[e.node.name] = (langs[e.node.name] || 0) + e.size;
  return finish({
    login: u.login, name: u.name, since: u.createdAt.slice(0, 4),
    followers: u.followers.totalCount, repos: u.repositories.totalCount,
    stars: u.repositories.nodes.reduce((a, b) => a + b.stargazerCount, 0),
    prs: u.pullRequests.totalCount, issues: u.issues.totalCount,
    commits: u.contributionsCollection.totalCommitContributions,
    total: u.contributionsCollection.contributionCalendar.totalContributions,
    languages: langs, days, source: 'graphql',
  });
}

async function viaPublic(login) {
  const user = await json(`https://api.github.com/users/${login}`);
  const repos = (await json(`https://api.github.com/users/${login}/repos?per_page=100&type=owner`)).filter((r) => !r.fork);
  const langs = {};
  for (const r of repos) {
    try { for (const [k, v] of Object.entries(await json(r.languages_url))) langs[k] = (langs[k] || 0) + v; } catch { /* rate limit: skip */ }
  }
  let prs = null, issues = null;
  try { prs = (await json(`https://api.github.com/search/issues?q=author:${login}+type:pr`)).total_count; } catch {}
  try { issues = (await json(`https://api.github.com/search/issues?q=author:${login}+type:issue`)).total_count; } catch {}
  const html = await (await fetch(`https://github.com/users/${login}/contributions`, { headers: UA })).text();
  const cells = {};
  for (const m of html.matchAll(/<td[^>]*data-date="(\d{4}-\d\d-\d\d)"[^>]*id="([^"]+)"[^>]*data-level="(\d)"/g)) cells[m[2]] = { date: m[1], level: +m[3], count: 0 };
  for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>(\d+) contributions? on/g)) if (cells[m[1]]) cells[m[1]].count = +m[2];
  const days = Object.values(cells).sort((a, b) => a.date.localeCompare(b.date));
  return finish({
    login: user.login, name: user.name, since: user.created_at.slice(0, 4),
    followers: user.followers, repos: repos.length,
    stars: repos.reduce((a, b) => a + b.stargazers_count, 0),
    prs, issues, commits: null,
    total: days.reduce((a, b) => a + b.count, 0),
    languages: langs, days, source: 'public',
  });
}

export async function fetchGitHub(login) {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) {
    try { return await viaGraphQL(login, token); } catch (e) { console.warn('GraphQL failed, falling back:', e.message); }
  }
  return viaPublic(login);
}

const H = () => ({
  Accept: 'application/vnd.github+json',
  ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
});

// Language share (%) across one user's own (non-fork) public repos, by bytes of code.
async function profile(user) {
  const res = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&type=owner`, { headers: H(), cache: 'no-store' });
  const repos = await res.json();
  if (!Array.isArray(repos)) throw new Error(`GitHub: ${repos.message || user}`);
  const total = {};
  await Promise.all(
    repos.filter((r) => !r.fork).map(async (r) => {
      const l = await (await fetch(r.languages_url, { headers: H(), cache: 'no-store' })).json();
      for (const [k, v] of Object.entries(l)) total[k] = (total[k] || 0) + v;
    })
  );
  const sum = Object.values(total).reduce((a, b) => a + b, 0) || 1;
  return Object.fromEntries(Object.entries(total).map(([k, v]) => [k, (v / sum) * 100]));
}

// Mean of the profiles: html 20% + html 10% => 15%. A language missing from a profile counts as 0%.
export async function meanLanguages(users) {
  const ps = await Promise.all(users.filter(Boolean).map(profile));
  if (!ps.length) throw new Error('Enter at least one GitHub username');
  const keys = new Set(ps.flatMap((p) => Object.keys(p)));
  return [...keys]
    .map((k) => [k, Math.round((ps.reduce((a, p) => a + (p[k] || 0), 0) / ps.length) * 10) / 10])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
}

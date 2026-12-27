export function parseGithubRepo(url: string | null) {
    const m = String(url || '').trim().match(/^https?:\/\/(?:www\.)?github\.com\/([^\/]+)\/([^\/#?]+)(?:\/tree\/([^\/#?]+))?/i);
    if (!m)
        return null;
    return { owner: m[1], repo: m[2].replace(/\.git$/, ''), branch: m[3] || '' };
}

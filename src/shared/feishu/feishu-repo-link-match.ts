export type RepoRemoteCandidate = {
  id: string
  gitRemoteIdentity?: { remoteUrl?: string; canonicalKey?: string } | null
}

function normalizeRepoUrl(url: string): string {
  return url
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .replace(/^[^/@]+@/, '')
    .replace(/\/+$/, '')
    .replace(/\.git$/, '')
}

/** Path-only fallback so web URLs match clone remotes regardless of host spelling. */
function repoUrlPath(url: string): string {
  const normalized = normalizeRepoUrl(url)
  const slash = normalized.indexOf('/')
  return slash === -1 ? normalized : normalized.slice(slash)
}

/** Match a Feishu row's 仓库链接 against catalog repo remotes, ignoring protocol and .git suffixes. */
export function findRepoIdByRemoteUrl(
  repos: readonly RepoRemoteCandidate[],
  repoUrl: string
): string | null {
  const wanted = normalizeRepoUrl(repoUrl)
  if (!wanted) {
    return null
  }
  const wantedPath = repoUrlPath(repoUrl)
  for (const repo of repos) {
    const remote = repo.gitRemoteIdentity?.remoteUrl
    if (remote && normalizeRepoUrl(remote) === wanted) {
      return repo.id
    }
  }
  for (const repo of repos) {
    const remote = repo.gitRemoteIdentity?.remoteUrl
    if (remote && repoUrlPath(remote) === wantedPath) {
      return repo.id
    }
  }
  return null
}

import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const query = `
  query Activity($after: String, $firstPage: Boolean!) {
    user(login: "AndrusGerman") {
      contributionsCollection @include(if: $firstPage) {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date count: contributionCount } }
        }
        commits: commitContributionsByRepository(maxRepositories: 100) {
          repository { visibility }
          contributions { totalCount }
        }
      }
      repositories(first: 100, after: $after, visibility: PUBLIC, isFork: false, ownerAffiliations: [OWNER]) {
        pageInfo { hasNextPage endCursor }
        nodes {
          stargazerCount
          languages(first: 100) {
            pageInfo { hasNextPage }
            edges { size node { name } }
          }
        }
      }
    }
  }
`

async function page(after) {
  const body = JSON.stringify({ query, variables: { after, firstPage: !after } })
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN
  let result
  if (token) {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body,
      signal: AbortSignal.timeout(30000),
    })
    if (!response.ok) throw new Error(`GitHub API returned HTTP ${response.status}`)
    result = await response.json()
  } else {
    const output = execFileSync('gh', ['api', 'graphql', '--input', '-'], {
      input: body, encoding: 'utf8', timeout: 30000,
    })
    result = JSON.parse(output)
  }
  assert(!result.errors?.length && result.data?.user, 'Incomplete GitHub GraphQL response')
  return result.data.user
}

function count(value) {
  assert(Number.isSafeInteger(value) && value >= 0, 'Invalid GitHub count')
  return value
}

function publicCount(groups) {
  return groups
    .filter(group => group.repository.visibility === 'PUBLIC')
    .reduce((sum, group) => sum + count(group.contributions.totalCount), 0)
}

function calendarStats(calendar) {
  const weeks = calendar.weeks.map(week => week.contributionDays)
  const days = weeks.flat()
  assert(days.length >= 365 && days.length <= 373, 'Expected a full year of GitHub activity')
  let total = 0
  let currentStreak = 0
  let longestStreak = 0
  let previous
  for (const day of days) {
    const date = Date.parse(day.date)
    assert(Number.isFinite(date) && (!previous || date - previous === 86400000), 'Invalid calendar dates')
    previous = date
    total += count(day.count)
    // An unfinished day with no contributions does not end yesterday's streak.
    if (day.count > 0) currentStreak++
    else if (day !== days.at(-1)) currentStreak = 0
    longestStreak = Math.max(longestStreak, currentStreak)
  }
  assert.equal(total, calendar.totalContributions, 'Incomplete contribution calendar')
  return { weeks, total, currentStreak, longestStreak }
}

export async function getActivity() {
  let after = null
  let activity
  let stars = 0
  let repos = 0
  const sizes = new Map()
  do {
    const { repositories, contributionsCollection } = await page(after)
    activity ??= contributionsCollection
    for (const repo of repositories.nodes) {
      repos++
      stars += count(repo.stargazerCount)
      assert(!repo.languages.pageInfo.hasNextPage, 'Truncated repository languages')
      for (const { node, size } of repo.languages.edges) {
        assert(typeof node.name === 'string' && node.name.length, 'Missing language name')
        sizes.set(node.name, (sizes.get(node.name) || 0) + count(size))
      }
    }
    if (!repositories.pageInfo.hasNextPage) break
    const next = repositories.pageInfo.endCursor
    assert(next && next !== after, 'Missing repository cursor')
    after = next
  } while (after)

  const languages = Array.from(sizes, ([name, bytes]) => ({ name, bytes }))
    .sort((a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name))
  return {
    ...calendarStats(activity.contributionCalendar),
    commits: publicCount(activity.commits),
    stars,
    repos,
    languages,
  }
}

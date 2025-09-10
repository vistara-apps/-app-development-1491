import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Search, User, Star, GitFork, Calendar, MapPin, Link, Loader2 } from 'lucide-react'

const GitHubAnalyzer = () => {
  const { cacheGitHubProfile, githubProfiles } = useApp()
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [profile, setProfile] = useState(null)
  const [repos, setRepos] = useState([])
  const [error, setError] = useState('')

  const analyzeProfile = async () => {
    if (!username.trim()) {
      setError('Please enter a GitHub username')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Check cache first
      const cached = githubProfiles[username]
      if (cached && Date.now() - new Date(cached.cachedAt).getTime() < 3600000) { // 1 hour cache
        setProfile(cached.profile)
        setRepos(cached.repos || [])
        setLoading(false)
        return
      }

      // Fetch profile data
      const profileResponse = await fetch(`https://api.github.com/users/${username}`)
      if (!profileResponse.ok) {
        throw new Error('User not found')
      }
      const profileData = await profileResponse.json()

      // Fetch repositories
      const reposResponse = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=10`)
      const reposData = await reposResponse.json()

      setProfile(profileData)
      setRepos(reposData)

      // Cache the data
      cacheGitHubProfile(username, {
        profile: profileData,
        repos: reposData
      })

    } catch (err) {
      setError(err.message || 'Failed to fetch profile data')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    analyzeProfile()
  }

  const getTalkingPoints = () => {
    if (!profile || !repos) return []

    const points = []

    // Bio-based points
    if (profile.bio) {
      points.push(`Their bio mentions: "${profile.bio}"`)
    }

    // Location-based
    if (profile.location) {
      points.push(`Based in ${profile.location}`)
    }

    // Company-based
    if (profile.company) {
      points.push(`Works at ${profile.company}`)
    }

    // Repository-based points
    const topLanguages = {}
    repos.forEach(repo => {
      if (repo.language) {
        topLanguages[repo.language] = (topLanguages[repo.language] || 0) + 1
      }
    })

    const mostUsedLanguage = Object.keys(topLanguages).sort((a, b) => topLanguages[b] - topLanguages[a])[0]
    if (mostUsedLanguage) {
      points.push(`Primarily codes in ${mostUsedLanguage}`)
    }

    // Recent activity
    const recentRepos = repos.slice(0, 3)
    if (recentRepos.length > 0) {
      points.push(`Recently worked on: ${recentRepos.map(r => r.name).join(', ')}`)
    }

    // Popular repos
    const popularRepos = repos.filter(r => r.stargazers_count > 0).sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 2)
    if (popularRepos.length > 0) {
      points.push(`Notable projects: ${popularRepos.map(r => `${r.name} (${r.stargazers_count} stars)`).join(', ')}`)
    }

    return points
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dark-text mb-2">GitHub Analyzer</h1>
        <p className="text-dark-muted">Analyze a GitHub profile to extract personalized talking points</p>
      </div>

      {/* Search Form */}
      <div className="card">
        <form onSubmit={handleSubmit} className="flex gap-4">
          <div className="flex-1">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter GitHub username (e.g., octocat)"
              className="w-full input"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            Analyze
          </button>
        </form>
        {error && (
          <p className="text-red-400 text-sm mt-2">{error}</p>
        )}
      </div>

      {/* Profile Results */}
      {profile && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="card">
              <div className="text-center">
                <img
                  src={profile.avatar_url}
                  alt={profile.name || profile.login}
                  className="w-24 h-24 rounded-full mx-auto mb-4"
                />
                <h3 className="text-xl font-semibold text-dark-text">{profile.name || profile.login}</h3>
                <p className="text-dark-muted">@{profile.login}</p>
                
                {profile.bio && (
                  <p className="text-dark-text mt-3 text-sm">{profile.bio}</p>
                )}

                <div className="flex justify-center gap-4 mt-4 text-sm">
                  <div className="text-center">
                    <p className="font-semibold text-dark-text">{profile.public_repos}</p>
                    <p className="text-dark-muted">Repos</p>
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-dark-text">{profile.followers}</p>
                    <p className="text-dark-muted">Followers</p>
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-dark-text">{profile.following}</p>
                    <p className="text-dark-muted">Following</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-sm text-dark-muted">
                  {profile.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{profile.location}</span>
                    </div>
                  )}
                  {profile.company && (
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <span>{profile.company}</span>
                    </div>
                  )}
                  {profile.blog && (
                    <div className="flex items-center gap-2">
                      <Link className="w-4 h-4" />
                      <a href={profile.blog} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                        {profile.blog}
                      </a>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {new Date(profile.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Analysis Results */}
          <div className="lg:col-span-2 space-y-6">
            {/* Talking Points */}
            <div className="card">
              <h3 className="text-lg font-semibold text-dark-text mb-4">Talking Points</h3>
              <div className="space-y-2">
                {getTalkingPoints().map((point, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-gray-800 rounded-lg">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-dark-text text-sm">{point}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Repositories */}
            <div className="card">
              <h3 className="text-lg font-semibold text-dark-text mb-4">Recent Repositories</h3>
              <div className="space-y-3">
                {repos.slice(0, 5).map((repo) => (
                  <div key={repo.id} className="p-3 bg-gray-800 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-dark-text">{repo.name}</h4>
                        {repo.description && (
                          <p className="text-sm text-dark-muted mt-1">{repo.description}</p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-xs text-dark-muted">
                          {repo.language && (
                            <span className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                              {repo.language}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3" />
                            {repo.stargazers_count}
                          </span>
                          <span className="flex items-center gap-1">
                            <GitFork className="w-3 h-3" />
                            {repo.forks_count}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GitHubAnalyzer
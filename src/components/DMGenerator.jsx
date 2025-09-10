import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import { MessageSquare, Copy, RefreshCw, Loader2, CheckCircle } from 'lucide-react'
import OpenAI from 'openai'

const DMGenerator = () => {
  const { addGeneratedDM, githubProfiles } = useApp()
  const [username, setUsername] = useState('')
  const [goal, setGoal] = useState('networking')
  const [tone, setTone] = useState('professional')
  const [customPoints, setCustomPoints] = useState('')
  const [generatedDM, setGeneratedDM] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const goals = [
    { value: 'networking', label: 'Networking' },
    { value: 'job_inquiry', label: 'Job Inquiry' },
    { value: 'collaboration', label: 'Collaboration' },
    { value: 'mentorship', label: 'Mentorship' },
    { value: 'feedback', label: 'Feedback Request' }
  ]

  const tones = [
    { value: 'professional', label: 'Professional' },
    { value: 'casual', label: 'Casual' },
    { value: 'friendly', label: 'Friendly' },
    { value: 'enthusiastic', label: 'Enthusiastic' }
  ]

  const generateDM = async () => {
    if (!username.trim()) {
      setError('Please enter a GitHub username')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Get cached profile data
      const profileData = githubProfiles[username]
      if (!profileData) {
        setError('Profile not found. Please analyze the GitHub profile first.')
        setLoading(false)
        return
      }

      const { profile, repos } = profileData

      // Prepare context for AI
      const context = {
        name: profile.name || profile.login,
        bio: profile.bio,
        location: profile.location,
        company: profile.company,
        recentRepos: repos?.slice(0, 3).map(r => ({ name: r.name, description: r.description, language: r.language })),
        topLanguages: repos?.reduce((acc, repo) => {
          if (repo.language) {
            acc[repo.language] = (acc[repo.language] || 0) + 1
          }
          return acc
        }, {})
      }

      // Initialize OpenAI (using placeholder - you'll need to add your API key)
      const openai = new OpenAI({
        apiKey: process.env.VITE_OPENAI_API_KEY || 'your-api-key-here',
        baseURL: "https://openrouter.ai/api/v1",
        dangerouslyAllowBrowser: true,
      })

      const prompt = `Generate a personalized ${tone} DM for ${goal} purposes to a GitHub user with the following profile:

Name: ${context.name}
Bio: ${context.bio || 'No bio available'}
Location: ${context.location || 'Not specified'}
Company: ${context.company || 'Not specified'}
Recent repositories: ${context.recentRepos?.map(r => `${r.name} (${r.language || 'Unknown language'})`).join(', ') || 'None'}

${customPoints ? `Additional talking points: ${customPoints}` : ''}

Requirements:
- Keep it under 280 characters (Twitter DM length)
- Be genuine and specific to their work
- Include a clear call-to-action
- Make it ${tone} in tone
- Focus on ${goal.replace('_', ' ')}

Generate only the DM text, no additional formatting or explanations.`

      const completion = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 150,
        temperature: 0.7,
      })

      const dmText = completion.choices[0].message.content.trim()
      setGeneratedDM(dmText)

      // Save to history
      addGeneratedDM({
        targetGithubUsername: username,
        goal,
        tone,
        generatedText: dmText,
        customPoints
      })

    } catch (err) {
      console.error('Error generating DM:', err)
      setError('Failed to generate DM. Please check your API key and try again.')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedDM)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    generateDM()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dark-text mb-2">DM Generator</h1>
        <p className="text-dark-muted">Generate personalized outreach messages based on GitHub analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="card">
          <h3 className="text-lg font-semibold text-dark-text mb-4">DM Configuration</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                GitHub Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g., octocat"
                className="w-full input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                Goal
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full input"
              >
                {goals.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                Tone
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full input"
              >
                {tones.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                Custom Talking Points (Optional)
              </label>
              <textarea
                value={customPoints}
                onChange={(e) => setCustomPoints(e.target.value)}
                placeholder="Add any specific points you want to mention..."
                rows={3}
                className="w-full input resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <MessageSquare className="w-4 h-4" />
              )}
              Generate DM
            </button>
          </form>

          {error && (
            <p className="text-red-400 text-sm mt-4">{error}</p>
          )}
        </div>

        {/* Generated DM */}
        <div className="card">
          <h3 className="text-lg font-semibold text-dark-text mb-4">Generated DM</h3>
          
          {generatedDM ? (
            <div className="space-y-4">
              <div className="p-4 bg-gray-800 rounded-lg border border-gray-600">
                <p className="text-dark-text whitespace-pre-wrap">{generatedDM}</p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={copyToClipboard}
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  {copied ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copied ? 'Copied!' : 'Copy to Clipboard'}
                </button>
                
                <button
                  onClick={generateDM}
                  disabled={loading}
                  className="btn-secondary flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Regenerate
                </button>
              </div>

              <div className="text-sm text-dark-muted">
                <p>Character count: {generatedDM.length}/280</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-dark-muted mx-auto mb-3" />
              <p className="text-dark-muted">Generated DM will appear here</p>
              <p className="text-sm text-dark-muted mt-1">Fill out the form and click "Generate DM"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DMGenerator
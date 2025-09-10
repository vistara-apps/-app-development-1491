import React, { createContext, useContext, useState, useEffect } from 'react'

const AppContext = createContext()

export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [generatedDMs, setGeneratedDMs] = useState([])
  const [snippets, setSnippets] = useState([])
  const [githubProfiles, setGithubProfiles] = useState({})

  // Load data from localStorage on mount
  useEffect(() => {
    const savedDMs = localStorage.getItem('profilepic-dms')
    const savedSnippets = localStorage.getItem('profilepic-snippets')
    const savedProfiles = localStorage.getItem('profilepic-profiles')

    if (savedDMs) {
      setGeneratedDMs(JSON.parse(savedDMs))
    }
    if (savedSnippets) {
      setSnippets(JSON.parse(savedSnippets))
    }
    if (savedProfiles) {
      setGithubProfiles(JSON.parse(savedProfiles))
    }
  }, [])

  // Save data to localStorage when state changes
  useEffect(() => {
    localStorage.setItem('profilepic-dms', JSON.stringify(generatedDMs))
  }, [generatedDMs])

  useEffect(() => {
    localStorage.setItem('profilepic-snippets', JSON.stringify(snippets))
  }, [snippets])

  useEffect(() => {
    localStorage.setItem('profilepic-profiles', JSON.stringify(githubProfiles))
  }, [githubProfiles])

  const addGeneratedDM = (dm) => {
    const newDM = {
      ...dm,
      dmId: Date.now().toString(),
      createdAt: new Date().toISOString(),
      status: 'draft'
    }
    setGeneratedDMs(prev => [newDM, ...prev])
    return newDM
  }

  const addSnippet = (snippet) => {
    const newSnippet = {
      ...snippet,
      snippetId: Date.now().toString(),
      createdAt: new Date().toISOString()
    }
    setSnippets(prev => [newSnippet, ...prev])
    return newSnippet
  }

  const deleteSnippet = (snippetId) => {
    setSnippets(prev => prev.filter(s => s.snippetId !== snippetId))
  }

  const cacheGitHubProfile = (username, profileData) => {
    setGithubProfiles(prev => ({
      ...prev,
      [username]: {
        ...profileData,
        cachedAt: new Date().toISOString()
      }
    }))
  }

  const value = {
    user,
    setUser,
    generatedDMs,
    addGeneratedDM,
    snippets,
    addSnippet,
    deleteSnippet,
    githubProfiles,
    cacheGitHubProfile
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}
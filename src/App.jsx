import React, { useState } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import GitHubAnalyzer from './components/GitHubAnalyzer'
import DMGenerator from './components/DMGenerator'
import SnippetLibrary from './components/SnippetLibrary'
import { AppProvider } from './context/AppContext'

function App() {
  const [activeView, setActiveView] = useState('dashboard')

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />
      case 'analyzer':
        return <GitHubAnalyzer />
      case 'generator':
        return <DMGenerator />
      case 'snippets':
        return <SnippetLibrary />
      default:
        return <Dashboard />
    }
  }

  return (
    <AppProvider>
      <div className="min-h-screen bg-dark-bg flex">
        <Sidebar activeView={activeView} setActiveView={setActiveView} />
        <main className="flex-1 p-6 ml-64">
          <div className="max-w-7xl mx-auto">
            {renderActiveView()}
          </div>
        </main>
      </div>
    </AppProvider>
  )
}

export default App
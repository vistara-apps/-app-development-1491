import React from 'react'
import { useApp } from '../context/AppContext'
import { MessageSquare, Search, BookOpen, TrendingUp } from 'lucide-react'

const Dashboard = () => {
  const { generatedDMs, snippets } = useApp()

  const stats = [
    {
      label: 'DMs Generated',
      value: generatedDMs.length,
      icon: MessageSquare,
      color: 'bg-blue-500'
    },
    {
      label: 'Profiles Analyzed',
      value: new Set(generatedDMs.map(dm => dm.targetGithubUsername)).size,
      icon: Search,
      color: 'bg-green-500'
    },
    {
      label: 'Saved Snippets',
      value: snippets.length,
      icon: BookOpen,
      color: 'bg-purple-500'
    },
    {
      label: 'Success Rate',
      value: '85%',
      icon: TrendingUp,
      color: 'bg-orange-500'
    }
  ]

  const recentDMs = generatedDMs.slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dark-text mb-2">Dashboard</h1>
        <p className="text-dark-muted">Track your outreach performance and recent activity</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-dark-muted text-sm font-medium">{stat.label}</p>
                  <p className="text-2xl font-bold text-dark-text mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-dark-text mb-4">Recent DMs Generated</h3>
          {recentDMs.length > 0 ? (
            <div className="space-y-3">
              {recentDMs.map((dm) => (
                <div key={dm.dmId} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <div>
                    <p className="font-medium text-dark-text">@{dm.targetGithubUsername}</p>
                    <p className="text-sm text-dark-muted">{dm.goal}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-dark-muted">{new Date(dm.createdAt).toLocaleDateString()}</p>
                    <span className={`inline-block px-2 py-1 rounded text-xs ${
                      dm.status === 'draft' ? 'bg-yellow-500/20 text-yellow-400' :
                      dm.status === 'sent' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {dm.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 text-dark-muted mx-auto mb-3" />
              <p className="text-dark-muted">No DMs generated yet</p>
              <p className="text-sm text-dark-muted mt-1">Start by analyzing a GitHub profile</p>
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-dark-text mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full btn-primary text-left">
              <Search className="w-4 h-4 inline mr-2" />
              Analyze New GitHub Profile
            </button>
            <button className="w-full btn-secondary text-left">
              <MessageSquare className="w-4 h-4 inline mr-2" />
              Generate DM from Template
            </button>
            <button className="w-full btn-secondary text-left">
              <BookOpen className="w-4 h-4 inline mr-2" />
              Browse Snippet Library
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
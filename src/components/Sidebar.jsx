import React from 'react'
import { 
  LayoutDashboard, 
  Search, 
  MessageSquare, 
  BookOpen, 
  Settings,
  Zap
} from 'lucide-react'

const Sidebar = ({ activeView, setActiveView }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analyzer', label: 'GitHub Analyzer', icon: Search },
    { id: 'generator', label: 'DM Generator', icon: MessageSquare },
    { id: 'snippets', label: 'Snippet Library', icon: BookOpen },
    { id: 'settings', label: 'Settings', icon: Settings }
  ]

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-dark-surface border-r border-gray-700 p-6 z-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-xl font-bold text-dark-text">ProfilePic AI</h1>
      </div>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeView === item.id
                  ? 'bg-primary text-white'
                  : 'text-dark-muted hover:text-dark-text hover:bg-gray-700'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="absolute bottom-6 left-6 right-6">
        <div className="bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg p-4 text-white">
          <h3 className="font-semibold mb-1">Upgrade to Pro</h3>
          <p className="text-sm opacity-90 mb-3">Unlimited DM generations</p>
          <button className="w-full bg-white text-purple-600 py-2 rounded-md font-medium text-sm hover:bg-gray-100 transition-colors">
            Upgrade Now
          </button>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
import { format, formatDistanceToNow } from 'date-fns'
import { Heart, MessageCircle, Calendar } from 'lucide-react'
import { Activity } from '../types'

interface FriendActivityProps {
  activity: Activity
}

const FriendActivity: React.FC<FriendActivityProps> = ({ activity }) => {
  const getMoodColor = (mood: string) => {
    const colors = {
      '😢': 'text-red-500',
      '😐': 'text-yellow-500',
      '😊': 'text-green-500',
      '🤩': 'text-purple-500',
    }
    return colors[mood as keyof typeof colors] || 'text-gray-500'
  }

  const getCategoryIcon = (category: string) => {
    const icons = {
      health: '🏥',
      fitness: '💪',
      learning: '📚',
      productivity: '⚡',
      mindfulness: '🧘',
      social: '👥',
      other: '📝',
    }
    return icons[category as keyof typeof icons] || '📝'
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start space-x-3">
        {/* User Avatar */}
        <div className="flex-shrink-0">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            {activity.user.avatar ? (
              <img
                src={activity.user.avatar}
                alt={activity.user.username}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <span className="text-sm font-medium text-primary-600">
                {activity.user.firstName?.[0]}{activity.user.lastName?.[0]}
              </span>
            )}
          </div>
        </div>

        {/* Activity Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <span className="font-medium text-gray-900">
              {activity.user.firstName} {activity.user.lastName}
            </span>
            <span className="text-sm text-gray-500">@</span>
            <span className="text-sm text-gray-500">{activity.user.username}</span>
            <span className="text-sm text-gray-400">•</span>
            <span className="text-sm text-gray-400">
              {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
            </span>
          </div>

          <div className="flex items-center space-x-2 mb-2">
            <span className="text-lg">{getCategoryIcon(activity.habit.category)}</span>
            <span className="font-medium text-gray-900">completed</span>
            <span 
              className="px-2 py-1 rounded-full text-xs font-medium"
              style={{ 
                backgroundColor: `${activity.habit.color}20`,
                color: activity.habit.color 
              }}
            >
              {activity.habit.title}
            </span>
            <span className={`text-lg ${getMoodColor(activity.mood)}`}>
              {activity.mood}
            </span>
          </div>

          {activity.notes && (
            <p className="text-sm text-gray-600 mb-2">{activity.notes}</p>
          )}

          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span className="flex items-center space-x-1">
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(activity.date), 'MMM d, yyyy')}</span>
            </span>
            <span className="capitalize">{activity.habit.category}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button className="p-2 text-gray-400 hover:text-red-500 transition-colors">
            <Heart className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-primary-600 transition-colors">
            <MessageCircle className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default FriendActivity

import { useEffect, useState } from 'react'
import { friendsAPI } from '../services/api'
import { Activity } from '../types'
import FriendActivity from '../components/FriendActivity'

const FriendsFeed = () => {
  const [activities, setActivities] = useState<Activity[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadActivities = async () => {
    setIsLoading(true)
    try {
      const res = await friendsAPI.getFriendsActivity(1, 20)
      setActivities(res.data.activities || [])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadActivities()
  }, [])

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Friends Activity</h1>
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : activities.length === 0 ? (
        <div className="card text-center">
          <p className="text-gray-600">No activity yet. Follow some friends to see their check-ins.</p>
        </div>
      ) : (
        activities.map(activity => (
          <FriendActivity key={activity._id} activity={activity} />
        ))
      )}
    </div>
  )
}

export default FriendsFeed



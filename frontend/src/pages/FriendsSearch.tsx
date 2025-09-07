import { useEffect, useState } from 'react'
import { friendsAPI } from '../services/api'
import { User } from '../types'
import { useAuth } from '../context/AuthContext'

const FriendsSearch = () => {
  const [query, setQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<(User & { isFollowing?: boolean })[]>([])
  const { user } = useAuth()

  const search = async () => {
    if (query.trim().length < 2) return
    setIsLoading(true)
    try {
      const res = await friendsAPI.searchUsers(query)
      setResults(res.data.users || [])
    } finally {
      setIsLoading(false)
    }
  }

  const onFollow = async (userId: string) => {
    await friendsAPI.followUser(userId)
    await search()
  }

  const onUnfollow = async (userId: string) => {
    await friendsAPI.unfollowUser(userId)
    await search()
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Find Friends</h1>

      <div className="flex gap-2 mb-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
          className="input flex-1"
          placeholder="Search by username or name"
        />
        <button onClick={search} className="btn btn-primary">Search</button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((u) => (
            <div key={u._id} className="bg-white border rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-primary-600 font-medium">
                    {u.firstName?.[0]}{u.lastName?.[0]}
                  </span>
                </div>
                <div>
                  <div className="font-medium text-gray-900">{u.firstName} {u.lastName}</div>
                  <div className="text-sm text-gray-500">@{u.username}</div>
                </div>
              </div>

              {u._id !== user?._id && (
                u.isFollowing ? (
                  <button className="btn btn-secondary" onClick={() => onUnfollow(u._id)}>
                    Unfollow
                  </button>
                ) : (
                  <button className="btn btn-primary" onClick={() => onFollow(u._id)}>
                    Follow
                  </button>
                )
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default FriendsSearch



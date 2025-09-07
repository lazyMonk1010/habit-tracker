export interface User {
  _id: string
  username: string
  email: string
  firstName: string
  lastName: string
  avatar: string
  bio: string
  followers: number
  following: number
  isPublic: boolean
  createdAt: string
}

export interface Habit {
  _id: string
  user: string | User
  title: string
  description: string
  category: 'health' | 'fitness' | 'learning' | 'productivity' | 'mindfulness' | 'social' | 'other'
  frequency: 'daily' | 'weekly'
  targetDays: string[]
  color: string
  icon: string
  isActive: boolean
  startDate: string
  endDate?: string
  currentStreak: number
  longestStreak: number
  totalCompletions: number
  isPublic: boolean
  createdAt: string
  updatedAt: string
}

export interface Checkin {
  _id: string
  user: string | User
  habit: string | Habit
  date: string
  completed: boolean
  notes: string
  mood: '😢' | '😐' | '😊' | '🤩'
  createdAt: string
  updatedAt: string
}

export interface Follow {
  _id: string
  follower: string | User
  following: string | User
  createdAt: string
}

export interface Activity {
  _id: string
  type: 'checkin'
  user: User
  habit: Habit
  date: string
  mood: string
  notes: string
  createdAt: string
}

export interface HabitStats {
  habit: {
    _id: string
    title: string
    currentStreak: number
    longestStreak: number
    totalCompletions: number
  }
  stats: {
    completionRate: number
    completedDays: number
    totalDays: number
    recentCheckins: Checkin[]
  }
}

export interface ApiResponse<T> {
  message?: string
  data?: T
  errors?: any[]
}

export interface PaginationResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
  }
}

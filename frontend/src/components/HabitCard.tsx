import { useState } from 'react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { 
  Edit, 
  Trash2, 
  TrendingUp,
  Flame,
  CheckCircle2,
  Circle
} from 'lucide-react'
import { Habit } from '../types'
import { habitsAPI, checkinsAPI } from '../services/api'
import toast from 'react-hot-toast'

interface HabitCardProps {
  habit: Habit
  onUpdate: () => void
  onDelete: () => void
  showActions?: boolean
}

const HabitCard: React.FC<HabitCardProps> = ({ 
  habit, 
  onUpdate, 
  onDelete, 
  showActions = true 
}) => {
  const [isCompleting, setIsCompleting] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)

  const handleToggleCompletion = async () => {
    if (isCompleting) return

    setIsCompleting(true)
    try {
      const today = new Date().toISOString().split('T')[0]
      await checkinsAPI.createOrUpdateCheckin({
        habitId: habit._id,
        date: today,
        completed: !isCompleted,
        notes: '',
        mood: '😊'
      })
      
      setIsCompleted(!isCompleted)
      onUpdate()
      toast.success(isCompleted ? 'Habit unchecked' : 'Habit completed! 🎉')
    } catch (error) {
      toast.error('Failed to update habit')
    } finally {
      setIsCompleting(false)
    }
  }

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this habit?')) {
      try {
        await habitsAPI.deleteHabit(habit._id)
        onDelete()
        toast.success('Habit deleted successfully')
      } catch (error) {
        toast.error('Failed to delete habit')
      }
    }
  }

  const getStreakColor = (streak: number) => {
    if (streak >= 7) return 'streak-fire'
    if (streak >= 3) return 'streak-success'
    return 'bg-gray-100 text-gray-800'
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      health: 'bg-green-100 text-green-800',
      fitness: 'bg-blue-100 text-blue-800',
      learning: 'bg-purple-100 text-purple-800',
      productivity: 'bg-yellow-100 text-yellow-800',
      mindfulness: 'bg-pink-100 text-pink-800',
      social: 'bg-indigo-100 text-indigo-800',
      other: 'bg-gray-100 text-gray-800',
    }
    return colors[category as keyof typeof colors] || colors.other
  }

  return (
    <div className="habit-card">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-lg"
            style={{ backgroundColor: habit.color }}
          >
            {habit.icon}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{habit.title}</h3>
            <p className="text-sm text-gray-500 capitalize">{habit.category}</p>
          </div>
        </div>
        
        {showActions && (
          <div className="flex items-center space-x-2">
            <Link
              to={`/habits/${habit._id}/edit`}
              className="p-1 text-gray-400 hover:text-primary-600 transition-colors"
              title="Edit habit"
            >
              <Edit className="h-4 w-4" />
            </Link>
            <button
              onClick={handleDelete}
              className="p-1 text-gray-400 hover:text-danger-600 transition-colors"
              title="Delete habit"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {habit.description && (
        <p className="text-sm text-gray-600 mb-3">{habit.description}</p>
      )}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Flame className="h-4 w-4 text-orange-500" />
            <span className={`streak-badge ${getStreakColor(habit.currentStreak)}`}>
              {habit.currentStreak} day streak
            </span>
          </div>
          
          <div className="flex items-center space-x-1">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <span className="text-sm text-gray-600">
              Best: {habit.longestStreak}
            </span>
          </div>
        </div>

        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(habit.category)}`}>
          {habit.frequency}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button
            onClick={handleToggleCompletion}
            disabled={isCompleting}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isCompleted
                ? 'bg-success-100 text-success-700 hover:bg-success-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            } ${isCompleting ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <Circle className="h-4 w-4" />
            )}
            <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
          </button>
        </div>

        <div className="text-right">
          <p className="text-xs text-gray-500">
            Started {format(new Date(habit.startDate), 'MMM d, yyyy')}
          </p>
          <p className="text-xs text-gray-500">
            {habit.totalCompletions} completions
          </p>
        </div>
      </div>
    </div>
  )
}

export default HabitCard

import { useEffect, useState } from 'react'
import { habitsAPI } from '../services/api'
import { Habit } from '../types'
import HabitCard from '../components/HabitCard'
import { Link } from 'react-router-dom'

const Dashboard = () => {
  const [habits, setHabits] = useState<Habit[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadHabits = async () => {
    setIsLoading(true)
    try {
      const res = await habitsAPI.getHabits(true)
      setHabits(res.data.habits || [])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadHabits()
  }, [])

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Your Habits</h1>
        <Link
          to="/habits/new"
          className="btn btn-primary"
        >
          Create Habit
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : habits.length === 0 ? (
        <div className="card text-center">
          <p className="text-gray-600">No habits yet. Create your first habit!</p>
          <div className="mt-4">
            <Link to="/habits/new" className="btn btn-primary">Get Started</Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {habits.map(habit => (
            <HabitCard
              key={habit._id}
              habit={habit}
              onUpdate={loadHabits}
              onDelete={loadHabits}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default Dashboard



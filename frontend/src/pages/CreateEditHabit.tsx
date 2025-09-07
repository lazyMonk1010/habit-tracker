import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { habitsAPI } from '../services/api'
import toast from 'react-hot-toast'

interface HabitFormData {
  title: string
  description?: string
  category: 'health' | 'fitness' | 'learning' | 'productivity' | 'mindfulness' | 'social' | 'other'
  frequency: 'daily' | 'weekly'
  targetDays: string[]
  color: string
  icon: string
  isPublic: boolean
}

const defaultColors = ['#3B82F6', '#22C55E', '#EF4444', '#F59E0B', '#8B5CF6', '#06B6D4']
const defaultIcons = ['✅', '🔥', '📚', '🏃', '🧘', '⏰', '💧', '🍎']

const CreateEditHabit = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<HabitFormData>({
    defaultValues: {
      title: '',
      description: '',
      category: 'other',
      frequency: 'daily',
      targetDays: ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'],
      color: '#3B82F6',
      icon: '✅',
      isPublic: false,
    },
  })

  useEffect(() => {
    const loadHabit = async () => {
      if (!isEdit) return
      setIsLoading(true)
      try {
        const res = await habitsAPI.getHabit(id as string)
        const habit = res.data.habit
        setValue('title', habit.title)
        setValue('description', habit.description)
        setValue('category', habit.category)
        setValue('frequency', habit.frequency)
        setValue('targetDays', habit.targetDays)
        setValue('color', habit.color)
        setValue('icon', habit.icon)
        setValue('isPublic', habit.isPublic)
      } finally {
        setIsLoading(false)
      }
    }
    loadHabit()
  }, [id, isEdit, setValue])

  const onSubmit = async (data: HabitFormData) => {
    setIsLoading(true)
    try {
      if (isEdit) {
        await habitsAPI.updateHabit(id as string, data)
        toast.success('Habit updated')
      } else {
        await habitsAPI.createHabit(data)
        toast.success('Habit created')
      }
      navigate('/dashboard')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save habit')
    } finally {
      setIsLoading(false)
    }
  }

  const selectedColor = watch('color')
  const selectedIcon = watch('icon')

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEdit ? 'Edit Habit' : 'Create Habit'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 card">
        <div>
          <label className="block text-sm font-medium text-gray-700">Title</label>
          <input
            {...register('title', { required: 'Title is required' })}
            className={`input mt-1 ${errors.title ? 'border-danger-500' : ''}`}
            placeholder="e.g., Drink Water"
          />
          {errors.title && (
            <p className="mt-1 text-sm text-danger-600">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            {...register('description')}
            className="input mt-1"
            rows={3}
            placeholder="Optional description"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Category</label>
            <select {...register('category')} className="input mt-1">
              {['health','fitness','learning','productivity','mindfulness','social','other'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Frequency</label>
            <select {...register('frequency')} className="input mt-1">
              <option value="daily">daily</option>
              <option value="weekly">weekly</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Target days</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
            {['monday','tuesday','wednesday','thursday','friday','saturday','sunday'].map(day => (
              <label key={day} className="flex items-center space-x-2 bg-gray-50 border rounded-lg px-3 py-2">
                <input
                  type="checkbox"
                  value={day}
                  {...register('targetDays')}
                />
                <span className="capitalize text-sm">{day}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Color</label>
          <div className="flex items-center gap-2 mt-2">
            {defaultColors.map(color => (
              <button
                key={color}
                type="button"
                onClick={() => setValue('color', color)}
                className={`h-8 w-8 rounded-full border-2 ${selectedColor === color ? 'border-gray-900' : 'border-transparent'}`}
                style={{ backgroundColor: color }}
                aria-label={`Select color ${color}`}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Icon</label>
          <div className="flex items-center gap-2 mt-2">
            {defaultIcons.map(icon => (
              <button
                key={icon}
                type="button"
                onClick={() => setValue('icon', icon)}
                className={`h-8 w-8 rounded-lg border ${selectedIcon === icon ? 'border-gray-900' : 'border-gray-200'} bg-white flex items-center justify-center`}
              >
                <span>{icon}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center">
          <input type="checkbox" id="isPublic" {...register('isPublic')} className="mr-2" />
          <label htmlFor="isPublic" className="text-sm text-gray-700">Make this habit public</label>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full"
          >
            {isLoading ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Habit'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateEditHabit



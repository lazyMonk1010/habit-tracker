import { useForm } from 'react-hook-form'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

interface ProfileFormData {
  firstName?: string
  lastName?: string
  bio?: string
  isPublic?: boolean
}

const Profile = () => {
  const { user, updateProfile } = useAuth()
  const { register, handleSubmit } = useForm<ProfileFormData>({
    defaultValues: {
      firstName: user?.firstName,
      lastName: user?.lastName,
      bio: user?.bio,
      isPublic: user?.isPublic,
    }
  })

  const onSubmit = async (data: ProfileFormData) => {
    try {
      await updateProfile(data)
      toast.success('Profile updated')
    } catch (error: any) {
      toast.error('Update failed')
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 card">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">First name</label>
            <input {...register('firstName')} className="input mt-1" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Last name</label>
            <input {...register('lastName')} className="input mt-1" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Bio</label>
          <textarea {...register('bio')} className="input mt-1" rows={3} />
        </div>

        <div className="flex items-center">
          <input id="isPublic" type="checkbox" {...register('isPublic')} className="mr-2" />
          <label htmlFor="isPublic" className="text-sm text-gray-700">Public profile</label>
        </div>

        <div>
          <button type="submit" className="btn btn-primary w-full">Save</button>
        </div>
      </form>
    </div>
  )
}

export default Profile



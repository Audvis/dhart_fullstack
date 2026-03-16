import UserProfile from '@/src/modules/auth/components/UserProfile';

export default function ProfilePage() {
  return (
    <div className="min-h-[calc(100vh-200px)] py-12 px-4 sm:px-6 lg:px-8">
      <UserProfile />
    </div>
  );
}

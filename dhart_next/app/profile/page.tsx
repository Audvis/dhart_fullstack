import UserProfile from '@/src/modules/auth/components/UserProfile';
import PointsSummary from '@/src/modules/economy/components/PointsSummary';

export default function ProfilePage() {
  return (
    <div className="min-h-[calc(100vh-200px)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <UserProfile />
        <PointsSummary />
      </div>
    </div>
  );
}

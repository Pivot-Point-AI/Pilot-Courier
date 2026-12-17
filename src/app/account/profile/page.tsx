import { redirect } from 'next/navigation';

// The account details live on /account/payment (same as netParcel's Account / Payment page).
export default function ProfilePage() {
  redirect('/account/payment');
}

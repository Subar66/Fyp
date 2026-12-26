import { Card } from '../components/ui.jsx';

// Sprint numbers follow the sprint plan.
const INFO = {
  rank: ['Rank', 'Match entry, opponent confirmation and leaderboards (Sprints 3-4)'],
  play: ['Play', 'Player search, challenges and open games (Sprint 4)'],
  book: ['Book', 'Venues, court slots, booking and cancellation (Sprints 4-5)'],
  shop: ['Shop', 'Catalogue, cart, simulated checkout and orders (Sprints 5-6)'],
  talk: ['Talk', 'Communities, posts, comments and reactions (Sprints 6-7)'],
  admin: ['Admin', 'Users, disputes, moderation and analytics (Sprints 7-8)'],
  manageVenue: ['My venue', 'Manage your venues and court slots (Sprint 4)'],
  manageShop: ['My shop', 'Manage your products and orders (Sprints 5-6)'],
};

export default function ModulePage({ module }) {
  const [title, plan] = INFO[module];
  return (
    <Card>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2">Not built yet.</p>
      <p className="mt-1 text-sm text-slate-600">{plan}</p>
    </Card>
  );
}

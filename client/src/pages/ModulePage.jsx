const INFO = {
  rank: ['Rank', 'Verified match recording, ranking engine, leaderboards (Sprints 2-3)'],
  play: ['Play', 'Player search, challenges, open games (Sprint 3)'],
  book: ['Book', 'Venues, court slots, booking and cancellation (Sprints 3-4)'],
  shop: ['Shop', 'Catalogue, cart, simulated checkout, orders (Sprint 4)'],
  talk: ['Talk', 'Communities, posts, comments, reactions (Sprints 4-5)'],
  admin: ['Admin', 'Users, disputes, moderation, analytics (Sprint 5)'],
};

export default function ModulePage({ module }) {
  const [title, plan] = INFO[module];
  return (
    <div className="rounded-lg border border-dashed bg-white p-8 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-slate-600">Not built yet.</p>
      <p className="mt-1 text-sm text-slate-500">{plan}</p>
    </div>
  );
}

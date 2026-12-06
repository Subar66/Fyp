import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import ModulePage from './pages/ModulePage.jsx';

const MODULES = ['rank', 'play', 'book', 'shop', 'talk', 'admin'];

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        {MODULES.map((m) => (
          <Route key={m} path={m} element={<ModulePage module={m} />} />
        ))}
        <Route path="*" element={<p>Page not found.</p>} />
      </Route>
    </Routes>
  );
}

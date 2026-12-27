import { Route, Routes } from 'react-router-dom';
import RequireRole from './auth/RequireRole.jsx';
import Layout from './components/Layout.jsx';
import Account from './pages/Account.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import ModulePage from './pages/ModulePage.jsx';
import Register from './pages/Register.jsx';
import StyleGuide from './pages/StyleGuide.jsx';

const PUBLIC_MODULES = ['rank', 'play', 'book', 'shop', 'talk'];

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="style-guide" element={<StyleGuide />} />
        {PUBLIC_MODULES.map((m) => (
          <Route key={m} path={m} element={<ModulePage module={m} />} />
        ))}
        <Route element={<RequireRole />}>
          <Route path="account" element={<Account />} />
        </Route>
        <Route element={<RequireRole role="venue_manager" />}>
          <Route path="manage/venue" element={<ModulePage module="manageVenue" />} />
        </Route>
        <Route element={<RequireRole role="seller" />}>
          <Route path="manage/shop" element={<ModulePage module="manageShop" />} />
        </Route>
        <Route element={<RequireRole role="admin" />}>
          <Route path="admin" element={<ModulePage module="admin" />} />
        </Route>
        <Route path="*" element={<p>Page not found.</p>} />
      </Route>
    </Routes>
  );
}


import { Routes, Route } from "react-router-dom";

import NavBar from "./components/NavBar";
import FashionHero from "./components/FashionHero";
import NewArrivals from "./components/NewArrivals";
import Footer from "./components/Footer";
import Categories from "./components/Categories";
import Login from "./pages/auth/Login";
import Profile from "./pages/customer/Profile";

function HomePage() {
  return (
    <>
      <NavBar />
      <FashionHero />

      <div id="shop">
        <NewArrivals />
      </div>

      <Categories />
      <Footer />
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route
        path="/login"
        element={<Login/>}
      />

      <Route
        path="/admin/dashboard"
        element={<div>Admin Dashboard</div>}
      />

      <Route
        path="/profile"
        element={<Profile />}
      />
    </Routes>
  );
}

export default App;

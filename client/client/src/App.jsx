import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Header from './components/Header';
import Footer from './components/Footer';
import Hero from './components/Hero';

import Login from './pages/Login';
import Register from './pages/Register';
import About from './pages/About';
import Contact from './pages/Contact';
import Profile from './pages/Profile';
import Applications from './pages/Applications';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Jobs from './pages/Jobs';
import PostJob from './pages/PostJob';
import ApplyJob from './pages/ApplyJob';

import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthProvider';
import './App.css';

function Layout({ children }) {
  return (
    <div className="App">
      <Header />
      {children}
      <Footer />
    </div>
  );
}

function Home() {
  return (
    <Layout>
      <Hero />
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>

          {/* Home */}
          <Route path="/" element={<Home />} />

          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Pages */}
          <Route path="/about" element={<Layout><About /></Layout>} />
          <Route path="/contact" element={<Layout><Contact /></Layout>} />
          <Route path="/jobs" element={<Layout><Jobs /></Layout>} />

          {/* Protected Pages */}
          <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
          <Route path="/applications" element={<ProtectedRoute><Layout><Applications /></Layout></ProtectedRoute>} />
          <Route path="/post-job" element={<ProtectedRoute><Layout><PostJob /></Layout></ProtectedRoute>} />
          <Route path="/apply/:jobId" element={<ProtectedRoute><Layout><ApplyJob /></Layout></ProtectedRoute>} />

          {/* Footer Pages */}
          <Route path="/privacy" element={<Layout><Privacy /></Layout>} />
          <Route path="/terms" element={<Layout><Terms /></Layout>} />

        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
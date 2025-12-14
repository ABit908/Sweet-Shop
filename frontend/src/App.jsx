import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Auth/Login'; 
import Register from './pages/Auth/Register'; 
import Dashboard from './pages/Dashboard/Dashboard'; 
import Header from './components/Header/Header';
import { useAuth } from './context/AuthContext';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Loading application...</div>; 

  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <Header />
      <main className="container" style={{ flexGrow: 1, padding: '20px' }}>
        <Routes>
          
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          
          <Route path="/" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />
          
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
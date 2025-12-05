import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import IntakeForm from './pages/IntakeForm';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background py-8">
        <Routes>
          <Route path="/" element={<IntakeForm />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

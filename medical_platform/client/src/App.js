import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import RecordList from './components/RecordList';
import RecordDetail from './components/RecordDetail';
import SampleList from './components/SampleList';
import SampleDetail from './components/SampleDetail';
import CreateRecord from './components/CreateRecord';
import CreateSample from './components/CreateSample';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';

function App() {
  return (
    <Router>
      <nav className="navbar navbar-expand-lg navbar-light bg-light">
        <Link className="navbar-brand" to="/">Medical Platform</Link>
        <div className="collapse navbar-collapse">
          <ul className="navbar-nav mr-auto">
            <li className="nav-item"><Link className="nav-link" to="/records">Records</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/samples">Samples</Link></li>
          </ul>
        </div>
      </nav>
      <div className="container mt-4">
        <Routes>
          <Route path="/records" element={<RecordList />} />
          <Route path="/records/:id" element={<RecordDetail />} />
          <Route path="/samples" element={<SampleList />} />
          <Route path="/samples/:id" element={<SampleDetail />} />
          <Route path="/create-record" element={<CreateRecord />} />
          <Route path="/create-sample" element={<CreateSample />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
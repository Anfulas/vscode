import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function CreateSample() {
  const [sampleId, setSampleId] = useState('');
  const [location, setLocation] = useState('');
  const [recordId, setRecordId] = useState('');
  const [records, setRecords] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:5000/api/records')
      .then(res => setRecords(res.data));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post('http://localhost:5000/api/samples', { sampleId, location, recordId })
      .then(() => navigate('/samples'));
  };

  return (
    <div>
      <h2>Create Sample</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Sample ID</label>
          <input type="text" className="form-control" value={sampleId} onChange={e => setSampleId(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Location</label>
          <input type="text" className="form-control" value={location} onChange={e => setLocation(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Associated Record</label>
          <select className="form-control" value={recordId} onChange={e => setRecordId(e.target.value)}>
            <option value="">Select a record</option>
            {records.map(record => (
              <option key={record.id} value={record.id}>{record.patientId}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary">Save</button>
      </form>
    </div>
  );
}

export default CreateSample;
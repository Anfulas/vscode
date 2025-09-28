import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function CreateRecord() {
  const [patientId, setPatientId] = useState('');
  const [content, setContent] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post('http://localhost:5000/api/records', { patientId, content })
      .then(() => navigate('/records'));
  };

  return (
    <div>
      <h2>Create Medical Record</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Patient ID</label>
          <input type="text" className="form-control" value={patientId} onChange={e => setPatientId(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Content</label>
          <textarea className="form-control" value={content} onChange={e => setContent(e.target.value)}></textarea>
        </div>
        <button type="submit" className="btn btn-primary">Save</button>
      </form>
    </div>
  );
}

export default CreateRecord;
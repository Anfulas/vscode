import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function RecordList() {
  const [records, setRecords] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/api/records')
      .then(res => setRecords(res.data));
  }, []);

  return (
    <div>
      <h2>Medical Records</h2>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Patient ID</th>
            <th>Created At</th>
            <th>Creator</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {records.map(record => (
            <tr key={record.id}>
              <td>{record.patientId}</td>
              <td>{new Date(record.createdAt).toLocaleString()}</td>
              <td>{record.creator?.username}</td>
              <td><Link to={`/records/${record.id}`} className="btn btn-info">View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Link to="/create-record" className="btn btn-success">Create New Record</Link>
    </div>
  );
}

export default RecordList;
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function SampleList() {
  const [samples, setSamples] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/api/samples')
      .then(res => setSamples(res.data));
  }, []);

  return (
    <div>
      <h2>Samples</h2>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Sample ID</th>
            <th>Location</th>
            <th>Record</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {samples.map(sample => (
            <tr key={sample.id}>
              <td>{sample.sampleId}</td>
              <td>{sample.location}</td>
              <td>{sample.record?.patientId}</td>
              <td><Link to={`/samples/${sample.id}`} className="btn btn-info">View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Link to="/create-sample" className="btn btn-success">Create New Sample</Link>
    </div>
  );
}

export default SampleList;
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

function SampleDetail() {
  const { id } = useParams();
  const [sample, setSample] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/samples/${id}`)
      .then(res => setSample(res.data));
  }, [id]);

  if (!sample) return <div>Loading...</div>;

  return (
    <div>
      <h2>Sample {sample.sampleId}</h2>
      <p><strong>Location:</strong> {sample.location}</p>
      <p><strong>Record:</strong> <Link to={`/records/${sample.recordId}`}>{sample.record?.patientId}</Link></p>
      <p><strong>Created At:</strong> {new Date(sample.createdAt).toLocaleString()}</p>
    </div>
  );
}

export default SampleDetail;
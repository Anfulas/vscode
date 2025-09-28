import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

function RecordDetail() {
  const { id } = useParams();
  const [record, setRecord] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/records/${id}`)
      .then(res => setRecord(res.data));
  }, [id]);

  if (!record) return <div>Loading...</div>;

  return (
    <div>
      <h2>Record for {record.patientId}</h2>
      <p><strong>Content:</strong> {record.content}</p>
      <p><strong>Created At:</strong> {new Date(record.createdAt).toLocaleString()}</p>
      <p><strong>Creator:</strong> {record.creator?.username}</p>
    </div>
  );
}

export default RecordDetail;
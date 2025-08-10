import React, { useEffect, useState } from 'react';
import { Table, Button, message, Tag, Space } from 'antd';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
  

const ManagerApprovals = () => {


useEffect(() => {
  console.log("Manager's token:", token); 
}, []);


  const [requests, setRequests] = useState([]);
    const { token } = useAuth();


  const fetchApprovals = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/approvals/pending', {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Frontend fetched:", res.data); 
      setRequests(res.data);
    } catch (err) {
      message.error('Failed to fetch approvals');
    }
  };


const handleDecision = async (id, decision) => {
  try {
    const res = await axios.post(
      `http://localhost:5000/api/approvals/decide/${id}`,
      { status: decision },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    message.success(res.data.message || "Action successful");
    fetchApprovals();
        alert("Leave is Approved");
  } catch (error) {
    console.error("Frontend error:", error);
    alert("Leave is rejected");    
    const msg = error?.response?.data?.message || "Unknown error occurred";
    message.error(`Failed to process: ${msg}`);
  }
};


  useEffect(() => {
  fetchApprovals();
}, [token]); 

 const columns = [
  {
  title: 'Employee',
 dataIndex: ['User', 'name'],
  key: 'employee',
},
{
  title: 'Leave Type',
  dataIndex: ['LeaveType', 'name'],
  key: 'leaveType',
},
{
  title:"Reason",
  dataIndex:"reason",
  key: 'reason',
},
  {
    title: 'From',
    dataIndex: 'startDate',
    key: 'startDate',
  },
  {
    title: 'To',
    dataIndex: 'endDate',
    key: 'endDate',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
    render: (status) => (
      <Tag color={status === 'approved' ? 'green' : status === 'rejected' ? 'red' : 'orange'}>
        {status.toUpperCase()}
      </Tag>
    ),
  },

  {
  title: 'Action',
  render: (text, record) => {
  console.log("record:", record); 

  return (
    <>
      <Button
        type="primary"
        onClick={() => handleDecision(record.id, 'approved')} 
      >
        Approve
      </Button>
      <Button
        danger
        onClick={() => handleDecision(record.id, 'rejected')} 
        style={{ marginLeft: 8 }}
      >
        Ignore
      </Button>
    </>
  );
},
  }
];
  return (
    <div style={{ padding: '40px' }}>
      <h2>Pending Leave Requests</h2>
<Table dataSource={requests} columns={columns} rowKey={(record) => record.id || record.leaveRequestId} bordered/>
    </div>
  );
};

export default ManagerApprovals;

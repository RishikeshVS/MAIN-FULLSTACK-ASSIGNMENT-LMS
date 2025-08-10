import React, { useEffect, useState } from 'react';
import { Table, Tag, message } from 'antd';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const LeaveHistory = () => {
  const [leaves, setLeaves] = useState([]);
  const { token, user } = useAuth();

  useEffect(() => {
    const fetchLeaveHistory = async () => {
      try {
      const url = 'http://localhost:5000/api/leaves/history';


        const res = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setLeaves(res.data);
      } catch (err) {
        console.error(err);
        message.error('Failed to load leave history');
      }
    };

    if (user && token) {
      fetchLeaveHistory();
    }
  }, [token, user]);

  const columns = [
    ...(user?.role === 'manager'
      ? [
          {
            title: 'Employee Name',
            dataIndex: ['User', 'name'],
            key: 'employeeName',
          },
          {
            title: 'Email',
            dataIndex: ['User', 'email'],
            key: 'employeeEmail',
          },
        ]
      : []),
    {
      title: 'Leave Type',
dataIndex: ['LeaveType', 'name'],
      key: 'leaveType',
    },
    {
      title: 'Start Date',
      dataIndex: 'startDate',
      key: 'startDate',
    },
    {
      title: 'End Date',
      dataIndex: 'endDate',
      key: 'endDate',
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      key: 'reason',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        let color = 'default';
        if (status === 'approved') color = 'green';
        else if (status === 'rejected') color = 'red';
        else if (status === 'ignored') color = 'gray';
        else if (status === 'pending') color = 'orange';

        return <Tag color={color}>{status.toUpperCase()}</Tag>;
      },
    },
    ...(user?.role === 'manager'
      ? [
          {
            title: 'Reviewed By',
            key: 'reviewer',
            render: (record) => {
              const managerName = record?.Approval?.manager?.name;
              return managerName || '—';
            },
          },
        ]
      : []),
  ];

  return (
    <div style={{ padding: '40px' }}>
      <h2>Leave History</h2>
      <Table
        dataSource={leaves}
        columns={columns}
        rowKey={(record) => record.id}
        bordered
      />
    </div>
  );
};

export default LeaveHistory;

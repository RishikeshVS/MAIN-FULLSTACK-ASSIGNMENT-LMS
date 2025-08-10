import React, { useEffect, useState } from 'react';
import { Table, message } from 'antd';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const ManagerDashboardPage = () => {
  const [data, setData] = useState([]);
  const { token } = useAuth();

  useEffect(() => {
    const fetchBalances = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/leaves/balances/all', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setData(res.data);
      } catch (err) {
        console.error(err);
        message.error('Failed to fetch leave balances');
      }
    };

    fetchBalances();
  }, [token]);

  const columns = [
    { title: 'User ID', dataIndex: 'userId', key: 'userId' },
    { title: 'User Name', dataIndex: 'userName', key: 'userName' },
    { title: 'Email', dataIndex: 'userEmail', key: 'userEmail' },
    { title: 'Leave Type', dataIndex: 'leaveType', key: 'leaveType' },
    { title: 'Year', dataIndex: 'year', key: 'year' },
    { title: 'Month', dataIndex: 'month', key: 'month' },
    { title: 'Accrued', dataIndex: 'accrued', key: 'accrued' },
    { title: 'Used', dataIndex: 'used', key: 'used' },
    { title: 'Carried Forward', dataIndex: 'carriedForward', key: 'carriedForward' },
    { title: 'Balance', dataIndex: 'balance', key: 'balance' },
    { title: 'Total Balance', dataIndex: 'totalBalance', key: 'totalBalance' },
  ];

  return (
    <div style={{ padding: 24 }}>
      <h2>All Users' Leave Balances</h2>
      <Table dataSource={data} columns={columns} rowKey={(record, idx) => idx} />
    </div>
  );
};

export default ManagerDashboardPage;

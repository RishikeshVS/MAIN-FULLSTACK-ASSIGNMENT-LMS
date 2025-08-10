import React, { useEffect, useState } from 'react';
// import { Card, Typography, message, Calendar, Spin } from 'antd';
import { Typography, Table, Row, Col, Divider, Spin, Calendar, Card, message } from 'antd';

import axios from 'axios';
import dayjs from 'dayjs';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

const Dashboard = () => {
  const [balances, setBalances] = useState([]);
  const [approvedDates, setApprovedDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token, user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const balanceRes = await axios.get('http://localhost:5000/api/leaves/balance', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setBalances(balanceRes.data);

        const approvedRes = await axios.get('http://localhost:5000/api/leaves/approved-dates', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setApprovedDates(approvedRes.data.dates);
      } catch (err) {
        console.error(err);
        message.error('Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const grouped = balances.reduce((acc, entry) => {
    if (!entry.type) return acc;
    if (!acc[entry.type]) acc[entry.type] = [];
    acc[entry.type].push(entry);
    return acc;
  }, {});

const dateCellRender = (date) => {
  const formatted = date.format('YYYY-MM-DD');

  const isOnLeave = approvedDates.includes(formatted);

  if (isOnLeave) {
    return (
      <div
        style={{
          backgroundColor: '#d9d9d9',
          color: '#555',
          padding: '4px',
          borderRadius: '4px',
          textAlign: 'center',
          fontSize: '12px'
        }}
      >
        On Leave
      </div>
    );
  }

  return null;
};

return (
    <div style={{ padding: '40px' }}>
      <Title level={2}>Welcome, {user?.name}</Title>

      <Divider />

      <Title level={3}>Leave Balances</Title>
      <Text type="secondary">The Dashboard will be updated only after the leave is approved.</Text>

      <Row gutter={[24, 24]} style={{ marginTop: 30 }}>
        {Object.entries(grouped).map(([leaveType, entries]) => (
          <Col xs={24} key={leaveType}>
            <Title level={4} style={{ marginTop: 10 }}>{leaveType}</Title>
            <Table
              dataSource={entries.map((entry, index) => ({ key: index, ...entry }))}
              pagination={false}
              bordered
              size="middle"
              style={{ borderRadius: 10 }}
              columns={[
                { title: 'Year', dataIndex: 'year', key: 'year' },
                { title: 'Month', dataIndex: 'month', key: 'month' },
                { title: 'Accrued', dataIndex: 'accrued', key: 'accrued' },
                { title: 'Used', dataIndex: 'used', key: 'used' },
                { title: 'Carried Forward', dataIndex: 'carriedForward', key: 'carriedForward' },
                { title: 'Balance', dataIndex: 'balance', key: 'balance' },
                { title: 'Total Balance', dataIndex: 'totalBalance', key: 'totalBalance' },
              ]}
            />
          </Col>
        ))}
      </Row>

      <Divider />

      <Title level={3}>Leave Calendar</Title>
      <Card style={{ marginTop: 10, borderRadius: 10 }}>
        {loading ? (
          <Spin />
        ) : (
          <Calendar
            fullscreen={false}
            mode="month"
            dateCellRender={dateCellRender}
            defaultValue={dayjs()}
          />
        )}
      </Card>
    </div>
  );
};
export default Dashboard;


import React, { useEffect, useState } from 'react';
import { Form, Input, DatePicker, Select, Button, message } from 'antd';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';

const { TextArea } = Input;
const { Option } = Select;

const ApplyLeave = () => {
  const [form] = Form.useForm();
  const [leaveTypes, setLeaveTypes] = useState([]);
  const { token } = useAuth();
  const navigate = useNavigate();

  // Fetch leave types from backend
  useEffect(() => {
    const fetchLeaveTypes = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/leaves/types', {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log("Fetched leave types:", res.data);
        setLeaveTypes(res.data);
      } catch (err) {
        console.error("Error fetching leave types:", err);
        message.error('Failed to load leave types');
      }
    };

    fetchLeaveTypes();
  }, [token]);

  // Submit leave request
  const onFinish = async (values) => {
const { type, startDate, endDate, reason } = values;
// const { type, startDate, endDate, reason } = values;

const leaveData = {
  type,
  startDate: startDate.format('YYYY-MM-DD'),
  endDate: endDate.format('YYYY-MM-DD'),
  reason
};
    console.log("Submitting leave with values:", values);
try {
  await axios.post(
    'http://localhost:5000/api/leaves/apply',
    leaveData,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  message.success('Leave submitted successfully!');
  alert("Leave request submitted successfully!");
  navigate('/dashboard');
} catch (err) {
  console.error("Submit error:", err.response?.data || err.message);

  const errorMessage = err.response?.data?.message || 'Sorry! Your Leave request is not accepted';
  message.error(errorMessage);
  alert(errorMessage);
}
};




  const onFinishFailed = (errorInfo) => {
    console.warn("Validation Failed:", errorInfo);
  };

  return (
    <div style={{ padding: '40px' }}>
      <h2>Apply for Leave</h2>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        onFinishFailed={onFinishFailed}
      >
        <Form.Item
          name="type"
          label="Leave Type"
          rules={[{ required: true, message: 'Please select leave type' }]}
        >
          <Select placeholder="Select leave type">
            {leaveTypes.map((type) => (
              <Option key={type.id} value={type.id}>
                {type.name}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="startDate"
          label="Start Date"
          rules={[{ required: true, message: 'Please select start date' }]}
        >
          <DatePicker disabledDate={(date) => date < moment().startOf('day')} />
        </Form.Item>

        <Form.Item
          name="endDate"
          label="End Date"
          rules={[{ required: true, message: 'Please select end date' }]}
        >
          <DatePicker disabledDate={(date) => date < moment().startOf('day')} />
        </Form.Item>

        <Form.Item
          name="reason"
          label="Reason"
          rules={[{ required: true, message: 'Please enter a reason' }]}
        >
          <TextArea rows={4} />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit">
            Submit Leave
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default ApplyLeave;


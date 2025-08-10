import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';

const VerifyTempPassword = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const location = useLocation();
  const emailFromState = location.state?.email;

  const onFinish = async (values) => {
    try {
      const res = await axios.post('http://localhost:5000/api/start/verify-temp-password', values);
      if (res.data.success) {
        message.success('Verified! Proceed to create final account');
        alert('Verified! You are now Redirecting to create final account with us');
        navigate('/final-register', { state: { email: values.email, name: res.data.name } });
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Verification failed');
      alert("Please check ur mail and enter the correct temporary password");
    }
  };

  return (
    <div>
      <h2 style={{textAlign:"center"}}> Verification Page </h2>
      <p style={{textAlign:"center",marginBottom:"40px"}}> Please Check ur mail and enter the password here to continue further </p>
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      style={{ maxWidth: 400, margin: 'auto' }}
      initialValues={{ email: emailFromState }}
    >
      <Form.Item
        label="Email"
        name="email"
        rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}
      >
        <Input disabled={!!emailFromState} />
      </Form.Item>

      <Form.Item
        label="Password"
        name="password"
        rules={[{ required: true, message: 'Enter the temp password sent to your mail' }]}
      >
        <Input.Password />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" block>
          Verify
        </Button>
      </Form.Item>
    </Form>
    </div>
  );
};

export default VerifyTempPassword;

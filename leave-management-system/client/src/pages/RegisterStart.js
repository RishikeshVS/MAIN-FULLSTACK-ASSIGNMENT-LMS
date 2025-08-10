import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const RegisterStart = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      const res = await axios.post('http://localhost:5000/api/start/send-temp-password', values);
      if (res.data.success) {
        message.success('Check your mail and enter the password here');
        alert('Check your mail and there will be a temp password sent from us \nPlease enter the password here');
        navigate('/verify-temp-password', { state: { email: values.email } });
      }
    } catch (err) {
      alert("Already Registered.Please log in");
      message.error(err.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div>
    <h2 style={{textAlign:"center"}}>Welcome to the Leave Management System</h2>
    <h2 style={{textAlign:"center"}}> Registration Page </h2>
      <p style={{textAlign:"center",marginTop:"35px"}}>Please proceed to register or log in</p>
      <p style={{textAlign:"center"}}>If u are a already registered user,please log in</p>

    <Form form={form} layout="vertical" onFinish={onFinish} style={{ maxWidth: 400, margin: 'auto' }}>
      <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Please enter your name' }]}> 
        <Input />
      </Form.Item>

      <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email', message: 'Please enter a valid email' }]}> 
        <Input />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" block>
          Send Temp Password
        </Button>
      </Form.Item>
    </Form>
    </div>
  );
};

export default RegisterStart;

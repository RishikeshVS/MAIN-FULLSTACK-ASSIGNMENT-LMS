import React, { useEffect } from 'react';
import { Form, Input, Button, Select, message } from 'antd';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';

const FinalRegister = () => {
  const [form] = Form.useForm();
  const location = useLocation();
  const navigate = useNavigate();

  const emailFromState = location.state?.email;
  const nameFromState = location.state?.name;

  useEffect(() => {
    if (emailFromState) {
      form.setFieldsValue({ email: emailFromState });
    }
    if (nameFromState) {
      form.setFieldsValue({ name: nameFromState });
    }
  }, [emailFromState, nameFromState]);

  const onFinish = async (values) => {
    try {
      const res = await axios.post('http://localhost:5000/api/start/final-register', values);
      if (res.data.success) {
        message.success('Registration complete! You can now login.');
        alert('Registration complete! You can now login.');
        navigate('/');
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div>
      <h2 style={{textAlign:"center"}}> Final Registration Page </h2>
      <p style={{textAlign:"center",marginBottom:"40px"}}> Create ur own new password and continue </p>
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      style={{ maxWidth: 400, margin: 'auto' }}
      initialValues={{ role: 'employee' }}
    >
      <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Please enter your name' }]}>
        <Input />
      </Form.Item>

      <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email', message: 'Enter valid email' }]}>
        <Input disabled />
      </Form.Item>

      <Form.Item label="New Password" name="password" rules={[{ required: true, message: 'Enter your new password' }]}>
        <Input.Password />
      </Form.Item>

      <Form.Item label="Role" name="role">
        <Select disabled>
          <Select.Option value="employee">Employee</Select.Option>
        </Select>
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" block>
          Complete Registration
        </Button>
      </Form.Item>
    </Form>
    </div>
  );
};

export default FinalRegister;

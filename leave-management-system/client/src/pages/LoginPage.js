import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
// import { Button, Input, Form, message } from 'antd';
import { Form, Input, Button, Card, Typography, Row, Col, message, Title } from 'antd';


const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (values) => {
    
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', {
        email: values.email,
        password: values.password,
      });

      const { token, user } = res.data;
      login(token, user);
      message.success('Login successfull !!');
      alert('Login successfull !!');

      if (user.role === 'employee') 
        navigate('/dashboard');
      else if (user.role === 'manager')
        navigate('/manager-dashboard');
    } 
    catch (err) {
      console.error(err);
      const errorMessage =
        err.response?.data?.message || 'Invalid email or password';
      message.error(errorMessage);      alert(errorMessage);

    }
  };

return (
    <div style={{display: 'flex', alignItems: 'center', marginTop: '50px'}}>
      <Row justify="center" style={{ width: '100%' }}>
        <Col xs={22} sm={16} md={10} lg={8}>
          <Card
            bordered={false}
            style={{ borderRadius: 12, boxShadow: '0 2px 12px rgba(0,0,0,0.1)' }}
          >
            <h1 level={3} style={{ textAlign: 'center', marginBottom: 30 }}>
              Welcome to Login Page
            </h1>

            <Form
              layout="vertical"
              onFinish={handleLogin}
            >
              <Form.Item
                label="Email"
                name="email"
                rules={[{ required: true, message: 'Please enter your email!' }]}
              >
                <Input placeholder="Enter your email" />
              </Form.Item>

              <Form.Item
                label="Password"
                name="password"
                rules={[{ required: true, message: 'Please enter your password!' }]}
              >
                <Input.Password placeholder="Enter your password" />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" block>
                  Login
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default LoginPage;

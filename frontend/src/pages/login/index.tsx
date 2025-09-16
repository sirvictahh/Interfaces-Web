import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, message, Checkbox } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import styled from 'styled-components';
import useAuthStore from '@/stores/useAuthStore';

const { Title } = Typography;

const LoginContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #f0f2f5;
`;

const LoginCard = styled(Card)`
  width: 100%;
  max-width: 400px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
`;

const LogoTitle = styled(Title)`
  text-align: center;
  margin-bottom: 40px !important;
`;

const StyledButton = styled(Button)`
  width: 100%;
`;

const LoginFooter = styled.div`
  text-align: center;
  margin-top: 16px;
`;

interface LoginForm {
  username: string;
  password: string;
  remember: boolean;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((state) => state.login); // Get the login function from the store

  const handleSubmit = async (values: LoginForm) => {
    try {
      setLoading(true);
      // Call the login function from the store
      await login({ username: values.username, password: values.password });
      message.success('Login efetuado com sucesso');
      navigate('/dashboard');
    } catch (error: unknown) {
      message.error(
        (error as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Login falhado'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoginContainer>
      <LoginCard>
        <LogoTitle level={2}>Sistema de Gestão</LogoTitle>
        <Form
          form={form}
          name="login"
          onFinish={handleSubmit}
          initialValues={{ remember: true }}
          autoComplete="off"
          size="large"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: 'Por favor, insira o nome de utilizador' }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Nome de utilizador"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Por favor, insira a palavra-passe' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Palavra-passe"
            />
          </Form.Item>

          <Form.Item>
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox>Lembrar-me da palavra-passe</Checkbox>
            </Form.Item>
          </Form.Item>

          <Form.Item>
            <StyledButton type="primary" htmlType="submit" loading={loading}>
              Iniciar sessão
            </StyledButton>
          </Form.Item>
        </Form>

        <LoginFooter>
          <Link to="/register">Ainda não tem conta? Registe-se agora</Link>
        </LoginFooter>
      </LoginCard>
    </LoginContainer>
  );
};

export default Login;
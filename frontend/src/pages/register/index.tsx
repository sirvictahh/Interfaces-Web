import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import styled from 'styled-components';
import { register } from '../../services/user';

const { Title } = Typography;

const RegisterContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #f0f2f5;
`;

const RegisterCard = styled(Card)`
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

const RegisterFooter = styled.div`
  text-align: center;
  margin-top: 16px;
`;

interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: RegisterForm) => {
    try {
      setLoading(true);
      await register({
        username: values.username,
        email: values.email,
        password: values.password,
      });
      message.success('Registo efetuado com sucesso, por favor inicie sessão');
      navigate('/login');
    } catch (error: unknown) {
      const err = error as { response?: { status: number; data?: { message?: string } } };
      // Tratar diferentes tipos de erro
      if (err.response?.status === 409) {
        message.error('Nome de utilizador ou e-mail já existe');
      } else {
        message.error(err.response?.data?.message || 'Registo falhado');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <RegisterContainer>
      <RegisterCard>
        <LogoTitle level={2}>Registar conta</LogoTitle>
        <Form
          form={form}
          name="register"
          onFinish={handleSubmit}
          autoComplete="off"
          size="large"
        >
          <Form.Item
            name="username"
            rules={[
              { required: true, message: 'Por favor, insira o nome de utilizador' },
              { min: 3, message: 'O nome de utilizador tem de ter pelo menos 3 caracteres' }
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Nome de utilizador"
            />
          </Form.Item>

          <Form.Item
            name="email"
            rules={[
              { required: true, message: 'Por favor, insira o e-mail' },
              { type: 'email', message: 'Por favor, insira um endereço de e-mail válido' }
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="E-mail"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: 'Por favor, insira a palavra-passe' },
              { min: 6, message: 'A palavra-passe tem de ter no mínimo 6 caracteres' }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Palavra-passe"
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Por favor, confirme a palavra-passe' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('As palavras-passe introduzidas não coincidem'));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Confirmar palavra-passe"
            />
          </Form.Item>

          <Form.Item>
            <StyledButton type="primary" htmlType="submit" loading={loading}>
              Registar
            </StyledButton>
          </Form.Item>
        </Form>

        <RegisterFooter>
          <Link to="/login">Já tem conta? Inicie sessão</Link>
        </RegisterFooter>
      </RegisterCard>
    </RegisterContainer>
  );
};

export default Register;
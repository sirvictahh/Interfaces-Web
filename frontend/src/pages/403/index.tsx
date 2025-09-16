import React from 'react';
import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';

const Forbidden: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Result
      status="403"
      title="403"
      subTitle="Desculpe, não tem permissão para aceder a esta página"
      extra={
        <Button type="primary" onClick={() => navigate('/')}>
          Voltar à página inicial
        </Button>
      }
    />
  );
};

export default Forbidden;
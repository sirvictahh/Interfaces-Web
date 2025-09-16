import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <Result
      status="404"
      title="404"
      subTitle="Desculpe, a página que tentou aceder não existe."
      extra={
        <Button type="primary" onClick={() => navigate('/')}>
          Voltar à página inicial
        </Button>
      }
    />
  );
};

export default NotFound;
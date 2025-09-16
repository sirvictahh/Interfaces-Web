import React, { useState } from 'react';
import { Layout, Avatar, Dropdown, message, Modal } from 'antd';
import type { MenuProps } from 'antd';
import { UserOutlined, SettingOutlined, LogoutOutlined, ProfileOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '@/stores/useAuthStore';
import ProfileSettingsModal from '@/components/ProfileSettingsModal';

const { Header } = Layout;

const HeaderComponent: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, isTheAdmin } = useAuthStore();
  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'logout') {
      Modal.confirm({
        title: 'Confirmar saída',
        content: 'Tem a certeza que quer sair?',
        onOk: () => {
          logout();
          message.success('Sessão terminada com sucesso');
          navigate('/login');
        },
      });
    } else if (key === 'settings') {
      setIsModalVisible(true);
    } else if (key === 'profile' && user) {
      navigate(`/profile/${user.username}`);
    }
  };

  const baseItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <ProfileOutlined />,
      label: 'O Meu Perfil',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Configurações do Perfil',
    },
  ];

  const logoutItem: MenuProps['items'] = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Sair',
    },
  ];

  // Conditionally build the menu items based on user ID
  const items: MenuProps['items'] = isTheAdmin
    ? logoutItem
    : [...baseItems, { type: 'divider' }, ...logoutItem];

  return (
    <Header className="header" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', background: '#fff', padding: '0 24px' }}>
      <Dropdown menu={{ items, onClick: handleMenuClick }} placement="bottomRight">
        <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
          <Avatar src={user?.avatar} icon={<UserOutlined />} />
          <span style={{ marginLeft: 8 }}>{user?.username}</span>
        </div>
      </Dropdown>
      <ProfileSettingsModal
        open={isModalVisible}
        onClose={() => setIsModalVisible(false)}
      />
    </Header>
  );
};

export default HeaderComponent;
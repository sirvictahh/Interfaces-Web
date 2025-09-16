import React, { useEffect, useState } from 'react';
import { List, Avatar, Card, Spin, message } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { getPublicUsers } from '@/services/user';
import type { UserData } from '@/services/user';
import useAuthStore from '@/stores/useAuthStore';

const CommunityPage: React.FC = () => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuthStore();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await getPublicUsers();
        // Filter out the current user and any admins
        const filteredUsers = response.result.filter(
          (user) =>
            user.id !== currentUser?.id &&
            !user.roles.some((role) => role.code === 'admin'),
        );
        setUsers(filteredUsers);
      } catch {
        message.error('Falha ao carregar a lista de utilizadores.');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [currentUser]);

  if (loading) {
    return <Spin size="large" style={{ display: 'block', marginTop: 50 }} />;
  }

  return (
    <Card title="Comunidade">
      <List
        itemLayout="horizontal"
        dataSource={users}
        renderItem={(user) => (
          <List.Item>
            <List.Item.Meta
              avatar={<Avatar src={user.avatar} icon={<UserOutlined />} />}
              title={<Link to={`/profile/${user.username}`}>{user.username}</Link>}
              description={`Juntou-se em: ${new Date(user.createdAt).toLocaleDateString()}`}
            />
          </List.Item>
        )}
      />
    </Card>
  );
};

export default CommunityPage;
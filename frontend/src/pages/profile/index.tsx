import React, { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Card,
  Avatar,
  Typography,
  Spin,
  Result,
  List,
  Form,
  Input,
  Button,
  message,
} from "antd";
import { UserOutlined, HeartOutlined, HeartFilled } from "@ant-design/icons";
import {
  getPublicProfile,
  addComment,
  toggleLike,
  PublicProfile,
} from "@/services/profile";
import useAuthStore from "@/stores/useAuthStore";

const { Title, Text } = Typography;

interface Comment {
  content: string;
  createdAt: string;
  author: {
    username: string;
    avatar?: string;
  };
}

const ProfilePage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser } = useAuthStore();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liked, setLiked] = useState(false);
  const [form] = Form.useForm();

  const fetchProfile = useCallback(async () => {
    if (!username) return;
    try {
        setLoading(true);
        const response = await getPublicProfile(username);
        setProfile(response.result);
        setLiked(response.result.liked);
        setError(null);
    } catch (err: unknown) {
      setError(
        ((err as { response?: { data?: { message?: string } } }).response?.data
          ?.message as string) || "Falha ao carregar o perfil.",
      );
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile, username]); // Add username to dependency array

  const handleCommentSubmit = async (values: { content: string }) => {
    if (!username) return;
    try {
      await addComment(username, values.content);
      message.success("Comentário adicionado com sucesso!");
      form.resetFields();
      fetchProfile(); // Reload profile to show new comment
    } catch {
      message.error("Falha ao adicionar o comentário.");
    }
  };

  const handleLikeToggle = async () => {
    if (!username) return;
    try {
      const response = await toggleLike(username);
      setProfile((prev) =>
        prev ? { ...prev, likesCount: response.result.likesCount } : null,
      );
      setLiked(response.result.liked);
    } catch {
      message.error("A operação de like falhou.");
    }
  };

  if (loading) {
    return <Spin size="large" style={{ display: "block", marginTop: 50 }} />;
  }

  if (error) {
    return <Result status="error" title="Erro" subTitle={error} />;
  }

  if (!profile) {
    return <Result status="404" title="Perfil não encontrado" />;
  }

  return (
    <Card>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <Avatar size={128} src={profile.avatar} icon={<UserOutlined />} />
        <Title level={2}>{profile.username}</Title>
        <Button
          icon={liked ? <HeartFilled style={{ color: "red" }} /> : <HeartOutlined />}
          onClick={handleLikeToggle}
        >
          {profile.likesCount}
        </Button>
      </div>

      <Title level={4}>Comentários</Title>
      <List
        dataSource={profile.comments}
        itemLayout="horizontal"
        renderItem={(item: Comment) => (
          <List.Item>
            <List.Item.Meta
              avatar={<Avatar src={item.author.avatar} icon={<UserOutlined />} />}
              title={<Link to={`/profile/${item.author.username}`}>{item.author.username}</Link>}
              description={item.content}
            />
            <Text type="secondary">{new Date(item.createdAt).toLocaleString()}</Text>
          </List.Item>
        )}
      />

      {currentUser && (
        <Form form={form} onFinish={handleCommentSubmit} style={{ marginTop: 24 }}>
          <Form.Item name="content" rules={[{ required: true, message: "Por favor, escreva um comentário." }]}>
            <Input.TextArea rows={4} placeholder="Adicione um comentário..." />
          </Form.Item>
          <Form.Item>
            <Button htmlType="submit" type="primary">
              Comentar
            </Button>
          </Form.Item>
        </Form>
      )}
    </Card>
  );
};

export default ProfilePage;
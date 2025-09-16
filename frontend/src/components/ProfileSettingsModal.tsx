import React, { useEffect, useState } from 'react';
import { Modal, Form, Switch, message, Input, Avatar, Upload, Button, Radio, Tooltip } from 'antd';
import type { UploadProps } from 'antd';
import { UserOutlined, EditOutlined, UploadOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { updateMyProfile } from '@/services/profile';
import useAuthStore from '@/stores/useAuthStore';
import styled from 'styled-components';

const AvatarWrapper = styled.div<{ disabled: boolean }>`
  position: relative;
  width: 128px;
  height: 128px;
  margin: 0 auto 24px;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};

  .ant-avatar {
    width: 100%;
    height: 100%;
  }

  .overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0);
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    color: white;
    font-size: 24px;
    opacity: 0;
    transition: all 0.3s;
    pointer-events: none;
  }

  &:hover .overlay {
    background: ${(props) => (props.disabled ? 'transparent' : 'rgba(0, 0, 0, 0.5)')};
    opacity: ${(props) => (props.disabled ? 0 : 1)};
  }
`;

interface ProfileSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const getBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({ open, onClose }) => {
  const { user, fetchCurrentUser } = useAuthStore();
  const [form] = Form.useForm();
  const [isEditing, setIsEditing] = useState(false);
  const [avatarSource, setAvatarSource] = useState<'url' | 'upload'>('url');
  const [previewImage, setPreviewImage] = useState<string | undefined>(undefined);
  const [isAvatarModalVisible, setIsAvatarModalVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false); // Add loading state for the save button

  useEffect(() => {
    if (user && open) {
      form.setFieldsValue({
        username: user.username,
        email: user.email,
        isProfilePublic: user.isProfilePublic,
        avatarUrl: user.avatar?.startsWith('http') ? user.avatar : '',
      });
      setPreviewImage(user.avatar);
      setIsEditing(false);
    }
  }, [user, open, form]);

  const handleSaveChanges = async () => {
    try {
      const values = await form.validateFields();
      const payload: { [key: string]: string | boolean | undefined } = {};

      if (!user) return;

      if (values.username !== user.username) payload.username = values.username;
      if (values.email !== user.email) payload.email = values.email;
      if (values.isProfilePublic !== user.isProfilePublic) payload.isProfilePublic = values.isProfilePublic;
      if (previewImage !== user.avatar) payload.avatar = previewImage;

      if (values.newPassword) {
        payload.oldPassword = values.oldPassword;
        payload.newPassword = values.newPassword;
      }

      if (Object.keys(payload).length === 0) {
        message.info("Nenhuma alteração foi feita.");
        setIsEditing(false);
        return;
      }

      Modal.confirm({
        title: 'Confirmar alterações?',
        content: 'Tem a certeza que quer guardar as novas configurações do seu perfil?',
        onOk: async () => {
          setIsSaving(true); // Set loading state
          try {
            await updateMyProfile(payload);
            message.success('Configurações do perfil atualizadas com sucesso!');
            await fetchCurrentUser(); // Re-fetch user data to update the store
            onClose(); // Close the modal after everything is done
          } catch (err) {
            const errorMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Falha ao atualizar as configurações.';
            message.error(errorMessage);
          } finally {
            setIsSaving(false); // Unset loading state
          }
        },
      });
    } catch (info) {
      console.log('Validate Failed:', info);
    }
  };

  const uploadProps: UploadProps = {
    beforeUpload: (file) => {
      const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
      if (!isJpgOrPng) {
        message.error('Só pode carregar ficheiros JPG/PNG!');
        return false;
      }
      const isLt750K = file.size / 1024 < 750;
      if (!isLt750K) {
        message.error('A imagem tem de ser mais pequena que 750KB!');
        return false;
      }
      getBase64(file).then(setPreviewImage);
      setIsAvatarModalVisible(false);
      return false;
    },
    showUploadList: false,
  };

  return (
    <>
      <Modal
        title="Configurações do Perfil"
        open={open}
        onCancel={onClose}
        footer={[
          <Button key="cancel" onClick={onClose}>{isEditing ? 'Cancelar' : 'Fechar'}</Button>,
          isEditing ? (
            <Button key="save" type="primary" onClick={handleSaveChanges} loading={isSaving}>Guardar Alterações</Button>
          ) : (
            <Button key="edit" type="primary" icon={<EditOutlined />} onClick={() => setIsEditing(true)}>Editar Perfil</Button>
          ),
        ]}
      >
        <Form form={form} layout="vertical" name="profile_settings" disabled={!isEditing}>
          <AvatarWrapper disabled={!isEditing} onClick={() => !isEditing ? null : setIsAvatarModalVisible(true)}>
            <Avatar size={128} src={previewImage} icon={<UserOutlined />} />
            <div className="overlay"><UploadOutlined /></div>
          </AvatarWrapper>
          <Form.Item name="username" label="Nome de Utilizador" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="E-mail" rules={[{ required: true }, { type: 'email' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="oldPassword" label="Palavra-passe Antiga">
            <Input.Password placeholder="Deixe em branco se não quiser alterar" />
          </Form.Item>
          <Form.Item name="newPassword" label="Nova Palavra-passe" rules={[{ min: 6, message: 'A palavra-passe deve ter pelo menos 6 caracteres.' }]}>
            <Input.Password placeholder="Deixe em branco se não quiser alterar" />
          </Form.Item>
          <Form.Item name="confirmPassword" label="Confirmar Nova Palavra-passe" dependencies={['newPassword']} rules={[({ getFieldValue }) => ({ validator(_, value) { if (!getFieldValue('newPassword') || getFieldValue('newPassword') === value) { return Promise.resolve(); } return Promise.reject(new Error('As novas palavras-passe não coincidem!')); }, }),]}>
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="isProfilePublic"
            label={
              <span>
                Tornar Perfil Público&nbsp;
                <Tooltip title="Tornar o seu perfil visível para outros utilizadores na página da comunidade.">
                  <QuestionCircleOutlined />
                </Tooltip>
              </span>
            }
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title="Alterar Avatar" open={isAvatarModalVisible} onCancel={() => setIsAvatarModalVisible(false)} footer={null}>
        <Form form={form} layout="vertical">
          <Radio.Group onChange={(e) => setAvatarSource(e.target.value)} value={avatarSource} style={{ marginBottom: 16 }}>
            <Radio value="url">URL</Radio>
            <Radio value="upload">Carregar</Radio>
          </Radio.Group>
          {avatarSource === 'url' ? (
            <Form.Item name="avatarUrl" label="URL da Imagem de Perfil">
              <Input placeholder="https://example.com/avatar.png" onChange={(e) => setPreviewImage(e.target.value)} />
            </Form.Item>
          ) : (
            <>
              <Upload {...uploadProps}>
                <Button icon={<UploadOutlined />}>Clique para Carregar</Button>
              </Upload>
              <p style={{ color: 'rgba(0, 0, 0, 0.45)', fontSize: '12px', marginTop: '8px' }}>
                Formatos suportados: JPG, PNG. Tamanho máximo: 750KB.
              </p>
            </>
          )}
        </Form>
      </Modal>
    </>
  );
};

export default ProfileSettingsModal;
import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Modal, Form, Input, Select, Switch, message, Space, Card, Row, Col, Tag, Avatar, Tooltip } from 'antd';
import { EditOutlined, DeleteOutlined, UserOutlined } from '@ant-design/icons';
import { getUsers, updateUser, deleteUser, updateUserStatus } from '@/services/user';
import { getRoles } from '@/services/role';
import type { UserData } from '@/services/user';
import type { Role } from '@/services/role';
import { Link } from 'react-router-dom';

interface SearchFormValues {
  userId?: string;
  username?: string;
  email?: string;
}

interface EditFormValues {
  email: string;
  roleIds: number[];
  isActive: boolean;
  isProfilePublic: boolean;
}

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<UserData | null>(null);
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm();

  const fetchUsers = useCallback(async (params = {}) => {
    try {
      const res = await getUsers(params);
      // Rule: Show users who have at least one non-administrative role.
      const normalUsers = res.result.filter(user => {
        // A user is considered a "normal user" if they have any role that is NOT an admin role.
        return user.roles.some(role => 
          !role.menus?.some(menu => menu.path?.startsWith('/system'))
        );
      });
      setUsers(normalUsers);
    } catch {
      message.error('Falha ao carregar os utilizadores');
    }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const res = await getRoles();
      // Filter to show only non-admin roles in the dropdown
      const availableRoles = res.result.filter(role => {
        const roleIsAdmin = role.menus.some(menu => menu.path === '/system');
        return !roleIsAdmin;
      });
      setRoles(availableRoles);
    } catch {
      message.error('Falha ao carregar os papéis');
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, [fetchUsers, fetchRoles]);

  useEffect(() => {
    if (isModalVisible && editingRecord) {
      form.setFieldsValue({
        ...editingRecord,
        roleIds: editingRecord.roles.map(role => role.id),
      });
    }
  }, [isModalVisible, editingRecord, form]);

  const handleSearch = (values: SearchFormValues) => {
    fetchUsers(values);
  };

  const columns = [
    {
      title: 'ID do Utilizador',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: 'Avatar',
      dataIndex: 'avatar',
      key: 'avatar',
      width: 80,
      render: (avatar: string) => <Avatar src={avatar} icon={<UserOutlined />} />,
    },
    {
      title: 'Nome de Utilizador',
      dataIndex: 'username',
      key: 'username',
      width: 120,
      render: (username: string, record: UserData) => {
        if (record.isProfilePublic) {
          return <Link to={`/profile/${username}`}>{username}</Link>;
        }
        return username;
      },
    },
    {
      title: 'E-mail',
      dataIndex: 'email',
      key: 'email',
      width: 180,
    },
    {
      title: 'Papel',
      dataIndex: 'roles',
      key: 'roles',
      width: 200,
      render: (roles: Role[]) => (
        <Space wrap>
          {roles?.map(role => (
            <Tag key={role.id} color="blue">{role.name}</Tag>
          )) || '-'}
        </Space>
      ),
    },
    {
      title: 'Estado',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean, record: UserData) => (
        <Switch
          checked={isActive}
          onChange={(checked) => handleStatusChange(record.id, checked)}
          checkedChildren="Ativo"
          unCheckedChildren="Inativo"
        />
      ),
    },
    {
      title: 'Data de Criação',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString(),
    },
    {
      title: 'Data de Atualização',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString(),
    },
    {
      title: 'Ações',
      key: 'action',
      width: 150,
      render: (_: unknown, record: UserData) => (
        <Space size="middle">
          <Tooltip title="Editar Utilizador">
            <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          </Tooltip>
          <Tooltip title="Eliminar Utilizador">
            <Button icon={<DeleteOutlined />} danger onClick={() => handleDelete(record.id)} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const handleStatusChange = async (id: number, isActive: boolean) => {
    try {
      await updateUserStatus(id, { isActive });
      message.success('Estado atualizado com sucesso');
      fetchUsers(searchForm.getFieldsValue());
    } catch {
      message.error('Falha ao atualizar o estado');
    }
  };

  const handleEdit = (record: UserData) => {
    setEditingRecord(record);
    setIsModalVisible(true);
  };

  const handleDelete = (id: number) => {
    Modal.confirm({
      title: 'Tem a certeza que quer apagar este utilizador?',
      onOk: async () => {
        try {
          await deleteUser(id);
          message.success('Utilizador apagado com sucesso');
          fetchUsers(searchForm.getFieldsValue());
        } catch {
          message.error('Falha ao apagar o utilizador');
        }
      },
    });
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields() as EditFormValues;
      if (editingRecord) {
        await updateUser(editingRecord.id, values);
        message.success('Atualizado com sucesso');
        setIsModalVisible(false);
        form.resetFields();
        setEditingRecord(null);
        fetchUsers(searchForm.getFieldsValue());
      }
    } catch (error: unknown) {
      message.error((error as Error).message || 'Falha ao atualizar');
    }
  };

  return (
    <div className="user-management">
      <Card>
        <div style={{ marginBottom: 16 }}>
          <Form
            form={searchForm}
            onFinish={handleSearch}
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Form.Item name="userId" label="ID do Utilizador">
                  <Input placeholder="Introduza o ID do utilizador" allowClear />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Form.Item name="username" label="Nome de Utilizador">
                  <Input placeholder="Introduza o nome de utilizador" allowClear />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Form.Item name="email" label="E-mail">
                  <Input placeholder="Introduza o e-mail" allowClear />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Button type="primary" htmlType="submit">
                  Pesquisar
                </Button>
              </Col>
            </Row>
          </Form>
        </div>
        <Table columns={columns} dataSource={users} rowKey="id" />
      </Card>

      <Modal
        title={editingRecord ? 'Editar Utilizador' : 'Criar Utilizador'}
        open={isModalVisible}
        onOk={handleOk}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
          setEditingRecord(null);
        }}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" name="userForm">
          <Form.Item
            name="email"
            label="E-mail"
            rules={[{ required: true, message: 'Por favor, introduza o e-mail' }, { type: 'email' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="roleIds"
            label="Papel"
            rules={[{ required: true, message: 'Por favor, selecione o papel' }]}
          >
            <Select
              mode="multiple"
              placeholder="Por favor, selecione o papel"
              optionFilterProp="label"
              options={roles.map(role => ({
                label: role.name,
                value: role.id,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="isProfilePublic"
            label="Perfil Público"
            valuePropName="checked"
          >
            <Switch checkedChildren="Público" unCheckedChildren="Privado" />
          </Form.Item>
          <Form.Item
            name="isActive"
            label="Estado"
            valuePropName="checked"
          >
            <Switch checkedChildren="Ativo" unCheckedChildren="Inativo" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManagement;
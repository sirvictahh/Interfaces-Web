import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, Table, Space, Modal, message, Switch, Tree, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { DataNode } from 'antd/es/tree';
import { getRoles, createRole, updateRole, deleteRole, updateRoleMenus } from '@/services/role';
import { getMenus } from '@/services/menu';
import type { Role } from '@/types/role';
import type { Menu } from '@/types/menu';
import { SearchOutlined, ReloadOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import useAuthStore from '@/stores/useAuthStore';

const RoleManagement: React.FC = () => {
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Role[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Role | null>(null);
  const [selectedMenuIds, setSelectedMenuIds] = useState<React.Key[]>([]);
  const { fetchCurrentUser } = useAuthStore();

  // Obter lista de papéis
  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await getRoles();
      setData(response.result);
    } catch (error: unknown) {
      message.error((error as Error).message || 'Falha ao obter a lista de papéis');
    } finally {
      setLoading(false);
    }
  };

  // Obter lista de menus
  const fetchMenus = async () => {
    try {
      const response = await getMenus();
      setMenus(response.result);
    } catch (error: unknown) {
      message.error((error as Error).message || 'Falha ao obter a lista de menus');
    }
  };

  // Carregamento inicial
  useEffect(() => {
    fetchRoles();
    fetchMenus();
  }, []);

  // Converter dados do menu para o formato necessário para a Tree
  const convertMenusToTreeData = (menus: Menu[]): DataNode[] => {
    return menus.map(menu => ({
      title: menu.name,
      key: menu.id,
      children: menu.children ? convertMenusToTreeData(menu.children) : undefined,
      disabled: !menu.isActive,
    }));
  };

  // Mostrar modal de adicionar/editar
  const showModal = (record?: Role) => {
    setEditingRecord(record || null);
    if (record) {
      form.setFieldsValue(record);
      setSelectedMenuIds(record.menus?.map(menu => menu.id) || []);
    } else {
      form.resetFields();
      setSelectedMenuIds([]);
    }
    setIsModalVisible(true);
  };

  // Lidar com a confirmação do modal
  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      
      if (editingRecord) {
        // 1. Update role details
        await updateRole(editingRecord.id, values);
        // 2. Update role menus separately
        await updateRoleMenus(editingRecord.id, selectedMenuIds as number[]);
        message.success('Papel atualizado com sucesso');
      } else {
        // For new roles, send everything in one payload
        const payload = { ...values, menuIds: selectedMenuIds };
        await createRole(payload);
        message.success('Papel criado com sucesso');
      }

      setIsModalVisible(false);
      await fetchRoles();
      // Atualizar informações do utilizador atual e menus
      await fetchCurrentUser();
    } catch (error: unknown) {
      const errorMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Operação falhou';
      message.error(errorMessage);
    }
  };

  // Definição das colunas da tabela
  const columns: ColumnsType<Role> = [
    {
      title: 'ID do Papel',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: 'Nome do Papel',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: 'Descrição',
      dataIndex: 'description',
      key: 'description',
      width: 200,
    },
    {
      title: 'Estado',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive: boolean) => (
        <Switch
          checked={isActive}
          checkedChildren="Ativo"
          unCheckedChildren="Inativo"
          disabled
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
      title: 'Ações',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space>
          <Tooltip title="Editar Papel">
            <Button icon={<EditOutlined />} onClick={() => showModal(record)} />
          </Tooltip>
          <Tooltip title="Eliminar Papel">
            <Button icon={<DeleteOutlined />} danger onClick={() => handleDelete(record.id)} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // Lidar com a eliminação
  const handleDelete = async (id: number) => {
    try {
      await deleteRole(id);
      message.success('Eliminado com sucesso');
      fetchRoles();
    } catch (error: unknown) {
      message.error((error as Error).message || 'Falha ao eliminar');
    }
  };

  return (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        {/* Formulário de pesquisa */}
        <Form form={searchForm} layout="inline">
          <Form.Item name="name" label="Nome do Papel">
            <Input placeholder="Introduza o nome do papel" allowClear />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" icon={<SearchOutlined />}>
                Pesquisar
              </Button>
              <Button icon={<ReloadOutlined />} onClick={() => searchForm.resetFields()}>
                Repor
              </Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => showModal()}>
                Novo Papel
              </Button>
            </Space>
          </Form.Item>
        </Form>

        {/* Lista de papéis */}
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `Total de ${total} itens`,
          }}
        />

        {/* Modal de adicionar/editar */}
        <Modal
          title={editingRecord ? 'Editar Papel' : 'Novo Papel'}
          open={isModalVisible}
          onOk={handleModalOk}
          onCancel={() => setIsModalVisible(false)}
          width={800}
        >
          <Form form={form} layout="vertical">
            <Form.Item
              name="name"
              label="Nome do Papel"
              rules={[{ required: true, message: 'Por favor, introduza o nome do papel' }]}
            >
              <Input placeholder="Introduza o nome do papel" />
            </Form.Item>
            <Form.Item
              name="code"
              label="Código do Papel"
              rules={[{ required: true, message: 'Por favor, introduza o código do papel' }]}
            >
              <Input placeholder="Introduza um código único (ex: admin, user)" />
            </Form.Item>
            <Form.Item name="description" label="Descrição do Papel">
              <Input.TextArea placeholder="Introduza a descrição do papel" />
            </Form.Item>
            <Form.Item name="isActive" label="Estado" valuePropName="checked" initialValue={true}>
              <Switch checkedChildren="Ativo" unCheckedChildren="Inativo" />
            </Form.Item>
            <Form.Item label="Permissões do Menu">
              <Tree
                checkable
                checkedKeys={selectedMenuIds}
                onCheck={(checked) => {
                  const checkedKeys = Array.isArray(checked) ? checked : checked.checked;
                  setSelectedMenuIds(checkedKeys);
                }}
                treeData={convertMenusToTreeData(menus)}
                defaultExpandAll
              />
            </Form.Item>
          </Form>
        </Modal>
      </Space>
    </Card>
  );
};

export default RoleManagement;
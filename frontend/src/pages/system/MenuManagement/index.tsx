import React, { useState, useEffect } from 'react';
import { Tree, Card, Button, Table, Modal, Form, Input, Select, Space, message, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { Menu } from '@/types/menu';
import { getMenus, createMenu, updateMenu, deleteMenu } from '@/services/menu';

const { Option } = Select;

const MenuManagement: React.FC = () => {
  const [menuList, setMenuList] = useState<Menu[]>([]);
  const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchMenuList();
  }, []);

  const fetchMenuList = async () => {
    try {
      setLoading(true);
      const { result } = await getMenus();
      setMenuList(Array.isArray(result) ? result : []);
    } catch {
      message.error('Falha ao obter a lista de menus');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const formData = {
        ...values,
        status: values.status === 'enabled',
        order: Number(values.order),
      };

      if (selectedMenu) {
        await updateMenu(selectedMenu.id, formData);
        message.success('Atualizado com sucesso');
      } else {
        await createMenu(formData);
        message.success('Criado com sucesso');
      }
      setModalVisible(false);
      form.resetFields();
      fetchMenuList();
    } catch (error: unknown) {
      if (typeof error === 'object' && error !== null && 'name' in error && (error as { name: unknown }).name === 'ValidationError') {
        // This is an Ant Design form validation error, we can ignore it as the fields will show the errors.
      } else {
        message.error('Operação falhou');
      }
    }
  };

  const handleEdit = (menu: Menu) => {
    setSelectedMenu(menu);
    form.setFieldsValue({
      ...menu,
      status: menu.isActive ? 'enabled' : 'disabled',
      order: menu.sort,
    });
    setModalVisible(true);
  };

  const handleDelete = async (menu: Menu) => {
    try {
      await deleteMenu(menu.id);
      message.success('Eliminado com sucesso');
      fetchMenuList();
      setSelectedMenu(null);
    } catch {
      message.error('Falha ao eliminar');
    }
  };

  const treeData = React.useMemo(() => {
    type TreeDataItem = {
      key: React.Key;
      title: string;
      children?: TreeDataItem[];
    };
    const convertToTreeData = (items: Menu[]): TreeDataItem[] => {
      return items.map(item => ({
        key: item.id,
        title: item.name,
        children: item.children ? convertToTreeData(item.children) : undefined,
      }));
    };
    return convertToTreeData(menuList);
  }, [menuList]);

  const findMenuById = (menus: Menu[], id: number): Menu | undefined => {
    for (const menu of menus) {
      if (menu.id === id) {
        return menu;
      }
      if (menu.children) {
        const found = findMenuById(menu.children, id);
        if (found) return found;
      }
    }
    return undefined;
  };

  return (
    <div>
      <Card
        title="Gestão de Menus"
        loading={loading}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => {
            setSelectedMenu(null);
            form.resetFields();
            setModalVisible(true);
          }}>
            Novo Menu
          </Button>
        }
      >
        <div style={{ display: 'flex', gap: 24 }}>
          <Card style={{ width: 300 }} title="Árvore de Menus">
            <Tree
              treeData={treeData}
              defaultExpandAll
              onSelect={(_, { node }) => {
                const menu = findMenuById(menuList, node.key as number);
                if (menu) setSelectedMenu(menu);
              }}
            />
          </Card>
          <Card style={{ flex: 1 }} title="Detalhes do Menu">
            {selectedMenu ? (
              <div>
                <Space style={{ marginBottom: 16 }}>
                  <Button
                    type="primary"
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(selectedMenu)}
                  >
                    Editar
                  </Button>
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => handleDelete(selectedMenu)}
                  >
                    Eliminar
                  </Button>
                </Space>
                <Table
                  columns={[
                    { title: 'Nome do Menu', dataIndex: 'name' },
                    { title: 'Caminho', dataIndex: 'path' },
                    { title: 'Ícone', dataIndex: 'icon' },
                    { title: 'Ordem', dataIndex: 'sort' },
                    { title: 'Estado', dataIndex: 'isActive', render: (isActive) => isActive ? 'Ativo' : 'Inativo' },
                    { title: 'Tipo', dataIndex: 'type' },
                  ]}
                  dataSource={[selectedMenu]}
                  pagination={false}
                  rowKey="id"
                />
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: '#999' }}>
                Selecione um item do menu à esquerda para ver os detalhes
              </div>
            )}
          </Card>
        </div>
      </Card>

      <Modal
        title={selectedMenu ? 'Editar Menu' : 'Novo Menu'}
        open={modalVisible}
        onOk={() => handleSubmit()}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical" initialValues={{ type: 'menu', status: 'enabled', order: 1 }}>
          <Form.Item
            name="name"
            label="Nome do Menu"
            rules={[{ required: true, message: 'Por favor, insira o nome do menu' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="path" label="Caminho">
            <Input />
          </Form.Item>
          <Form.Item name="icon" label="Ícone">
            <Input />
          </Form.Item>
          <Form.Item name="parentId" label="Menu Pai">
            <Select allowClear>
              {menuList.map(menu => (
                <Option key={menu.id} value={menu.id}>
                  {menu.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="order"
            label="Ordem"
            rules={[{ required: true, message: 'Por favor, insira o número de ordem' }]}
          >
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="type"
            label="Tipo"
            rules={[{ required: true, message: 'Por favor, selecione o tipo' }]}
          >
            <Select>
              <Option value="menu">Menu</Option>
              <Option value="button">Botão</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="status"
            label="Estado"
            rules={[{ required: true, message: 'Por favor, selecione o estado' }]}
          >
            <Select>
              <Option value="enabled">Ativo</Option>
              <Option value="disabled">Inativo</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MenuManagement;
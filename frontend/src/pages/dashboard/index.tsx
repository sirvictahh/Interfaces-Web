import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, DatePicker, Spin } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { Column, Pie, Bar } from '@ant-design/plots';
import styled from 'styled-components';

const { RangePicker } = DatePicker;

const StyledCard = styled(Card)`
  margin-bottom: 24px;
`;

// Helper function to generate random numbers
const getRandom = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

interface SalesData {
  month: string;
  sales: number;
}

interface CategoryData {
  type: string;
  value: number;
}

interface StoreRanking {
  name: string;
  sales: number;
}

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
  const [storeRankings, setStoreRankings] = useState<StoreRanking[]>([]);
  const [stats, setStats] = useState({
    totalSales: 0,
    visits: 0,
    payments: 0,
    campaignResult: 0,
  });

  useEffect(() => {
    // Use a timeout to ensure the component has mounted before generating data.
    // This prevents race conditions with the charting library.
    const timer = setTimeout(() => {
      const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
      const generatedSalesData = months.map(month => ({
        month,
        sales: getRandom(200, 1500),
      }));

      const categories = ['Eletrónicos', 'Livros', 'Vestuário', 'Casa e Jardim', 'Brinquedos'];
      const generatedCategoryData = categories.map(category => ({
        type: category,
        value: getRandom(1000, 5000),
      }));

      const generatedStoreRankings = Array.from({ length: 7 }, (_, i) => ({
        name: `Loja nº${i + 1}`,
        sales: getRandom(20000, 40000),
      })).sort((a, b) => b.sales - a.sales);

      setSalesData(generatedSalesData);
      setCategoryData(generatedCategoryData);
      setStoreRankings(generatedStoreRankings);
      setStats({
        totalSales: generatedSalesData.reduce((sum, item) => sum + item.sales, 0) * 10,
        visits: getRandom(5000, 10000),
        payments: getRandom(3000, 7000),
        campaignResult: getRandom(60, 95),
      });

      setLoading(false);
    }, 50); // A small delay is sufficient

    // Cleanup function to clear the timeout if the component unmounts
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 200px)' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Row gutter={24}>
        <Col span={6}>
          <StyledCard>
            <Statistic
              title="Total de Vendas"
              value={stats.totalSales}
              precision={0}
              prefix={
                <div>
                  <div style={{ fontSize: 12 }}>
                    Variação semanal {getRandom(5, 15)}%
                    <ArrowUpOutlined style={{ color: '#f5222d', marginLeft: 4 }} />
                  </div>
                  <div style={{ fontSize: 12 }}>
                    Variação diária {getRandom(5, 15)}%
                    <ArrowDownOutlined style={{ color: '#52c41a', marginLeft: 4 }} />
                  </div>
                </div>
              }
              suffix="€"
            />
            <div style={{ borderTop: '1px solid #f0f0f0', marginTop: 16, paddingTop: 16 }}>
              Vendas diárias {Math.floor(stats.totalSales / 30.44).toLocaleString()}€
            </div>
          </StyledCard>
        </Col>
        <Col span={6}>
          <StyledCard>
            <Statistic title="Número de visitas" value={stats.visits} />
            <div style={{ borderTop: '1px solid #f0f0f0', marginTop: 16, paddingTop: 16 }}>
              Visitas diárias {Math.floor(stats.visits / 30.44).toLocaleString()}
            </div>
          </StyledCard>
        </Col>
        <Col span={6}>
          <StyledCard>
            <Statistic title="Número de pagamentos" value={stats.payments} />
            <div style={{ borderTop: '1px solid #f0f0f0', marginTop: 16, paddingTop: 16 }}>
              Taxa de conversão {stats.visits > 0 ? ((stats.payments / stats.visits) * 100).toFixed(1) : 0}%
            </div>
          </StyledCard>
        </Col>
        <Col span={6}>
          <StyledCard>
            <Statistic title="Resultado das campanhas" value={stats.campaignResult} suffix="%" />
            <div style={{ borderTop: '1px solid #f0f0f0', marginTop: 16, paddingTop: 16 }}>
              Variação semanal {getRandom(1, 5)}%
              <ArrowUpOutlined style={{ color: '#f5222d', marginLeft: 4 }} />
            </div>
          </StyledCard>
        </Col>
      </Row>

      <StyledCard title="Tendência de Vendas" extra={<RangePicker />}>
        <Column data={salesData} xField="month" yField="sales" color="#1890ff" />
      </StyledCard>

      <Row gutter={24}>
        <Col span={12}>
          <StyledCard title="Distribuição de Vendas por Categoria">
            <Pie
              data={categoryData}
              angleField="value"
              colorField="type"
              radius={0.8}
              label={{
                offset: '-50%',
                content: (data) => `${(data.value / stats.totalSales * 100).toFixed(0)}%`,
                style: {
                  textAlign: 'center',
                  fontSize: 14,
                  fill: '#fff',
                },
              }}
              interactions={[{ type: 'element-selected' }, { type: 'element-active' }]}
            />
          </StyledCard>
        </Col>
        <Col span={12}>
          <StyledCard title="Ranking de Vendas por Loja">
            <Bar
              data={storeRankings}
              xField="sales"
              yField="name"
              seriesField="name"
              legend={false}
              yAxis={{
                label: {
                  autoHide: true,
                  autoRotate: false,
                },
              }}
            />
          </StyledCard>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;

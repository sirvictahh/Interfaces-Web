### Visão Geral do Projeto
Este é um projeto de sistema de gestão full-stack baseado em React + NestJS, que adota uma stack tecnológica moderna e as melhores práticas.

#### Stack Tecnológica do Frontend
- React 18
- TypeScript
- Ant Design 5.x
- Zustand (Gestão de Estado)
- React Router DOM 6
- Axios
- Vite 4.x

#### Stack Tecnológica do Backend
- NestJS 10.x
- TypeORM
- MySQL
- Autenticação JWT
- Class Validator
- Documentação de API com Swagger

### Funcionalidades Principais
1. Autenticação e Autorização de Utilizadores
   - Login/Registo
   - Autenticação com token JWT
   - Controlo de permissões de rota
   - Tratamento de páginas 403/404

2. Gestão de Utilizadores
   - Exibição da lista de utilizadores
   - Criar/Editar utilizador
   - Atribuir permissões de papel
   - Gestão de estado do utilizador (ativo/inativo)

3. Gestão de Papéis
   - Exibição da lista de papéis
   - Criar/Editar papel
   - Atribuição de permissões de menu (estrutura em árvore)
   - Gestão de estado do papel

4. Gestão de Menus
   - Exibição de menu em árvore
   - Criar/Editar/Eliminar menu
   - Configuração de ícones de menu (suporta ícones Ant Design)
   - Ordenação e gestão de estado do menu

5. Funcionalidades do Sistema
   - Design de layout responsivo
   - Controlo dinâmico de permissões de rota
   - Gestão de estado global
   - Tratamento de erros unificado
   - Suporte para implementação com Docker

### Requisitos do Ambiente de Desenvolvimento
- Node.js >= 18
- MySQL >= 8.0
- npm ou yarn

### Início Rápido

1. **Clonar o projeto**
```bash
git clone <endereço_do_projeto>
cd <diretoria_do_projeto>
```

2. **Configuração do Backend**
```bash
cd backend

# Instalar dependências
npm install

# Configurar variáveis de ambiente
# Criar um arquivo .env e configurar o seguinte conteúdo:
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_DATABASE=your_database
JWT_SECRET=your_jwt_secret

# Iniciar o servidor de desenvolvimento
npm run start:dev
```

3. **Configuração do Frontend**
```bash
cd frontend

# Instalar dependências
npm install

# Iniciar o servidor de desenvolvimento
npm run dev

### Estrutura do Projeto
```
├── frontend/                # Projeto Frontend
│   ├── src/
│   │   ├── components/     # Componentes comuns
│   │   ├── layout/        # Componentes de layout
│   │   ├── pages/         # Componentes de página
│   │   ├── router/        # Configuração de rotas
│   │   ├── services/      # Serviços de API
│   │   ├── stores/        # Gestão de estado
│   │   ├── types/         # Definições de tipos TypeScript
│   │   └── utils/         # Funções utilitárias
│   └── ...arquivos de configuração
│
└── backend/                # Projeto Backend
   ├── src/
   │   ├── auth/          # Módulo de autenticação
   │   ├── comments/      # Módulo de comentários
   │   └── common/        # Módulo comum
   │   ├── likes/         # Módulo de likes
   │   ├── menus/         # Módulo de menus
   │   ├── profiles/      # Módulo de perfis
   │   ├── roles/         # Módulo de papéis
   │   ├── users/         # Módulo de utilizadores
   └── ...arquivos de configuração
```


### Considerações
1. Certifique-se de que o serviço MySQL está a funcionar corretamente
2. Ao desenvolver o Backend, preste atenção às migrações de base de dados
3. Mantenha a formatação do código uniforme
4. Atualize regularmente as versões dos pacotes de dependências
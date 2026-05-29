# 中小型企业通用 ERP 管理系统

基于 Vue3 + TypeScript + Vite + Element Plus + Node.js + Express + MySQL 的全栈 ERP 管理系统。

## 技术栈

### 前端
- Vue 3.4.x + Composition API
- TypeScript 5.x
- Vite 5.x
- Element Plus 2.4.x
- Pinia 2.x (状态管理)
- Vue Router 4.x (路由管理)
- Axios 1.x (HTTP 客户端)
- Tailwind CSS 3.x

### 后端
- Node.js 18+
- Express 4.x
- TypeScript 5.x
- Prisma 5.x (ORM)
- MySQL 8.0
- Redis 7.x (缓存)
- JWT (认证)
- bcryptjs (密码加密)

## 功能模块

### 1. 登录 & 权限管理
- 账号密码登录、验证码、记住登录、密码重置
- RBAC 权限模型：超级管理员、管理员、部门主管、普通员工、只读账号
- 动态菜单权限、按钮级权限
- 操作日志、登录日志、在线用户管理、强制下线

### 2. 组织 & 员工管理
- 部门架构树形层级管理
- 员工信息录入、岗位绑定、所属部门
- 账号状态启用/禁用
- 员工资料附件上传、批量导入导出

## 快速开始

### 环境要求
- Node.js >= 18
- MySQL >= 8.0
- Redis >= 7.x

### 安装依赖

```bash
npm install
```

### 数据库配置

1. 创建 MySQL 数据库 `erp_system`
2. 修改 `.env` 文件中的数据库连接配置
3. 执行数据库迁移和初始化数据

```bash
npm run prisma:db:push
npm run seed
```

### 启动开发服务器

```bash
npm run dev
```

- 前端: http://localhost:5173
- 后端: http://localhost:3000

### 构建生产版本

```bash
npm run build
```

## 默认账号

| 账号 | 密码 | 角色 |
|------|------|------|
| admin | admin123 | 超级管理员 |

## 项目结构

```
erp-system/
├── src/                    # 前端源码
│   ├── api/                # API 接口
│   ├── assets/             # 静态资源
│   ├── components/         # 公共组件
│   ├── composables/        # 组合式函数
│   ├── directives/         # 自定义指令
│   ├── layouts/            # 布局组件
│   ├── pages/              # 页面组件
│   ├── router/             # 路由配置
│   ├── store/              # 状态管理
│   ├── styles/             # 全局样式
│   ├── utils/              # 工具函数
│   ├── main.ts             # 入口文件
│   └── App.vue             # 根组件
├── api/                    # 后端源码
│   ├── common/             # 公共模块
│   ├── controllers/        # 控制器
│   ├── middleware/         # 中间件
│   ├── services/           # 服务层
│   ├── routes/             # 路由配置
│   └── index.ts            # 入口文件
├── shared/                 # 共享类型定义
├── prisma/                 # Prisma ORM 配置
│   ├── schema.prisma       # 数据模型
│   └── seed.ts             # 初始化数据
├── migrations/             # 数据库迁移脚本
└── uploads/                # 文件上传目录
```

## 关键特性

1. **路由权限控制**：基于用户角色动态生成可访问路由
2. **动态菜单**：根据用户权限从后端获取菜单配置
3. **按钮级权限**：自定义 `v-permission` 指令控制按钮显示
4. **接口签名防篡改**：请求参数签名验证，防止重放攻击
5. **统一返回格式**：所有 API 响应格式统一
6. **全局异常处理**：统一异常捕获和处理
7. **逻辑删除**：所有业务数据支持软删除
8. **操作日志**：自动记录用户操作行为

## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层 (Frontend)"
        A["Vue3 + TypeScript + Vite"]
        B["Element Plus UI 组件库"]
        C["Pinia 状态管理"]
        D["Vue Router 路由管理"]
        E["Axios HTTP 客户端"]
        F["自定义组件/工具函数"]
    end

    subgraph "网关层 (Gateway)"
        G["Nginx 反向代理"]
        H["CORS 跨域处理"]
        I["静态资源服务"]
    end

    subgraph "后端层 (Backend)"
        J["Node.js + Express"]
        K["JWT 认证中间件"]
        L["接口签名校验中间件"]
        M["权限校验中间件"]
        N["统一异常处理"]
        O["操作日志记录"]
    end

    subgraph "服务层 (Services)"
        P["认证服务"]
        Q["用户服务"]
        R["角色服务"]
        S["菜单服务"]
        T["部门服务"]
        U["员工服务"]
        V["日志服务"]
    end

    subgraph "数据层 (Data)"
        W["MySQL 数据库"]
        X["Redis 缓存 (Token/热点数据)"]
        Y["文件存储 (附件上传)"]
    end

    A --> G
    G --> J
    J --> K
    K --> L
    L --> M
    M --> N
    N --> P
    N --> Q
    N --> R
    N --> S
    N --> T
    N --> U
    N --> V
    P --> W
    Q --> W
    R --> W
    S --> W
    T --> W
    U --> W
    V --> W
    P --> X
    U --> Y
```

## 2. 技术描述

### 2.1 前端技术栈
- **框架**：Vue 3.4.x + Composition API
- **语言**：TypeScript 5.x
- **构建工具**：Vite 5.x
- **UI 组件库**：Element Plus 2.4.x
- **状态管理**：Pinia 2.x
- **路由管理**：Vue Router 4.x
- **HTTP 客户端**：Axios 1.x
- **工具库**：Lodash-es、Day.js、xlsx（导出）、js-cookie
- **代码规范**：ESLint + Prettier

### 2.2 后端技术栈
- **运行环境**：Node.js 18+
- **框架**：Express 4.x
- **语言**：TypeScript 5.x
- **ORM**：Prisma 5.x
- **数据库**：MySQL 8.0
- **缓存**：Redis 7.x
- **认证**：JWT (jsonwebtoken)
- **密码加密**：bcryptjs
- **参数校验**：express-validator
- **文件上传**：multer
- **日志**：winston

### 2.3 项目初始化
- 使用 `vite-init` 模板创建项目
- 选择 `vue-express-ts` 模板（Vue + TypeScript + Express 全栈）

## 3. 前端路由定义

| 路由路径 | 页面名称 | 权限标识 | 说明 |
|----------|----------|----------|------|
| `/login` | 登录页 | - | 公开访问 |
| `/reset-password` | 重置密码 | - | 公开访问 |
| `/` | 首页仪表盘 | `dashboard:view` | 需要登录 |
| `/system/user` | 用户管理 | `system:user:view` | 需要登录 |
| `/system/role` | 角色管理 | `system:role:view` | 需要登录 |
| `/system/menu` | 菜单管理 | `system:menu:view` | 需要登录 |
| `/system/dept` | 部门管理 | `system:dept:view` | 需要登录 |
| `/system/employee` | 员工管理 | `system:employee:view` | 需要登录 |
| `/monitor/operation-log` | 操作日志 | `monitor:operation:view` | 需要登录 |
| `/monitor/login-log` | 登录日志 | `monitor:login:view` | 需要登录 |
| `/monitor/online` | 在线用户 | `monitor:online:view` | 需要登录 |

## 4. API 接口定义

### 4.1 统一响应格式

```typescript
interface ApiResponse<T = any> {
  code: number;       // 200: 成功, 401: 未登录, 403: 无权限, 500: 系统错误
  message: string;    // 响应消息
  data: T;            // 响应数据
  timestamp: number;  // 时间戳
}
```

### 4.2 认证相关接口

```typescript
// 登录
interface LoginRequest {
  username: string;
  password: string;
  captcha: string;
  uuid: string;
  rememberMe?: boolean;
}

interface LoginResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  userInfo: UserInfo;
}

// 获取验证码
interface CaptchaResponse {
  uuid: string;
  img: string;  // base64 图片
}

// 获取用户信息
interface UserInfo {
  id: number;
  username: string;
  nickname: string;
  avatar: string;
  roles: string[];
  permissions: string[];
}

// 获取动态菜单
interface MenuItem {
  id: number;
  name: string;
  path: string;
  component: string;
  icon: string;
  parentId: number;
  children?: MenuItem[];
}
```

### 4.3 用户管理接口

```typescript
// 用户列表查询
interface UserListRequest {
  pageNum: number;
  pageSize: number;
  username?: string;
  status?: number;
  deptId?: number;
  startTime?: string;
  endTime?: string;
}

interface UserListResponse {
  list: UserItem[];
  total: number;
  pageNum: number;
  pageSize: number;
}

interface UserItem {
  id: number;
  username: string;
  nickname: string;
  email: string;
  phone: string;
  avatar: string;
  status: number;
  deptId: number;
  deptName: string;
  roles: RoleItem[];
  createTime: string;
}

// 新增用户
interface UserCreateRequest {
  username: string;
  password: string;
  nickname: string;
  email: string;
  phone: string;
  deptId: number;
  roleIds: number[];
  status: number;
}

// 编辑用户
interface UserUpdateRequest {
  id: number;
  nickname: string;
  email: string;
  phone: string;
  deptId: number;
  roleIds: number[];
  status: number;
}
```

### 4.4 角色管理接口

```typescript
interface RoleItem {
  id: number;
  name: string;
  code: string;
  sort: number;
  status: number;
  description: string;
  createTime: string;
}

// 分配权限
interface RolePermissionRequest {
  roleId: number;
  menuIds: number[];
}
```

### 4.5 部门管理接口

```typescript
interface DeptItem {
  id: number;
  name: string;
  parentId: number;
  sort: number;
  status: number;
  leader: string;
  phone: string;
  email: string;
  children?: DeptItem[];
  createTime: string;
}
```

### 4.6 员工管理接口

```typescript
interface EmployeeItem {
  id: number;
  userId: number;
  employeeNo: string;
  name: string;
  gender: number;
  birthday: string;
  idCard: string;
  phone: string;
  email: string;
  deptId: number;
  positionId: number;
  positionName: string;
  entryDate: string;
  status: number;
  attachments: EmployeeAttachment[];
  createTime: string;
}

interface EmployeeAttachment {
  id: number;
  name: string;
  url: string;
  type: string;
  size: number;
  uploadTime: string;
}
```

## 5. 后端架构分层

```mermaid
flowchart TD
    subgraph "客户端"
        A["前端应用"]
    end

    subgraph "中间件层 (Middleware)"
        B["CORS 中间件"]
        C["请求日志中间件"]
        D["JWT 认证中间件"]
        E["接口签名校验中间件"]
        F["权限校验中间件"]
    end

    subgraph "控制器层 (Controller)"
        G["AuthController"]
        H["UserController"]
        I["RoleController"]
        J["MenuController"]
        K["DeptController"]
        L["EmployeeController"]
        M["LogController"]
    end

    subgraph "服务层 (Service)"
        N["AuthService"]
        O["UserService"]
        P["RoleService"]
        Q["MenuService"]
        R["DeptService"]
        S["EmployeeService"]
        T["LogService"]
    end

    subgraph "数据访问层 (Repository)"
        U["Prisma Client"]
    end

    subgraph "基础设施层 (Infrastructure)"
        V["MySQL 数据库"]
        W["Redis 缓存"]
        X["文件存储系统"]
    end

    subgraph "全局处理"
        Y["统一异常处理器"]
        Z["统一响应格式化"]
    end

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    F --> H
    F --> I
    F --> J
    F --> K
    F --> L
    F --> M
    G --> N
    H --> O
    I --> P
    J --> Q
    K --> R
    L --> S
    M --> T
    N --> U
    O --> U
    P --> U
    Q --> U
    R --> U
    S --> U
    T --> U
    U --> V
    U --> W
    S --> X
    G --> Y
    H --> Y
    I --> Y
    J --> Y
    K --> Y
    L --> Y
    M --> Y
    Y --> Z
    Z --> A
```

## 6. 数据模型设计

### 6.1 ER 图

```mermaid
erDiagram
    "sys_user" ||--o{ "sys_user_role" : "拥有"
    "sys_role" ||--o{ "sys_user_role" : "属于"
    "sys_role" ||--o{ "sys_role_menu" : "分配"
    "sys_menu" ||--o{ "sys_role_menu" : "授权"
    "sys_menu" ||--o{ "sys_menu" : "父菜单"
    "sys_dept" ||--o{ "sys_dept" : "上级部门"
    "sys_user" }o--|| "sys_dept" : "所属"
    "sys_employee" }o--|| "sys_user" : "关联账号"
    "sys_employee" }o--|| "sys_dept" : "所属部门"
    "sys_employee" }o--|| "sys_position" : "所属岗位"
    "sys_employee" ||--o{ "sys_employee_attachment" : "拥有"
    "sys_operation_log" }o--|| "sys_user" : "操作人"
    "sys_login_log" }o--|| "sys_user" : "登录人"

    sys_user {
        bigint id PK
        varchar username UK
        varchar password
        varchar nickname
        varchar email
        varchar phone
        varchar avatar
        bigint dept_id FK
        tinyint status
        tinyint deleted
        datetime create_time
        datetime update_time
    }

    sys_role {
        bigint id PK
        varchar name
        varchar code UK
        int sort
        tinyint status
        varchar description
        tinyint deleted
        datetime create_time
    }

    sys_menu {
        bigint id PK
        varchar name
        varchar path
        varchar component
        varchar icon
        bigint parent_id
        varchar permission
        int type
        int sort
        tinyint visible
        tinyint deleted
        datetime create_time
    }

    sys_dept {
        bigint id PK
        varchar name
        bigint parent_id
        int sort
        varchar leader
        varchar phone
        varchar email
        tinyint status
        tinyint deleted
        datetime create_time
    }

    sys_employee {
        bigint id PK
        bigint user_id FK
        varchar employee_no UK
        varchar name
        tinyint gender
        date birthday
        varchar id_card
        varchar phone
        varchar email
        bigint dept_id FK
        bigint position_id FK
        date entry_date
        tinyint status
        tinyint deleted
        datetime create_time
    }

    sys_position {
        bigint id PK
        varchar name
        varchar code
        int sort
        tinyint status
        varchar description
        tinyint deleted
    }

    sys_employee_attachment {
        bigint id PK
        bigint employee_id FK
        varchar name
        varchar url
        varchar type
        bigint size
        datetime upload_time
    }

    sys_operation_log {
        bigint id PK
        bigint user_id FK
        varchar username
        varchar module
        varchar operation
        varchar method
        varchar ip
        varchar location
        int status
        text params
        text error_msg
        int cost_time
        datetime create_time
    }

    sys_login_log {
        bigint id PK
        bigint user_id FK
        varchar username
        varchar ip
        varchar location
        varchar browser
        varchar os
        tinyint status
        varchar msg
        datetime login_time
    }

    sys_user_role {
        bigint user_id FK
        bigint role_id FK
    }

    sys_role_menu {
        bigint role_id FK
        bigint menu_id FK
    }
```

### 6.2 DDL 语句

```sql
-- 创建数据库
CREATE DATABASE IF NOT EXISTS erp_system DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE erp_system;

-- 用户表
CREATE TABLE `sys_user` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(100) NOT NULL COMMENT '密码',
  `nickname` varchar(50) DEFAULT NULL COMMENT '昵称',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `avatar` varchar(255) DEFAULT NULL COMMENT '头像',
  `dept_id` bigint DEFAULT NULL COMMENT '部门ID',
  `status` tinyint DEFAULT 1 COMMENT '状态 0:禁用 1:启用',
  `deleted` tinyint DEFAULT 0 COMMENT '逻辑删除 0:未删除 1:已删除',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  KEY `idx_dept_id` (`dept_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 角色表
CREATE TABLE `sys_role` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '角色ID',
  `name` varchar(50) NOT NULL COMMENT '角色名称',
  `code` varchar(50) NOT NULL COMMENT '角色编码',
  `sort` int DEFAULT 0 COMMENT '排序',
  `status` tinyint DEFAULT 1 COMMENT '状态 0:禁用 1:启用',
  `description` varchar(255) DEFAULT NULL COMMENT '描述',
  `deleted` tinyint DEFAULT 0 COMMENT '逻辑删除',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色表';

-- 菜单表
CREATE TABLE `sys_menu` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '菜单ID',
  `name` varchar(50) NOT NULL COMMENT '菜单名称',
  `path` varchar(200) DEFAULT NULL COMMENT '路由路径',
  `component` varchar(200) DEFAULT NULL COMMENT '组件路径',
  `icon` varchar(50) DEFAULT NULL COMMENT '菜单图标',
  `parent_id` bigint DEFAULT 0 COMMENT '父菜单ID',
  `permission` varchar(100) DEFAULT NULL COMMENT '权限标识',
  `type` tinyint DEFAULT 1 COMMENT '类型 1:目录 2:菜单 3:按钮',
  `sort` int DEFAULT 0 COMMENT '排序',
  `visible` tinyint DEFAULT 1 COMMENT '是否显示 0:隐藏 1:显示',
  `deleted` tinyint DEFAULT 0 COMMENT '逻辑删除',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜单表';

-- 部门表
CREATE TABLE `sys_dept` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '部门ID',
  `name` varchar(50) NOT NULL COMMENT '部门名称',
  `parent_id` bigint DEFAULT 0 COMMENT '父部门ID',
  `sort` int DEFAULT 0 COMMENT '排序',
  `leader` varchar(50) DEFAULT NULL COMMENT '负责人',
  `phone` varchar(20) DEFAULT NULL COMMENT '联系电话',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `status` tinyint DEFAULT 1 COMMENT '状态 0:停用 1:启用',
  `deleted` tinyint DEFAULT 0 COMMENT '逻辑删除',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='部门表';

-- 岗位表
CREATE TABLE `sys_position` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '岗位ID',
  `name` varchar(50) NOT NULL COMMENT '岗位名称',
  `code` varchar(50) NOT NULL COMMENT '岗位编码',
  `sort` int DEFAULT 0 COMMENT '排序',
  `status` tinyint DEFAULT 1 COMMENT '状态 0:禁用 1:启用',
  `description` varchar(255) DEFAULT NULL COMMENT '描述',
  `deleted` tinyint DEFAULT 0 COMMENT '逻辑删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='岗位表';

-- 员工表
CREATE TABLE `sys_employee` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '员工ID',
  `user_id` bigint DEFAULT NULL COMMENT '关联用户ID',
  `employee_no` varchar(50) NOT NULL COMMENT '员工编号',
  `name` varchar(50) NOT NULL COMMENT '姓名',
  `gender` tinyint DEFAULT 1 COMMENT '性别 1:男 2:女',
  `birthday` date DEFAULT NULL COMMENT '出生日期',
  `id_card` varchar(18) DEFAULT NULL COMMENT '身份证号',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `dept_id` bigint DEFAULT NULL COMMENT '部门ID',
  `position_id` bigint DEFAULT NULL COMMENT '岗位ID',
  `entry_date` date DEFAULT NULL COMMENT '入职日期',
  `status` tinyint DEFAULT 1 COMMENT '状态 0:离职 1:在职',
  `deleted` tinyint DEFAULT 0 COMMENT '逻辑删除',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_employee_no` (`employee_no`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_dept_id` (`dept_id`),
  KEY `idx_position_id` (`position_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='员工表';

-- 员工附件表
CREATE TABLE `sys_employee_attachment` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '附件ID',
  `employee_id` bigint NOT NULL COMMENT '员工ID',
  `name` varchar(255) NOT NULL COMMENT '文件名称',
  `url` varchar(500) NOT NULL COMMENT '文件路径',
  `type` varchar(50) DEFAULT NULL COMMENT '文件类型',
  `size` bigint DEFAULT NULL COMMENT '文件大小(字节)',
  `upload_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  PRIMARY KEY (`id`),
  KEY `idx_employee_id` (`employee_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='员工附件表';

-- 用户角色关联表
CREATE TABLE `sys_user_role` (
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `role_id` bigint NOT NULL COMMENT '角色ID',
  PRIMARY KEY (`user_id`,`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户角色关联表';

-- 角色菜单关联表
CREATE TABLE `sys_role_menu` (
  `role_id` bigint NOT NULL COMMENT '角色ID',
  `menu_id` bigint NOT NULL COMMENT '菜单ID',
  PRIMARY KEY (`role_id`,`menu_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='角色菜单关联表';

-- 操作日志表
CREATE TABLE `sys_operation_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '日志ID',
  `user_id` bigint DEFAULT NULL COMMENT '用户ID',
  `username` varchar(50) DEFAULT NULL COMMENT '用户名',
  `module` varchar(50) DEFAULT NULL COMMENT '模块',
  `operation` varchar(100) DEFAULT NULL COMMENT '操作',
  `method` varchar(200) DEFAULT NULL COMMENT '请求方法',
  `ip` varchar(50) DEFAULT NULL COMMENT 'IP地址',
  `location` varchar(100) DEFAULT NULL COMMENT '操作地点',
  `status` tinyint DEFAULT 1 COMMENT '状态 0:失败 1:成功',
  `params` text COMMENT '请求参数',
  `error_msg` text COMMENT '错误消息',
  `cost_time` int DEFAULT NULL COMMENT '耗时(毫秒)',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志表';

-- 登录日志表
CREATE TABLE `sys_login_log` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '日志ID',
  `user_id` bigint DEFAULT NULL COMMENT '用户ID',
  `username` varchar(50) DEFAULT NULL COMMENT '用户名',
  `ip` varchar(50) DEFAULT NULL COMMENT 'IP地址',
  `location` varchar(100) DEFAULT NULL COMMENT '登录地点',
  `browser` varchar(100) DEFAULT NULL COMMENT '浏览器',
  `os` varchar(100) DEFAULT NULL COMMENT '操作系统',
  `status` tinyint DEFAULT 1 COMMENT '状态 0:失败 1:成功',
  `msg` varchar(255) DEFAULT NULL COMMENT '提示消息',
  `login_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '登录时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_login_time` (`login_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='登录日志表';

-- 初始化数据
-- 超级管理员密码: admin123 (需要bcrypt加密)
INSERT INTO `sys_user` (`id`, `username`, `password`, `nickname`, `status`) VALUES
(1, 'admin', '$2a$10$7JB720yubVSZvUI0rEqK/.VqGOZTH.ulu33dHOiBE8ByOhJIrdAu2', '超级管理员', 1);

-- 初始化角色
INSERT INTO `sys_role` (`id`, `name`, `code`, `sort`, `description`) VALUES
(1, '超级管理员', 'admin', 1, '拥有所有权限'),
(2, '管理员', 'manager', 2, '管理用户、角色、部门'),
(3, '部门主管', 'leader', 3, '管理本部门员工'),
(4, '普通员工', 'staff', 4, '普通员工权限'),
(5, '只读账号', 'viewer', 5, '仅可查看数据');

-- 初始化用户角色关联
INSERT INTO `sys_user_role` (`user_id`, `role_id`) VALUES (1, 1);

-- 初始化菜单
INSERT INTO `sys_menu` (`id`, `name`, `path`, `component`, `icon`, `parent_id`, `permission`, `type`, `sort`, `visible`) VALUES
(1, '首页', '/', 'dashboard/index', 'HomeFilled', 0, 'dashboard:view', 2, 1, 1),
(2, '系统管理', '/system', NULL, 'Setting', 0, NULL, 1, 2, 1),
(3, '用户管理', '/system/user', 'system/user/index', 'User', 2, 'system:user:view', 2, 1, 1),
(4, '角色管理', '/system/role', 'system/role/index', 'UserFilled', 2, 'system:role:view', 2, 2, 1),
(5, '菜单管理', '/system/menu', 'system/menu/index', 'Menu', 2, 'system:menu:view', 2, 3, 1),
(6, '部门管理', '/system/dept', 'system/dept/index', 'OfficeBuilding', 2, 'system:dept:view', 2, 4, 1),
(7, '员工管理', '/system/employee', 'system/employee/index', 'Avatar', 2, 'system:employee:view', 2, 5, 1),
(8, '系统监控', '/monitor', NULL, 'Monitor', 0, NULL, 1, 3, 1),
(9, '操作日志', '/monitor/operation-log', 'monitor/operation-log/index', 'Document', 8, 'monitor:operation:view', 2, 1, 1),
(10, '登录日志', '/monitor/login-log', 'monitor/login-log/index', 'Notebook', 8, 'monitor:login:view', 2, 2, 1),
(11, '在线用户', '/monitor/online', 'monitor/online/index', 'User', 8, 'monitor:online:view', 2, 3, 1);

-- 初始化按钮权限
INSERT INTO `sys_menu` (`id`, `name`, `path`, `component`, `icon`, `parent_id`, `permission`, `type`, `sort`, `visible`) VALUES
(12, '用户新增', NULL, NULL, NULL, 3, 'system:user:add', 3, 1, 0),
(13, '用户编辑', NULL, NULL, NULL, 3, 'system:user:edit', 3, 2, 0),
(14, '用户删除', NULL, NULL, NULL, 3, 'system:user:delete', 3, 3, 0),
(15, '用户导出', NULL, NULL, NULL, 3, 'system:user:export', 3, 4, 0),
(16, '角色新增', NULL, NULL, NULL, 4, 'system:role:add', 3, 1, 0),
(17, '角色编辑', NULL, NULL, NULL, 4, 'system:role:edit', 3, 2, 0),
(18, '角色删除', NULL, NULL, NULL, 4, 'system:role:delete', 3, 3, 0),
(19, '部门新增', NULL, NULL, NULL, 6, 'system:dept:add', 3, 1, 0),
(20, '部门编辑', NULL, NULL, NULL, 6, 'system:dept:edit', 3, 2, 0),
(21, '部门停用', NULL, NULL, NULL, 6, 'system:dept:disable', 3, 3, 0),
(22, '员工新增', NULL, NULL, NULL, 7, 'system:employee:add', 3, 1, 0),
(23, '员工编辑', NULL, NULL, NULL, 7, 'system:employee:edit', 3, 2, 0),
(24, '员工删除', NULL, NULL, NULL, 7, 'system:employee:delete', 3, 3, 0),
(25, '员工导出', NULL, NULL, NULL, 7, 'system:employee:export', 3, 4, 0),
(26, '员工导入', NULL, NULL, NULL, 7, 'system:employee:import', 3, 5, 0),
(27, '强制下线', NULL, NULL, NULL, 11, 'monitor:online:forceLogout', 3, 1, 0);

-- 初始化部门
INSERT INTO `sys_dept` (`id`, `name`, `parent_id`, `sort`, `leader`, `phone`, `email`, `status`) VALUES
(1, '总公司', 0, 1, '张三', '13800138000', 'hr@company.com', 1),
(2, '技术部', 1, 1, '李四', '13800138001', 'tech@company.com', 1),
(3, '市场部', 1, 2, '王五', '13800138002', 'market@company.com', 1),
(4, '人事部', 1, 3, '赵六', '13800138003', 'hr@company.com', 1),
(5, '财务部', 1, 4, '钱七', '13800138004', 'finance@company.com', 1),
(6, '前端组', 2, 1, '孙八', '13800138005', 'frontend@company.com', 1),
(7, '后端组', 2, 2, '周九', '13800138006', 'backend@company.com', 1);

-- 初始化岗位
INSERT INTO `sys_position` (`id`, `name`, `code`, `sort`, `description`) VALUES
(1, '总经理', 'general_manager', 1, '公司总经理'),
(2, '技术总监', 'tech_director', 2, '技术部门总监'),
(3, '前端工程师', 'frontend_engineer', 3, '前端开发工程师'),
(4, '后端工程师', 'backend_engineer', 4, '后端开发工程师'),
(5, '市场经理', 'market_manager', 5, '市场部经理'),
(6, '人事专员', 'hr_specialist', 6, '人事专员'),
(7, '会计', 'accountant', 7, '财务会计');
```

## 7. 关键技术实现方案

### 7.1 接口签名防篡改

**签名规则：**
1. 将所有请求参数（除 `sign` 外）按参数名 ASCII 码从小到大排序
2. 使用 `&` 拼接成 `key=value` 格式字符串
3. 末尾拼接 `&appSecret=xxx`
4. 进行 MD5 加密并转大写
5. 请求头携带 `timestamp`、`nonce`、`appId`、`sign`

**签名验证中间件：**
```typescript
// 1. 校验时间戳，防止重放攻击（5分钟内有效）
// 2. 校验 nonce 唯一性（Redis 缓存）
// 3. 按规则生成签名并比对
```

### 7.2 动态菜单实现

1. 登录成功后获取用户角色对应的菜单树
2. 前端根据 `component` 路径动态注册路由
3. 使用 `addRoute` 动态添加可访问路由
4. 菜单状态存储在 Pinia 中持久化

### 7.3 按钮级权限控制

1. 自定义全局指令 `v-permission="'system:user:add'"`
2. 自定义全局方法 `hasPermission('system:user:add')`
3. 路由守卫中校验页面权限
4. API 接口层面做权限二次校验

### 7.4 逻辑删除实现

1. 所有业务表增加 `deleted` 字段（0: 未删除, 1: 已删除）
2. Prisma Schema 中使用 `@@map` 配置软删除
3. 查询时自动带上 `deleted = 0` 条件
4. 删除操作实际更新 `deleted` 字段为 1

### 7.5 在线用户管理

1. Token 存储在 Redis 中，设置过期时间
2. 用户心跳机制（每30秒更新一次在线状态）
3. 强制下线：删除 Redis 中的 Token
4. 中间件校验 Token 是否存在于 Redis

### 7.6 表格筛选排序导出

1. 封装通用表格组件，支持多条件筛选
2. 支持单列排序和多列排序
3. 使用 `xlsx` 库实现导出 Excel
4. 支持自定义导出列和格式

### 7.7 表单校验

1. 使用 Element Plus 的 `el-form` 表单校验
2. 封装通用校验规则工具函数
3. 支持异步校验（如用户名唯一性）
4. 支持自定义校验规则

### 7.8 弹窗封装

1. 封装通用弹窗组件 `BaseDialog`
2. 支持拖拽、全屏、确认/取消按钮
3. 支持表单弹窗、详情弹窗等多种模式
4. 封装可复用的业务弹窗组件

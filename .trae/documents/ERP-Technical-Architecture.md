## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层 (Vue3 + TypeScript + Vite)"
        "Vue Router 动态路由" --> "Pinia 状态管理"
        "Pinia 状态管理" --> "Axios 请求封装"
        "Element Plus 组件库" --> "自定义指令 v-permission"
        "Axios 请求封装" --> "接口签名拦截器"
    end

    subgraph "后端层 (Node.js + Express)"
        "Express 路由" --> "中间件层"
        "中间件层" --> "Controller 层"
        "Controller 层" --> "Service 层"
        "Service 层" --> "Repository 层"
    end

    subgraph "中间件层"
        "JWT 认证" --> "接口签名校验"
        "接口签名校验" --> "RBAC 权限校验"
        "RBAC 权限校验" --> "操作日志记录"
    end

    subgraph "数据层 (MySQL)"
        "Repository 层" --> "MySQL 主库"
        "MySQL 主库" --> "MySQL 从库(读写分离预留)"
    end

    "Axios 请求封装" --> "Express 路由"
```

---

## 2. 技术说明

- **前端**：Vue3@3 + TypeScript@5 + Vite@5 + Element Plus@2 + Pinia + Vue Router@4
- **初始化工具**：create-vue (Vite 脚手架)
- **后端**：Node.js@18 + Express@4 + TypeScript
- **数据库**：MySQL 8.0（分表分库基础设计预留、逻辑删除）
- **ORM**：TypeORM（支持分库分表、逻辑删除装饰器）
- **认证**：JWT (jsonwebtoken) + bcrypt 密码加密
- **验证码**：svg-captcha 图形验证码生成
- **文件上传**：multer 处理文件上传
- **Excel 导入导出**：exceljs
- **接口签名**：HMAC-SHA256 签名防篡改

---

## 3. 路由定义

### 3.1 前端路由

| 路由路径 | 用途 | 权限标识 |
|---------|------|---------|
| /login | 登录页 | 公开 |
| / | 系统主页/仪表盘 | 已登录 |
| /system/role | 角色管理 | system:role:list |
| /system/menu | 菜单管理 | system:menu:list |
| /system/dept | 部门管理 | system:dept:list |
| /system/employee | 员工管理 | system:employee:list |
| /log/operation | 操作日志 | log:operation:list |
| /log/login | 登录日志 | log:login:list |
| /system/online | 在线用户 | system:online:list |

### 3.2 后端 API 路由

| 方法 | 路由路径 | 用途 | 权限标识 |
|------|---------|------|---------|
| POST | /api/auth/login | 登录 | 公开 |
| POST | /api/auth/logout | 退出登录 | 已登录 |
| POST | /api/auth/refresh | 刷新 Token | 已登录 |
| POST | /api/auth/reset-password | 重置密码 | 公开 |
| GET | /api/auth/captcha | 获取验证码 | 公开 |
| GET | /api/auth/userinfo | 获取当前用户信息 | 已登录 |
| GET | /api/auth/menus | 获取当前用户菜单 | 已登录 |
| GET | /api/roles | 角色列表 | system:role:list |
| POST | /api/roles | 新增角色 | system:role:add |
| PUT | /api/roles/:id | 编辑角色 | system:role:edit |
| DELETE | /api/roles/:id | 删除角色 | system:role:delete |
| GET | /api/menus | 菜单列表 | system:menu:list |
| POST | /api/menus | 新增菜单 | system:menu:add |
| PUT | /api/menus/:id | 编辑菜单 | system:menu:edit |
| DELETE | /api/menus/:id | 删除菜单 | system:menu:delete |
| GET | /api/depts | 部门树 | system:dept:list |
| POST | /api/depts | 新增部门 | system:dept:add |
| PUT | /api/depts/:id | 编辑部门 | system:dept:edit |
| PUT | /api/depts/:id/status | 停用/启用部门 | system:dept:edit |
| DELETE | /api/depts/:id | 删除部门 | system:dept:delete |
| GET | /api/employees | 员工列表(分页) | system:employee:list |
| POST | /api/employees | 新增员工 | system:employee:add |
| PUT | /api/employees/:id | 编辑员工 | system:employee:edit |
| DELETE | /api/employees/:id | 删除员工 | system:employee:delete |
| PUT | /api/employees/:id/status | 启用/禁用账号 | system:employee:edit |
| POST | /api/employees/import | 批量导入 | system:employee:import |
| GET | /api/employees/export | 批量导出 | system:employee:export |
| POST | /api/employees/:id/attachments | 上传附件 | system:employee:edit |
| GET | /api/logs/operation | 操作日志列表 | log:operation:list |
| GET | /api/logs/login | 登录日志列表 | log:login:list |
| GET | /api/online-users | 在线用户列表 | system:online:list |
| DELETE | /api/online-users/:id | 强制下线 | system:online:force |

---

## 4. API 数据格式

### 4.1 统一返回格式

```typescript
interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
```

### 4.2 接口签名规则

- 前端每次请求携带 `X-Timestamp`、`X-Nonce`、`X-Sign` 请求头
- 签名算法：`HMAC-SHA256(secret, method + path + timestamp + nonce + body)`
- 后端校验时间戳有效期（5分钟内）、Nonce 唯一性、签名正确性

---

## 5. 服务端架构图

```mermaid
graph LR
    subgraph "Controller 层"
        "AuthController" --> "RoleController"
        "RoleController" --> "MenuController"
        "MenuController" --> "DeptController"
        "DeptController" --> "EmployeeController"
        "EmployeeController" --> "LogController"
    end

    subgraph "Service 层"
        "AuthService" --> "RoleService"
        "RoleService" --> "MenuService"
        "MenuService" --> "DeptService"
        "DeptService" --> "EmployeeService"
        "EmployeeService" --> "LogService"
    end

    subgraph "Repository 层 (TypeORM)"
        "UserRepo" --> "RoleRepo"
        "RoleRepo" --> "MenuRepo"
        "MenuRepo" --> "DeptRepo"
        "DeptRepo" --> "EmployeeRepo"
        "EmployeeRepo" --> "LogRepo"
    end

    "Controller 层" --> "Service 层"
    "Service 层" --> "Repository 层"
    "Repository 层" --> "MySQL"
```

---

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "sys_user" ||--o{ "sys_user_role" : "has"
    "sys_role" ||--o{ "sys_user_role" : "has"
    "sys_role" ||--o{ "sys_role_menu" : "has"
    "sys_menu" ||--o{ "sys_role_menu" : "has"
    "sys_menu" ||--o{ "sys_menu" : "parent"
    "sys_dept" ||--o{ "sys_dept" : "parent"
    "sys_dept" ||--o{ "sys_employee" : "belongs"
    "sys_employee" ||--|| "sys_user" : "bound"
    "sys_employee" ||--o{ "emp_attachment" : "has"

    "sys_user" {
        bigint id PK
        varchar username
        varchar password
        varchar salt
        varchar email
        varchar phone
        tinyint status
        tinyint is_deleted
        datetime created_at
        datetime updated_at
    }

    "sys_role" {
        bigint id PK
        varchar role_name
        varchar role_key
        tinyint sort
        tinyint status
        tinyint is_deleted
        datetime created_at
        datetime updated_at
    }

    "sys_menu" {
        bigint id PK
        bigint parent_id
        varchar menu_name
        varchar path
        varchar component
        varchar icon
        varchar permission
        tinyint menu_type
        tinyint sort
        tinyint visible
        tinyint status
        tinyint is_deleted
        datetime created_at
        datetime updated_at
    }

    "sys_user_role" {
        bigint id PK
        bigint user_id FK
        bigint role_id FK
    }

    "sys_role_menu" {
        bigint id PK
        bigint role_id FK
        bigint menu_id FK
    }

    "sys_dept" {
        bigint id PK
        bigint parent_id
        varchar dept_name
        varchar leader
        tinyint sort
        tinyint status
        tinyint is_deleted
        datetime created_at
        datetime updated_at
    }

    "sys_employee" {
        bigint id PK
        varchar emp_name
        varchar emp_no
        varchar gender
        varchar phone
        varchar email
        bigint dept_id FK
        varchar position
        date hire_date
        tinyint status
        tinyint is_deleted
        datetime created_at
        datetime updated_at
    }

    "emp_attachment" {
        bigint id PK
        bigint emp_id FK
        varchar file_name
        varchar file_path
        bigint file_size
        varchar file_type
        tinyint is_deleted
        datetime created_at
    }

    "sys_operation_log" {
        bigint id PK
        bigint user_id
        varchar module
        varchar action
        varchar method
        varchar url
        varchar ip
        json params
        tinyint status
        tinyint is_deleted
        datetime created_at
    }

    "sys_login_log" {
        bigint id PK
        varchar username
        varchar ip
        varchar location
        varchar browser
        varchar os
        tinyint status
        varchar message
        datetime login_time
    }
```

### 6.2 数据定义语言 (DDL)

```sql
CREATE DATABASE IF NOT EXISTS erp_system DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE erp_system;

-- 用户表
CREATE TABLE sys_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(200) NOT NULL,
    salt VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-禁用',
    is_deleted TINYINT NOT NULL DEFAULT 0 COMMENT '逻辑删除 0-未删除 1-已删除',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_status (status)
) ENGINE=InnoDB COMMENT='系统用户表';

-- 角色表
CREATE TABLE sys_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(50) NOT NULL,
    role_key VARCHAR(50) NOT NULL UNIQUE,
    sort TINYINT NOT NULL DEFAULT 0,
    status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-禁用',
    is_deleted TINYINT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_role_key (role_key)
) ENGINE=InnoDB COMMENT='角色表';

-- 菜单表
CREATE TABLE sys_menu (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parent_id BIGINT NOT NULL DEFAULT 0 COMMENT '父菜单ID 0为顶级',
    menu_name VARCHAR(50) NOT NULL,
    path VARCHAR(200),
    component VARCHAR(200),
    icon VARCHAR(100),
    permission VARCHAR(100) COMMENT '权限标识 如 system:user:add',
    menu_type TINYINT NOT NULL COMMENT '1-目录 2-菜单 3-按钮',
    sort TINYINT NOT NULL DEFAULT 0,
    visible TINYINT NOT NULL DEFAULT 1 COMMENT '1-显示 0-隐藏',
    status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-禁用',
    is_deleted TINYINT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_parent_id (parent_id),
    INDEX idx_permission (permission)
) ENGINE=InnoDB COMMENT='菜单权限表';

-- 用户-角色关联表
CREATE TABLE sys_user_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    UNIQUE KEY uk_user_role (user_id, role_id),
    INDEX idx_user_id (user_id),
    INDEX idx_role_id (role_id)
) ENGINE=InnoDB COMMENT='用户角色关联表';

-- 角色-菜单关联表
CREATE TABLE sys_role_menu (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    role_id BIGINT NOT NULL,
    menu_id BIGINT NOT NULL,
    UNIQUE KEY uk_role_menu (role_id, menu_id),
    INDEX idx_role_id (role_id),
    INDEX idx_menu_id (menu_id)
) ENGINE=InnoDB COMMENT='角色菜单关联表';

-- 部门表
CREATE TABLE sys_dept (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parent_id BIGINT NOT NULL DEFAULT 0 COMMENT '父部门ID 0为顶级',
    dept_name VARCHAR(50) NOT NULL,
    leader VARCHAR(50),
    sort TINYINT NOT NULL DEFAULT 0,
    status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-停用',
    is_deleted TINYINT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_parent_id (parent_id)
) ENGINE=InnoDB COMMENT='部门表';

-- 员工表
CREATE TABLE sys_employee (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    emp_name VARCHAR(50) NOT NULL,
    emp_no VARCHAR(30) NOT NULL UNIQUE,
    gender VARCHAR(10) COMMENT '男/女/其他',
    phone VARCHAR(20),
    email VARCHAR(100),
    dept_id BIGINT NOT NULL,
    position VARCHAR(50),
    hire_date DATE,
    status TINYINT NOT NULL DEFAULT 1 COMMENT '1-在职 0-离职',
    is_deleted TINYINT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_emp_no (emp_no),
    INDEX idx_dept_id (dept_id),
    INDEX idx_status (status)
) ENGINE=InnoDB COMMENT='员工表';

-- 员工附件表
CREATE TABLE emp_attachment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    emp_id BIGINT NOT NULL,
    file_name VARCHAR(200) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NOT NULL DEFAULT 0,
    file_type VARCHAR(50),
    is_deleted TINYINT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_emp_id (emp_id)
) ENGINE=InnoDB COMMENT='员工附件表';

-- 操作日志表
CREATE TABLE sys_operation_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    module VARCHAR(50),
    action VARCHAR(50),
    method VARCHAR(10),
    url VARCHAR(200),
    ip VARCHAR(50),
    params JSON,
    status TINYINT NOT NULL DEFAULT 1 COMMENT '1-成功 0-失败',
    is_deleted TINYINT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_module (module),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB COMMENT='操作日志表';

-- 登录日志表
CREATE TABLE sys_login_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50),
    ip VARCHAR(50),
    location VARCHAR(100),
    browser VARCHAR(100),
    os VARCHAR(100),
    status TINYINT NOT NULL COMMENT '1-成功 0-失败',
    message VARCHAR(200),
    login_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_login_time (login_time)
) ENGINE=InnoDB COMMENT='登录日志表';

-- 初始化超级管理员 (密码: admin123, bcrypt加密)
INSERT INTO sys_user (username, password, salt, status) VALUES ('admin', '$2b$10$placeholder_bcrypt_hash', 'random_salt', 1);

-- 初始化角色
INSERT INTO sys_role (role_name, role_key, sort, status) VALUES
('超级管理员', 'super_admin', 1, 1),
('管理员', 'admin', 2, 1),
('部门主管', 'dept_leader', 3, 1),
('普通员工', 'employee', 4, 1),
('只读账号', 'readonly', 5, 1);

-- 初始化顶级部门
INSERT INTO sys_dept (parent_id, dept_name, leader, sort, status) VALUES
(0, '总公司', 'admin', 1, 1);

-- 初始化菜单
INSERT INTO sys_menu (parent_id, menu_name, path, component, icon, permission, menu_type, sort, visible, status) VALUES
(0, '系统主页', '/dashboard', 'dashboard/index', 'HomeFilled', '', 2, 1, 1, 1),
(0, '系统管理', '/system', NULL, 'Setting', '', 1, 2, 1, 1),
(0, '日志管理', '/log', NULL, 'Document', '', 1, 3, 1, 1);

SET @system_menu_id = (SELECT id FROM sys_menu WHERE menu_name = '系统管理' LIMIT 1);
INSERT INTO sys_menu (parent_id, menu_name, path, component, icon, permission, menu_type, sort, visible, status) VALUES
(@system_menu_id, '角色管理', 'role', 'system/role/index', 'UserFilled', 'system:role:list', 2, 1, 1, 1),
(@system_menu_id, '菜单管理', 'menu', 'system/menu/index', 'Menu', 'system:menu:list', 2, 2, 1, 1),
(@system_menu_id, '部门管理', 'dept', 'system/dept/index', 'OfficeBuilding', 'system:dept:list', 2, 3, 1, 1),
(@system_menu_id, '员工管理', 'employee', 'system/employee/index', 'Avatar', 'system:employee:list', 2, 4, 1, 1),
(@system_menu_id, '在线用户', 'online', 'system/online/index', 'Monitor', 'system:online:list', 2, 5, 1, 1);

SET @log_menu_id = (SELECT id FROM sys_menu WHERE menu_name = '日志管理' LIMIT 1);
INSERT INTO sys_menu (parent_id, menu_name, path, component, icon, permission, menu_type, sort, visible, status) VALUES
(@log_menu_id, '操作日志', 'operation', 'log/operation/index', 'List', 'log:operation:list', 2, 1, 1, 1),
(@log_menu_id, '登录日志', 'login', 'log/login/index', 'Key', 'log:login:list', 2, 2, 1, 1);
```

---

## 7. 项目目录结构

### 7.1 前端项目结构

```
erp-web/
├── public/
├── src/
│   ├── api/                  # API 请求封装
│   │   ├── auth.ts
│   │   ├── role.ts
│   │   ├── menu.ts
│   │   ├── dept.ts
│   │   ├── employee.ts
│   │   └── log.ts
│   ├── assets/               # 静态资源
│   ├── components/            # 全局公共组件
│   │   ├── TableFilter/       # 表格筛选组件
│   │   ├── ImportExport/      # 导入导出组件
│   │   └── Upload/            # 上传组件
│   ├── composables/           # 组合式函数
│   │   ├── useTable.ts        # 表格通用逻辑
│   │   └── usePermission.ts   # 权限校验逻辑
│   ├── directives/            # 自定义指令
│   │   └── permission.ts      # v-permission 按钮级权限
│   ├── layout/                # 布局组件
│   │   ├── index.vue          # 主布局
│   │   ├── Sidebar.vue        # 侧边栏
│   │   ├── Navbar.vue         # 顶部导航
│   │   └── TagsView.vue       # 标签页
│   ├── router/                # 路由配置
│   │   ├── index.ts
│   │   ├── guards.ts          # 路由守卫
│   │   └── dynamicRoutes.ts   # 动态路由
│   ├── stores/                # Pinia 状态管理
│   │   ├── user.ts
│   │   ├── permission.ts
│   │   └── app.ts
│   ├── styles/                # 全局样式
│   ├── utils/                 # 工具函数
│   │   ├── request.ts         # Axios 封装
│   │   ├── sign.ts            # 接口签名
│   │   └── auth.ts            # Token 管理
│   └── views/                 # 页面组件
│       ├── login/
│       ├── dashboard/
│       ├── system/
│       │   ├── role/
│       │   ├── menu/
│       │   ├── dept/
│       │   ├── employee/
│       │   └── online/
│       └── log/
│           ├── operation/
│           └── login/
├── package.json
├── vite.config.ts
└── tsconfig.json
```

### 7.2 后端项目结构

```
erp-server/
├── src/
│   ├── config/                # 配置
│   │   ├── database.ts
│   │   └── auth.ts
│   ├── middleware/             # 中间件
│   │   ├── auth.ts            # JWT 认证
│   │   ├── signVerify.ts      # 接口签名校验
│   │   ├── rbac.ts            # RBAC 权限校验
│   │   └── operationLog.ts    # 操作日志记录
│   ├── controller/            # 控制器
│   │   ├── authController.ts
│   │   ├── roleController.ts
│   │   ├── menuController.ts
│   │   ├── deptController.ts
│   │   ├── employeeController.ts
│   │   └── logController.ts
│   ├── service/               # 业务逻辑层
│   │   ├── authService.ts
│   │   ├── roleService.ts
│   │   ├── menuService.ts
│   │   ├── deptService.ts
│   │   ├── employeeService.ts
│   │   └── logService.ts
│   ├── repository/            # 数据访问层
│   │   ├── userRepo.ts
│   │   ├── roleRepo.ts
│   │   ├── menuRepo.ts
│   │   ├── deptRepo.ts
│   │   ├── employeeRepo.ts
│   │   └── logRepo.ts
│   ├── entity/                # TypeORM 实体
│   │   ├── User.ts
│   │   ├── Role.ts
│   │   ├── Menu.ts
│   │   ├── UserRole.ts
│   │   ├── RoleMenu.ts
│   │   ├── Dept.ts
│   │   ├── Employee.ts
│   │   ├── EmpAttachment.ts
│   │   ├── OperationLog.ts
│   │   └── LoginLog.ts
│   ├── dto/                   # 数据传输对象
│   ├── utils/                 # 工具函数
│   │   ├── response.ts        # 统一返回格式
│   │   ├── bcrypt.ts          # 密码加密
│   │   └── sign.ts            # 签名工具
│   ├── routes/                # 路由注册
│   │   └── index.ts
│   └── app.ts                 # 应用入口
├── uploads/                   # 上传文件目录
├── package.json
└── tsconfig.json
```

import './bootstrap.js'
import mysql from 'mysql2/promise'
import { hashPassword } from './utils/bcrypt.js'

async function initDatabase() {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env

  const connection = await mysql.createConnection({
    host: DB_HOST || 'localhost',
    port: Number(DB_PORT) || 3306,
    user: DB_USER || 'root',
    password: DB_PASSWORD || '',
  })

  console.log('Connected to MySQL server')

  await connection.execute(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME || 'erp_system'}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
  await connection.changeUser({ database: DB_NAME || 'erp_system' })
  console.log(`Database "${DB_NAME || 'erp_system'}" created/verified`)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sys_user (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) NOT NULL UNIQUE,
      password VARCHAR(200) NOT NULL,
      salt VARCHAR(50) NOT NULL,
      email VARCHAR(100),
      phone VARCHAR(20),
      status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-禁用',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_username (username),
      INDEX idx_status (status)
    ) ENGINE=InnoDB COMMENT='系统用户表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sys_role (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      role_name VARCHAR(50) NOT NULL,
      role_key VARCHAR(50) NOT NULL UNIQUE,
      sort TINYINT NOT NULL DEFAULT 0,
      status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-禁用',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_role_key (role_key)
    ) ENGINE=InnoDB COMMENT='角色表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sys_menu (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      parent_id BIGINT NOT NULL DEFAULT 0 COMMENT '父菜单ID 0为顶级',
      menu_name VARCHAR(50) NOT NULL,
      path VARCHAR(200),
      component VARCHAR(200),
      icon VARCHAR(100),
      permission VARCHAR(100) COMMENT '权限标识',
      menu_type TINYINT NOT NULL COMMENT '1-目录 2-菜单 3-按钮',
      sort TINYINT NOT NULL DEFAULT 0,
      visible TINYINT NOT NULL DEFAULT 1 COMMENT '1-显示 0-隐藏',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-禁用',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_parent_id (parent_id),
      INDEX idx_permission (permission)
    ) ENGINE=InnoDB COMMENT='菜单权限表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sys_user_role (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      user_id BIGINT NOT NULL,
      role_id BIGINT NOT NULL,
      UNIQUE KEY uk_user_role (user_id, role_id),
      INDEX idx_user_id (user_id),
      INDEX idx_role_id (role_id)
    ) ENGINE=InnoDB COMMENT='用户角色关联表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sys_role_menu (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      role_id BIGINT NOT NULL,
      menu_id BIGINT NOT NULL,
      UNIQUE KEY uk_role_menu (role_id, menu_id),
      INDEX idx_role_id (role_id),
      INDEX idx_menu_id (menu_id)
    ) ENGINE=InnoDB COMMENT='角色菜单关联表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sys_dept (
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
    ) ENGINE=InnoDB COMMENT='部门表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sys_employee (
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
    ) ENGINE=InnoDB COMMENT='员工表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS emp_attachment (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      emp_id BIGINT NOT NULL,
      file_name VARCHAR(200) NOT NULL,
      file_path VARCHAR(500) NOT NULL,
      file_size BIGINT NOT NULL DEFAULT 0,
      file_type VARCHAR(50),
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_emp_id (emp_id)
    ) ENGINE=InnoDB COMMENT='员工附件表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sys_operation_log (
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
    ) ENGINE=InnoDB COMMENT='操作日志表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sys_login_log (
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
    ) ENGINE=InnoDB COMMENT='登录日志表'
  `)

  console.log('All tables created/verified')

  const [userRows] = await connection.execute('SELECT id FROM sys_user WHERE username = ?', ['admin'])
  if ((userRows as any[]).length === 0) {
    const { hash, salt } = await hashPassword('admin123')
    await connection.execute(
      'INSERT INTO sys_user (username, password, salt, status) VALUES (?, ?, ?, 1)',
      ['admin', hash, salt]
    )
    console.log('Super admin created (username: admin, password: admin123)')
  }

  const [roleRows] = await connection.execute('SELECT id FROM sys_role WHERE role_key = ?', ['super_admin'])
  if ((roleRows as any[]).length === 0) {
    await connection.execute(
      'INSERT INTO sys_role (role_name, role_key, sort, status) VALUES (?, ?, ?, 1)',
      ['超级管理员', 'super_admin', 1]
    )
    await connection.execute(
      'INSERT INTO sys_role (role_name, role_key, sort, status) VALUES (?, ?, ?, 1)',
      ['管理员', 'admin', 2]
    )
    await connection.execute(
      'INSERT INTO sys_role (role_name, role_key, sort, status) VALUES (?, ?, ?, 1)',
      ['部门主管', 'dept_leader', 3]
    )
    await connection.execute(
      'INSERT INTO sys_role (role_name, role_key, sort, status) VALUES (?, ?, ?, 1)',
      ['普通员工', 'employee', 4]
    )
    await connection.execute(
      'INSERT INTO sys_role (role_name, role_key, sort, status) VALUES (?, ?, ?, 1)',
      ['只读账号', 'readonly', 5]
    )
    console.log('Default roles created')
  }

  const [adminUser] = await connection.execute('SELECT id FROM sys_user WHERE username = ?', ['admin'])
  const [superAdminRole] = await connection.execute('SELECT id FROM sys_role WHERE role_key = ?', ['super_admin'])
  const adminUserId = (adminUser as any[])[0]?.id
  const superAdminRoleId = (superAdminRole as any[])[0]?.id
  if (adminUserId && superAdminRoleId) {
    const [existing] = await connection.execute(
      'SELECT id FROM sys_user_role WHERE user_id = ? AND role_id = ?',
      [adminUserId, superAdminRoleId]
    )
    if ((existing as any[]).length === 0) {
      await connection.execute('INSERT INTO sys_user_role (user_id, role_id) VALUES (?, ?)', [adminUserId, superAdminRoleId])
      console.log('Admin user linked to super_admin role')
    }
  }

  const [deptRows] = await connection.execute('SELECT id FROM sys_dept WHERE dept_name = ? AND parent_id = 0', ['总公司'])
  if ((deptRows as any[]).length === 0) {
    await connection.execute(
      'INSERT INTO sys_dept (parent_id, dept_name, leader, sort, status) VALUES (0, ?, ?, 1, 1)',
      ['总公司', 'admin']
    )
    console.log('Default department created')
  }

  const [menuRows] = await connection.execute('SELECT id FROM sys_menu LIMIT 1')
  if ((menuRows as any[]).length === 0) {
    await connection.execute(
      `INSERT INTO sys_menu (parent_id, menu_name, path, component, icon, permission, menu_type, sort, visible, status) VALUES
      (0, '系统主页', '/dashboard', 'dashboard/index', 'HomeFilled', '', 2, 1, 1, 1),
      (0, '系统管理', '/system', NULL, 'Setting', '', 1, 2, 1, 1),
      (0, '日志管理', '/log', NULL, 'Document', '', 1, 3, 1, 1)`
    )

    const [systemMenu] = await connection.execute('SELECT id FROM sys_menu WHERE menu_name = ? AND parent_id = 0', ['系统管理'])
    const systemMenuId = (systemMenu as any[])[0]?.id
    const [logMenu] = await connection.execute('SELECT id FROM sys_menu WHERE menu_name = ? AND parent_id = 0', ['日志管理'])
    const logMenuId = (logMenu as any[])[0]?.id

    if (systemMenuId) {
      await connection.execute(
        `INSERT INTO sys_menu (parent_id, menu_name, path, component, icon, permission, menu_type, sort, visible, status) VALUES
        (?, '角色管理', 'role', 'system/role/index', 'UserFilled', 'system:role:list', 2, 1, 1, 1),
        (?, '菜单管理', 'menu', 'system/menu/index', 'Menu', 'system:menu:list', 2, 2, 1, 1),
        (?, '部门管理', 'dept', 'system/dept/index', 'OfficeBuilding', 'system:dept:list', 2, 3, 1, 1),
        (?, '员工管理', 'employee', 'system/employee/index', 'Avatar', 'system:employee:list', 2, 4, 1, 1),
        (?, '在线用户', 'online', 'system/online/index', 'Monitor', 'system:online:list', 2, 5, 1, 1)`,
        [systemMenuId, systemMenuId, systemMenuId, systemMenuId, systemMenuId]
      )
    }

    if (logMenuId) {
      await connection.execute(
        `INSERT INTO sys_menu (parent_id, menu_name, path, component, icon, permission, menu_type, sort, visible, status) VALUES
        (?, '操作日志', 'operation', 'log/operation/index', 'List', 'log:operation:list', 2, 1, 1, 1),
        (?, '登录日志', 'login', 'log/login/index', 'Key', 'log:login:list', 2, 2, 1, 1)`,
        [logMenuId, logMenuId]
      )
    }

    const [roleMenuRows] = await connection.execute(
      'SELECT id FROM sys_role_menu WHERE role_id = ? LIMIT 1',
      [superAdminRoleId]
    )
    if ((roleMenuRows as any[]).length === 0 && superAdminRoleId) {
      const [allMenus] = await connection.execute('SELECT id FROM sys_menu')
      for (const menu of allMenus as any[]) {
        await connection.execute(
          'INSERT IGNORE INTO sys_role_menu (role_id, menu_id) VALUES (?, ?)',
          [superAdminRoleId, menu.id]
        )
      }
      console.log('Super admin role linked to all menus')
    }

    console.log('Default menus created')
  }

  await connection.end()
  console.log('Database initialization complete!')
}

initDatabase().catch((err) => {
  console.error('Database initialization failed:', err)
  process.exit(1)
})

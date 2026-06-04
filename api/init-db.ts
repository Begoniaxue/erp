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

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_supplier_category (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      category_name VARCHAR(100) NOT NULL COMMENT '分类名称',
      sort TINYINT NOT NULL DEFAULT 0,
      status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-停用',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB COMMENT='供应商分类表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_supplier (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      supplier_code VARCHAR(30) NOT NULL UNIQUE COMMENT '供应商编码',
      supplier_name VARCHAR(100) NOT NULL COMMENT '供应商名称',
      category_id BIGINT COMMENT '供应商分类ID',
      credit_level VARCHAR(20) COMMENT '信用等级:A/B/C/D',
      contact_person VARCHAR(50) COMMENT '联系人',
      contact_phone VARCHAR(20) COMMENT '联系电话',
      contact_email VARCHAR(100) COMMENT '联系邮箱',
      address VARCHAR(300) COMMENT '地址',
      cooperate_status TINYINT NOT NULL DEFAULT 1 COMMENT '合作状态:1-合作中 2-暂停 3-终止',
      remark TEXT COMMENT '备注',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_supplier_code (supplier_code),
      INDEX idx_category_id (category_id),
      INDEX idx_status (cooperate_status)
    ) ENGINE=InnoDB COMMENT='供应商表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_product (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      product_code VARCHAR(30) NOT NULL UNIQUE COMMENT '产品编码',
      product_name VARCHAR(100) NOT NULL COMMENT '产品名称',
      specification VARCHAR(200) COMMENT '规格型号',
      unit VARCHAR(20) COMMENT '单位',
      stock_quantity DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '库存数量',
      price DECIMAL(12,2) COMMENT '参考价格',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-停用',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_product_code (product_code)
    ) ENGINE=InnoDB COMMENT='采购产品表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_purchase_request (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      request_no VARCHAR(30) NOT NULL UNIQUE COMMENT '申请单号',
      title VARCHAR(200) NOT NULL COMMENT '申请标题',
      request_by BIGINT COMMENT '申请人ID',
      request_dept_id BIGINT COMMENT '申请部门ID',
      total_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '总金额',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '状态:1-待审核 2-已审核 3-已驳回 4-已下单',
      remark TEXT COMMENT '备注',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_request_no (request_no),
      INDEX idx_status (status)
    ) ENGINE=InnoDB COMMENT='采购申请表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_purchase_request_item (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      request_id BIGINT NOT NULL,
      product_id BIGINT NOT NULL,
      product_name VARCHAR(100) NOT NULL,
      specification VARCHAR(200),
      unit VARCHAR(20),
      quantity DECIMAL(12,2) NOT NULL COMMENT '数量',
      unit_price DECIMAL(12,2) COMMENT '单价',
      amount DECIMAL(12,2) COMMENT '金额',
      remark TEXT,
      INDEX idx_request_id (request_id)
    ) ENGINE=InnoDB COMMENT='采购申请明细表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_purchase_order (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      order_no VARCHAR(30) NOT NULL UNIQUE COMMENT '订单号',
      request_id BIGINT COMMENT '关联采购申请ID',
      supplier_id BIGINT NOT NULL COMMENT '供应商ID',
      title VARCHAR(200) NOT NULL COMMENT '订单标题',
      order_date DATE NOT NULL COMMENT '订单日期',
      total_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '订单总金额',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '状态:1-待审核 2-已下单 3-部分入库 4-已入库 5-已完成 6-已取消',
      remark TEXT COMMENT '备注',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_order_no (order_no),
      INDEX idx_supplier_id (supplier_id),
      INDEX idx_status (status)
    ) ENGINE=InnoDB COMMENT='采购订单表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_purchase_order_item (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      order_id BIGINT NOT NULL,
      product_id BIGINT NOT NULL,
      product_name VARCHAR(100) NOT NULL,
      specification VARCHAR(200),
      unit VARCHAR(20),
      quantity DECIMAL(12,2) NOT NULL COMMENT '采购数量',
      unit_price DECIMAL(12,2) NOT NULL COMMENT '采购单价',
      amount DECIMAL(12,2) NOT NULL COMMENT '采购金额',
      received_quantity DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '已入库数量',
      INDEX idx_order_id (order_id)
    ) ENGINE=InnoDB COMMENT='采购订单明细表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_receipt (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      receipt_no VARCHAR(30) NOT NULL UNIQUE COMMENT '入库单号',
      order_id BIGINT NOT NULL COMMENT '关联订单ID',
      supplier_id BIGINT NOT NULL COMMENT '供应商ID',
      receipt_date DATE NOT NULL COMMENT '入库日期',
      total_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '入库总金额',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '状态:1-待审核 2-已审核 3-已取消',
      remark TEXT COMMENT '备注',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_receipt_no (receipt_no),
      INDEX idx_order_id (order_id),
      INDEX idx_status (status)
    ) ENGINE=InnoDB COMMENT='采购入库单表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_receipt_item (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      receipt_id BIGINT NOT NULL,
      order_item_id BIGINT NOT NULL,
      product_id BIGINT NOT NULL,
      product_name VARCHAR(100) NOT NULL,
      specification VARCHAR(200),
      unit VARCHAR(20),
      quantity DECIMAL(12,2) NOT NULL COMMENT '入库数量',
      unit_price DECIMAL(12,2) NOT NULL COMMENT '入库单价',
      amount DECIMAL(12,2) NOT NULL COMMENT '入库金额',
      INDEX idx_receipt_id (receipt_id)
    ) ENGINE=InnoDB COMMENT='采购入库明细表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_return (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      return_no VARCHAR(30) NOT NULL UNIQUE COMMENT '退货单号',
      order_id BIGINT NOT NULL COMMENT '关联订单ID',
      supplier_id BIGINT NOT NULL COMMENT '供应商ID',
      return_date DATE NOT NULL COMMENT '退货日期',
      total_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '退货总金额',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '状态:1-待审核 2-已审核 3-已取消',
      reason TEXT COMMENT '退货原因',
      remark TEXT COMMENT '备注',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_return_no (return_no),
      INDEX idx_order_id (order_id),
      INDEX idx_status (status)
    ) ENGINE=InnoDB COMMENT='采购退货单表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_return_item (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      return_id BIGINT NOT NULL,
      product_id BIGINT NOT NULL,
      product_name VARCHAR(100) NOT NULL,
      specification VARCHAR(200),
      unit VARCHAR(20),
      quantity DECIMAL(12,2) NOT NULL COMMENT '退货数量',
      unit_price DECIMAL(12,2) NOT NULL COMMENT '退货单价',
      amount DECIMAL(12,2) NOT NULL COMMENT '退货金额',
      INDEX idx_return_id (return_id)
    ) ENGINE=InnoDB COMMENT='采购退货明细表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_price_history (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      supplier_id BIGINT NOT NULL,
      product_id BIGINT NOT NULL,
      product_name VARCHAR(100) NOT NULL,
      unit_price DECIMAL(12,2) NOT NULL COMMENT '采购价格',
      effective_date DATE COMMENT '生效日期',
      remark TEXT,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_supplier_id (supplier_id),
      INDEX idx_product_id (product_id)
    ) ENGINE=InnoDB COMMENT='采购价格历史表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_settlement (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      settlement_no VARCHAR(30) NOT NULL UNIQUE COMMENT '对账单号',
      supplier_id BIGINT NOT NULL COMMENT '供应商ID',
      settlement_month VARCHAR(10) NOT NULL COMMENT '对账月份',
      order_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '订单金额',
      receipt_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '入库金额',
      return_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '退货金额',
      payable_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '应付金额',
      paid_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '已付金额',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '状态:1-待确认 2-已确认 3-已结清',
      remark TEXT,
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_settlement_no (settlement_no),
      INDEX idx_supplier_id (supplier_id),
      INDEX idx_status (status)
    ) ENGINE=InnoDB COMMENT='采购对账单表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS pur_payment (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      payment_no VARCHAR(30) NOT NULL UNIQUE COMMENT '付款单号',
      settlement_id BIGINT COMMENT '关联对账单ID',
      supplier_id BIGINT NOT NULL COMMENT '供应商ID',
      payment_date DATE NOT NULL COMMENT '付款日期',
      payment_amount DECIMAL(12,2) NOT NULL COMMENT '付款金额',
      payment_method VARCHAR(20) COMMENT '付款方式',
      remark TEXT,
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_payment_no (payment_no),
      INDEX idx_supplier_id (supplier_id),
      INDEX idx_settlement_id (settlement_id)
    ) ENGINE=InnoDB COMMENT='采购付款记录表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_customer_category (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      category_name VARCHAR(100) NOT NULL COMMENT '分类名称',
      sort TINYINT NOT NULL DEFAULT 0,
      status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-停用',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB COMMENT='客户分类表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_region (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      region_name VARCHAR(100) NOT NULL COMMENT '区域名称',
      region_code VARCHAR(20) COMMENT '区域编码',
      parent_id BIGINT DEFAULT 0 COMMENT '父区域ID',
      sort TINYINT NOT NULL DEFAULT 0,
      status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-停用',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_parent_id (parent_id)
    ) ENGINE=InnoDB COMMENT='区域表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_customer (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      customer_code VARCHAR(30) NOT NULL UNIQUE COMMENT '客户编码',
      customer_name VARCHAR(100) NOT NULL COMMENT '客户名称',
      category_id BIGINT COMMENT '客户分类ID',
      region_id BIGINT COMMENT '区域ID',
      customer_level VARCHAR(20) COMMENT '客户等级:VIP/普通/潜在',
      contact_person VARCHAR(50) COMMENT '联系人',
      contact_phone VARCHAR(20) COMMENT '联系电话',
      contact_email VARCHAR(100) COMMENT '联系邮箱',
      address VARCHAR(300) COMMENT '地址',
      discount_rate DECIMAL(5,2) DEFAULT 100.00 COMMENT '折扣率%',
      credit_limit DECIMAL(12,2) COMMENT '信用额度',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '1-正常 0-禁用',
      remark TEXT COMMENT '备注',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_customer_code (customer_code),
      INDEX idx_category_id (category_id),
      INDEX idx_region_id (region_id)
    ) ENGINE=InnoDB COMMENT='客户表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_customer_follow (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      customer_id BIGINT NOT NULL,
      follow_by BIGINT COMMENT '跟进人ID',
      follow_date DATETIME NOT NULL COMMENT '跟进时间',
      follow_type VARCHAR(20) COMMENT '跟进方式:电话/拜访/邮件',
      content TEXT NOT NULL COMMENT '跟进内容',
      next_follow_date DATE COMMENT '下次跟进时间',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_customer_id (customer_id)
    ) ENGINE=InnoDB COMMENT='客户跟进记录表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_product (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      product_code VARCHAR(30) NOT NULL UNIQUE COMMENT '产品编码',
      product_name VARCHAR(100) NOT NULL COMMENT '产品名称',
      specification VARCHAR(200) COMMENT '规格型号',
      unit VARCHAR(20) COMMENT '单位',
      stock_quantity DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '库存数量',
      sale_price DECIMAL(12,2) COMMENT '销售价格',
      cost_price DECIMAL(12,2) COMMENT '成本价格',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '1-启用 0-停用',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_product_code (product_code)
    ) ENGINE=InnoDB COMMENT='销售产品表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_quote (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      quote_no VARCHAR(30) NOT NULL UNIQUE COMMENT '报价单号',
      customer_id BIGINT NOT NULL COMMENT '客户ID',
      title VARCHAR(200) NOT NULL COMMENT '报价标题',
      quote_date DATE NOT NULL COMMENT '报价日期',
      total_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '报价总金额',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '状态:1-草稿 2-已提交 3-已确认 4-已拒绝 5-已转订单',
      remark TEXT COMMENT '备注',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_quote_no (quote_no),
      INDEX idx_customer_id (customer_id),
      INDEX idx_status (status)
    ) ENGINE=InnoDB COMMENT='报价单表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_quote_item (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      quote_id BIGINT NOT NULL,
      product_id BIGINT NOT NULL,
      product_name VARCHAR(100) NOT NULL,
      specification VARCHAR(200),
      unit VARCHAR(20),
      quantity DECIMAL(12,2) NOT NULL COMMENT '报价数量',
      unit_price DECIMAL(12,2) NOT NULL COMMENT '报价单价',
      discount_rate DECIMAL(5,2) DEFAULT 100.00 COMMENT '折扣率%',
      amount DECIMAL(12,2) NOT NULL COMMENT '报价金额',
      INDEX idx_quote_id (quote_id)
    ) ENGINE=InnoDB COMMENT='报价单明细表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_sales_order (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      order_no VARCHAR(30) NOT NULL UNIQUE COMMENT '订单号',
      quote_id BIGINT COMMENT '关联报价单ID',
      customer_id BIGINT NOT NULL COMMENT '客户ID',
      title VARCHAR(200) NOT NULL COMMENT '订单标题',
      order_date DATE NOT NULL COMMENT '订单日期',
      salesman_id BIGINT COMMENT '销售员ID',
      total_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '订单总金额',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '状态:1-待审核 2-已审核 3-部分发货 4-已发货 5-已完成 6-已取消',
      remark TEXT COMMENT '备注',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_order_no (order_no),
      INDEX idx_customer_id (customer_id),
      INDEX idx_status (status)
    ) ENGINE=InnoDB COMMENT='销售订单表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_sales_order_item (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      order_id BIGINT NOT NULL,
      product_id BIGINT NOT NULL,
      product_name VARCHAR(100) NOT NULL,
      specification VARCHAR(200),
      unit VARCHAR(20),
      quantity DECIMAL(12,2) NOT NULL COMMENT '订单数量',
      unit_price DECIMAL(12,2) NOT NULL COMMENT '订单单价',
      discount_rate DECIMAL(5,2) DEFAULT 100.00 COMMENT '折扣率%',
      amount DECIMAL(12,2) NOT NULL COMMENT '订单金额',
      delivered_quantity DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '已发货数量',
      INDEX idx_order_id (order_id)
    ) ENGINE=InnoDB COMMENT='销售订单明细表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_delivery (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      delivery_no VARCHAR(30) NOT NULL UNIQUE COMMENT '发货单号',
      order_id BIGINT NOT NULL COMMENT '关联订单ID',
      customer_id BIGINT NOT NULL COMMENT '客户ID',
      delivery_date DATE NOT NULL COMMENT '发货日期',
      total_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '发货总金额',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '状态:1-待审核 2-已审核 3-已取消',
      remark TEXT COMMENT '备注',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_delivery_no (delivery_no),
      INDEX idx_order_id (order_id),
      INDEX idx_status (status)
    ) ENGINE=InnoDB COMMENT='销售发货单表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_delivery_item (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      delivery_id BIGINT NOT NULL,
      order_item_id BIGINT NOT NULL,
      product_id BIGINT NOT NULL,
      product_name VARCHAR(100) NOT NULL,
      specification VARCHAR(200),
      unit VARCHAR(20),
      quantity DECIMAL(12,2) NOT NULL COMMENT '发货数量',
      unit_price DECIMAL(12,2) NOT NULL COMMENT '发货单价',
      amount DECIMAL(12,2) NOT NULL COMMENT '发货金额',
      INDEX idx_delivery_id (delivery_id)
    ) ENGINE=InnoDB COMMENT='销售发货明细表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_return (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      return_no VARCHAR(30) NOT NULL UNIQUE COMMENT '退货单号',
      order_id BIGINT NOT NULL COMMENT '关联订单ID',
      customer_id BIGINT NOT NULL COMMENT '客户ID',
      return_date DATE NOT NULL COMMENT '退货日期',
      total_amount DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT '退货总金额',
      status TINYINT NOT NULL DEFAULT 1 COMMENT '状态:1-待审核 2-已审核 3-已取消',
      reason TEXT COMMENT '退货原因',
      remark TEXT COMMENT '备注',
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_return_no (return_no),
      INDEX idx_order_id (order_id),
      INDEX idx_status (status)
    ) ENGINE=InnoDB COMMENT='销售退货单表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_return_item (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      return_id BIGINT NOT NULL,
      product_id BIGINT NOT NULL,
      product_name VARCHAR(100) NOT NULL,
      specification VARCHAR(200),
      unit VARCHAR(20),
      quantity DECIMAL(12,2) NOT NULL COMMENT '退货数量',
      unit_price DECIMAL(12,2) NOT NULL COMMENT '退货单价',
      amount DECIMAL(12,2) NOT NULL COMMENT '退货金额',
      INDEX idx_return_id (return_id)
    ) ENGINE=InnoDB COMMENT='销售退货明细表'
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS sal_receipt (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      receipt_no VARCHAR(30) NOT NULL UNIQUE COMMENT '收款单号',
      order_id BIGINT COMMENT '关联订单ID',
      customer_id BIGINT NOT NULL COMMENT '客户ID',
      receipt_date DATE NOT NULL COMMENT '收款日期',
      receipt_amount DECIMAL(12,2) NOT NULL COMMENT '收款金额',
      receipt_method VARCHAR(20) COMMENT '收款方式',
      remark TEXT,
      is_deleted TINYINT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_receipt_no (receipt_no),
      INDEX idx_customer_id (customer_id),
      INDEX idx_order_id (order_id)
    ) ENGINE=InnoDB COMMENT='销售收款记录表'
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

    await connection.execute(
      `INSERT INTO sys_menu (parent_id, menu_name, path, component, icon, permission, menu_type, sort, visible, status) VALUES
      (0, '采购管理', '/purchase', NULL, 'ShoppingCart', '', 1, 4, 1, 1),
      (0, '销售管理', '/sales', NULL, 'Suitcase', '', 1, 5, 1, 1)`
    )

    const [purchaseMenu] = await connection.execute('SELECT id FROM sys_menu WHERE menu_name = ? AND parent_id = 0', ['采购管理'])
    const purchaseMenuId = (purchaseMenu as any[])[0]?.id
    const [salesMenu] = await connection.execute('SELECT id FROM sys_menu WHERE menu_name = ? AND parent_id = 0', ['销售管理'])
    const salesMenuId = (salesMenu as any[])[0]?.id

    if (purchaseMenuId) {
      await connection.execute(
        `INSERT INTO sys_menu (parent_id, menu_name, path, component, icon, permission, menu_type, sort, visible, status) VALUES
        (?, '供应商档案', 'supplier', 'purchase/supplier/index', 'User', 'purchase:supplier:list', 2, 1, 1, 1),
        (?, '产品管理', 'product', 'purchase/product/index', 'Goods', 'purchase:product:list', 2, 2, 1, 1),
        (?, '采购申请', 'purchase-request', 'purchase/purchase-request/index', 'DocumentAdd', 'purchase:request:list', 2, 3, 1, 1),
        (?, '采购订单', 'order', 'purchase/order/index', 'Tickets', 'purchase:order:list', 2, 4, 1, 1),
        (?, '入库管理', 'receipt', 'purchase/receipt/index', 'Box', 'purchase:receipt:list', 2, 5, 1, 1),
        (?, '退货管理', 'return', 'purchase/return/index', 'Refund', 'purchase:return:list', 2, 6, 1, 1),
        (?, '往来对账', 'settlement', 'purchase/settlement/index', 'Money', 'purchase:settlement:list', 2, 7, 1, 1)`,
        [purchaseMenuId, purchaseMenuId, purchaseMenuId, purchaseMenuId, purchaseMenuId, purchaseMenuId, purchaseMenuId]
      )
    }

    if (salesMenuId) {
      await connection.execute(
        `INSERT INTO sys_menu (parent_id, menu_name, path, component, icon, permission, menu_type, sort, visible, status) VALUES
        (?, '客户档案', 'customer', 'sales/customer/index', 'UserFilled', 'sales:customer:list', 2, 1, 1, 1),
        (?, '区域管理', 'region', 'sales/region/index', 'Location', 'sales:region:list', 2, 2, 1, 1),
        (?, '产品管理', 'product', 'sales/product/index', 'Present', 'sales:product:list', 2, 3, 1, 1),
        (?, '报价单', 'quote', 'sales/quote/index', 'PriceTag', 'sales:quote:list', 2, 4, 1, 1),
        (?, '销售订单', 'order', 'sales/order/index', 'Receipt', 'sales:order:list', 2, 5, 1, 1),
        (?, '发货管理', 'delivery', 'sales/delivery/index', 'Van', 'sales:delivery:list', 2, 6, 1, 1),
        (?, '退货管理', 'return', 'sales/return/index', 'RefreshLeft', 'sales:return:list', 2, 7, 1, 1),
        (?, '收款管理', 'receipt', 'sales/receipt/index', 'Wallet', 'sales:receipt:list', 2, 8, 1, 1),
        (?, '业绩统计', 'statistics', 'sales/statistics/index', 'DataAnalysis', 'sales:statistics:view', 2, 9, 1, 1)`,
        [salesMenuId, salesMenuId, salesMenuId, salesMenuId, salesMenuId, salesMenuId, salesMenuId, salesMenuId, salesMenuId]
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

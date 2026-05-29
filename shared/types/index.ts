export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  timestamp?: number;
}

export interface LoginRequest {
  username: string;
  password: string;
  captcha?: string;
  uuid?: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
}

export interface UserInfo {
  id: number;
  username: string;
  nickname: string;
  avatar?: string;
  roles: string[];
  permissions: string[];
}

export interface UserItem {
  id: number;
  username: string;
  nickname: string;
  email?: string;
  phone?: string;
  gender?: number;
  avatar?: string;
  status: number;
  deptId?: number;
  deptName?: string;
  roleIds?: number[];
  createTime?: string;
  updateTime?: string;
}

export interface UserCreateRequest {
  username: string;
  password: string;
  nickname: string;
  email?: string;
  phone?: string;
  gender?: number;
  deptId?: number;
  roleIds?: number[];
  status?: number;
}

export interface UserUpdateRequest {
  id: number;
  nickname?: string;
  email?: string;
  phone?: string;
  gender?: number;
  deptId?: number;
  roleIds?: number[];
  status?: number;
}

export interface RoleItem {
  id: number;
  name: string;
  code: string;
  description?: string;
  status: number;
  dataScope?: number;
  menuIds?: number[];
  deptIds?: number[];
  createTime?: string;
  updateTime?: string;
}

export interface RoleCreateRequest {
  name: string;
  code: string;
  description?: string;
  status?: number;
  dataScope?: number;
  menuIds?: number[];
  deptIds?: number[];
}

export interface RoleUpdateRequest {
  id: number;
  name?: string;
  code?: string;
  description?: string;
  status?: number;
  dataScope?: number;
  menuIds?: number[];
  deptIds?: number[];
}

export interface MenuItem {
  id: number;
  parentId: number;
  name: string;
  type: number;
  path?: string;
  component?: string;
  perms?: string;
  icon?: string;
  sort: number;
  status: number;
  visible?: number;
  redirect?: string;
  alwaysShow?: number;
  keepAlive?: number;
  createTime?: string;
  updateTime?: string;
}

export interface MenuTreeItem extends MenuItem {
  children?: MenuTreeItem[];
}

export interface DeptItem {
  id: number;
  parentId: number;
  name: string;
  leader?: string;
  phone?: string;
  email?: string;
  sort: number;
  status: number;
  createTime?: string;
  updateTime?: string;
}

export interface DeptTreeItem extends DeptItem {
  children?: DeptTreeItem[];
}

export interface PositionItem {
  id: number;
  name: string;
  code: string;
  description?: string;
  sort: number;
  status: number;
  createTime?: string;
  updateTime?: string;
}

export interface EmployeeAttachment {
  id: number;
  employeeId: number;
  name: string;
  url: string;
  size?: number;
  type?: string;
  createTime?: string;
}

export interface EmployeeItem {
  id: number;
  employeeNo: string;
  name: string;
  gender?: number;
  birthday?: string;
  idCard?: string;
  phone?: string;
  email?: string;
  address?: string;
  deptId?: number;
  deptName?: string;
  positionId?: number;
  positionName?: string;
  entryDate?: string;
  status: number;
  remark?: string;
  attachments?: EmployeeAttachment[];
  createTime?: string;
  updateTime?: string;
}

export interface EmployeeCreateRequest {
  employeeNo: string;
  name: string;
  gender?: number;
  birthday?: string;
  idCard?: string;
  phone?: string;
  email?: string;
  address?: string;
  deptId?: number;
  positionId?: number;
  entryDate?: string;
  status?: number;
  remark?: string;
}

export interface EmployeeUpdateRequest {
  id: number;
  employeeNo?: string;
  name?: string;
  gender?: number;
  birthday?: string;
  idCard?: string;
  phone?: string;
  email?: string;
  address?: string;
  deptId?: number;
  positionId?: number;
  entryDate?: string;
  status?: number;
  remark?: string;
}

export interface OperationLogItem {
  id: number;
  module?: string;
  description?: string;
  type?: string;
  method?: string;
  params?: string;
  ip?: string;
  location?: string;
  os?: string;
  browser?: string;
  operatorId?: number;
  operatorName?: string;
  status: number;
  errorMsg?: string;
  costTime?: number;
  createTime?: string;
}

export interface LoginLogItem {
  id: number;
  username?: string;
  ip?: string;
  location?: string;
  os?: string;
  browser?: string;
  status: number;
  errorMsg?: string;
  loginTime?: string;
}

export interface OnlineUserItem {
  tokenId: string;
  username: string;
  nickname: string;
  ip?: string;
  location?: string;
  os?: string;
  browser?: string;
  loginTime?: string;
  expireTime?: string;
}

export interface PageRequest {
  pageNum: number;
  pageSize: number;
  orderByColumn?: string;
  isAsc?: string;
}

export interface PageResponse<T = any> {
  total: number;
  list: T[];
  pageNum: number;
  pageSize: number;
  pages: number;
}

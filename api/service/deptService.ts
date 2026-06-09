import * as deptRepo from '../repository/deptRepo.js'
import type { DeptRow } from '../repository/deptRepo.js'

interface DeptTreeNode {
  id: number
  parent_id: number
  dept_name: string
  leader: string | null
  sort: number
  status: number
  children: DeptTreeNode[]
}

function buildDeptTree(depts: DeptRow[], parentId = 0): DeptTreeNode[] {
  return depts
    .filter(d => d.parent_id === parentId)
    .map(d => ({
      id: d.id,
      parent_id: d.parent_id,
      dept_name: d.dept_name,
      leader: d.leader,
      sort: d.sort,
      status: d.status,
      children: buildDeptTree(depts, d.id)
    }))
}

export async function getDeptTree(): Promise<DeptTreeNode[]> {
  const depts = await deptRepo.findAllDepts()
  return buildDeptTree(depts)
}

export async function getDeptById(id: number) {
  return deptRepo.findDeptById(id)
}

export async function createDept(data: { parent_id: number; dept_name: string; leader?: string; sort: number }) {
  return deptRepo.createDept(data)
}

export async function updateDept(id: number, data: { parent_id: number; dept_name: string; leader?: string; sort: number; status: number }) {
  const dept = await deptRepo.findDeptById(id)
  if (!dept) throw new Error('部门不存在')
  if (id === data.parent_id) throw new Error('不能将自身设为上级部门')
  return deptRepo.updateDept(id, data)
}

export async function updateDeptStatus(id: number, status: number) {
  const dept = await deptRepo.findDeptById(id)
  if (!dept) throw new Error('部门不存在')
  return deptRepo.updateDeptStatus(id, status)
}

export async function deleteDept(id: number) {
  const dept = await deptRepo.findDeptById(id)
  if (!dept) throw new Error('部门不存在')

  const children = await deptRepo.findChildDepts(id)
  if (children.length > 0) throw new Error('存在子部门，不能删除')

  const empCount = await deptRepo.countDeptEmployees(id)
  if (empCount > 0) throw new Error('部门下存在员工，不能删除')

  return deptRepo.softDeleteDept(id)
}

export async function countDepts(): Promise<number> {
  const depts = await deptRepo.findAllDepts()
  return depts.length
}

export async function getDeptList(): Promise<DeptRow[]> {
  return deptRepo.findAllDepts()
}

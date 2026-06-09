import { getPool } from './api/db.js'

async function columnExists(tableName, columnName) {
  const pool = getPool()
  const [rows] = await pool.execute(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = DATABASE() 
     AND TABLE_NAME = ? 
     AND COLUMN_NAME = ?`,
    [tableName, columnName]
  )
  return rows.length > 0
}

async function addMissingFields() {
  const pool = getPool()
  
  try {
    console.log('Adding missing database fields...\n')
    
    if (!(await columnExists('sys_employee', 'regular_date'))) {
      await pool.execute(`
        ALTER TABLE sys_employee 
        ADD COLUMN regular_date DATE COMMENT '转正日期' AFTER hire_date
      `)
      console.log('✓ Added regular_date to sys_employee')
    } else {
      console.log('- regular_date already exists in sys_employee')
    }
    
    if (!(await columnExists('sys_employee', 'supervisor_id'))) {
      await pool.execute(`
        ALTER TABLE sys_employee 
        ADD COLUMN supervisor_id BIGINT COMMENT '上级ID' AFTER status
      `)
      console.log('✓ Added supervisor_id to sys_employee')
    } else {
      console.log('- supervisor_id already exists in sys_employee')
    }
    
    if (!(await columnExists('hr_employee_detail', 'graduation_date'))) {
      await pool.execute(`
        ALTER TABLE hr_employee_detail 
        ADD COLUMN graduation_date DATE COMMENT '毕业日期' AFTER graduate_school
      `)
      console.log('✓ Added graduation_date to hr_employee_detail')
    } else {
      console.log('- graduation_date already exists in hr_employee_detail')
    }
    
    if (!(await columnExists('hr_employee_detail', 'emergency_relation'))) {
      await pool.execute(`
        ALTER TABLE hr_employee_detail 
        ADD COLUMN emergency_relation VARCHAR(50) COMMENT '与紧急联系人关系' AFTER emergency_phone
      `)
      console.log('✓ Added emergency_relation to hr_employee_detail')
    } else {
      console.log('- emergency_relation already exists in hr_employee_detail')
    }
    
    console.log('\n✅ All missing fields processed successfully!')
  } catch (error) {
    console.error('❌ Error adding fields:', error.message)
    throw error
  } finally {
    await pool.end()
  }
}

addMissingFields().catch(console.error)

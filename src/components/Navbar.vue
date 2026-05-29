<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useAppStore, useUserStore } from '@/store'
import Breadcrumb from './Breadcrumb.vue'
import { resetPassword } from '@/api/auth'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()

const userDropdownVisible = ref(false)
const passwordDialogVisible = ref(false)
const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
const passwordFormRef = ref()

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入旧密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (_rule: any, value: string, callback: any) => {
        if (value !== passwordForm.value.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const username = computed(() => userStore.username)
const avatar = computed(() => userStore.avatar)
const isDark = computed(() => appStore.isDark)

const toggleSidebar = () => {
  appStore.toggleSidebar()
}

const toggleTheme = () => {
  appStore.toggleTheme()
}

const toggleFullscreen = () => {
  appStore.toggleFullscreen()
}

const handleProfile = () => {
  userDropdownVisible.value = false
}

const handleChangePassword = () => {
  userDropdownVisible.value = false
  passwordDialogVisible.value = true
  passwordForm.value = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
}

const handlePasswordConfirm = async () => {
  if (!passwordFormRef.value) return
  await passwordFormRef.value.validate()
  await resetPassword(passwordForm.value.oldPassword, passwordForm.value.newPassword)
  ElMessage.success('密码修改成功，请重新登录')
  passwordDialogVisible.value = false
  handleLogout()
}

const handleLogout = async () => {
  userDropdownVisible.value = false
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await userStore.logout()
    router.push('/login')
  } catch {
    // user cancelled
  }
}
</script>

<template>
  <div class="navbar-container">
    <div class="navbar-left">
      <div class="toggle-btn" @click="toggleSidebar">
        <el-icon><component :is="appStore.sidebarCollapsed ? 'Expand' : 'Fold'" /></el-icon>
      </div>
      <Breadcrumb />
    </div>

    <div class="navbar-right">
      <div class="nav-item" @click="toggleFullscreen" title="全屏">
        <el-icon><FullScreen /></el-icon>
      </div>

      <div class="nav-item" @click="toggleTheme" :title="isDark ? '切换到亮色主题' : '切换到暗色主题'">
        <el-icon><component :is="isDark ? 'Sunny' : 'Moon'" /></el-icon>
      </div>

      <el-dropdown
        v-model:visible="userDropdownVisible"
        trigger="click"
      >
        <div class="nav-item user-info">
          <el-avatar :size="32" :src="avatar" />
          <span class="username">{{ username }}</span>
          <el-icon><CaretBottom /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="handleProfile">
              <el-icon><User /></el-icon>
              个人中心
            </el-dropdown-item>
            <el-dropdown-item @click="handleChangePassword">
              <el-icon><Key /></el-icon>
              修改密码
            </el-dropdown-item>
            <el-dropdown-item divided @click="handleLogout">
              <el-icon><SwitchButton /></el-icon>
              退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <BaseDialog
      v-model="passwordDialogVisible"
      title="修改密码"
      width="400px"
      @confirm="handlePasswordConfirm"
    >
      <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules" label-width="80px">
        <el-form-item label="旧密码" prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
        </el-form-item>
      </el-form>
    </BaseDialog>
  </div>
</template>

<style lang="scss" scoped>
.navbar-container {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.toggle-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.3s;
  font-size: 20px;

  &:hover {
    background: #f0f0f0;
  }
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-item {
  height: 36px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.3s;
  font-size: 18px;

  &:hover {
    background: #f0f0f0;
  }

  &.user-info {
    gap: 8px;
    padding: 0 8px 0 4px;

    .username {
      font-size: 14px;
    }
  }
}
</style>

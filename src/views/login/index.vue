<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-brand">
        <div class="brand-content">
          <el-icon :size="60" color="#3B82F6"><HomeFilled /></el-icon>
          <h1 class="brand-title">ERP 管理系统</h1>
          <p class="brand-desc">中小企业通用一体化管理平台</p>
          <div class="brand-features">
            <div class="feature-item">
              <el-icon><Check /></el-icon>
              <span>RBAC 权限管理</span>
            </div>
            <div class="feature-item">
              <el-icon><Check /></el-icon>
              <span>组织架构管理</span>
            </div>
            <div class="feature-item">
              <el-icon><Check /></el-icon>
              <span>员工全流程管理</span>
            </div>
            <div class="feature-item">
              <el-icon><Check /></el-icon>
              <span>操作日志审计</span>
            </div>
          </div>
        </div>
      </div>
      <div class="login-form-area">
        <div class="form-wrapper">
          <h2 class="form-title">账号登录</h2>
          <p class="form-subtitle">欢迎回来，请登录您的账号</p>
          <el-form ref="loginFormRef" :model="loginForm" :rules="loginRules" size="large" @submit.prevent="handleLogin">
            <el-form-item prop="username">
              <el-input v-model="loginForm.username" placeholder="请输入用户名" :prefix-icon="User" />
            </el-form-item>
            <el-form-item prop="password">
              <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" :prefix-icon="Lock" show-password @keyup.enter="handleLogin" />
            </el-form-item>
            <el-form-item prop="captchaCode">
              <div class="captcha-row">
                <el-input v-model="loginForm.captchaCode" placeholder="请输入验证码" :prefix-icon="Key" @keyup.enter="handleLogin" />
                <div class="captcha-img" @click="refreshCaptcha" v-html="captchaSvg"></div>
              </div>
            </el-form-item>
            <el-form-item>
              <div class="form-actions">
                <el-checkbox v-model="loginForm.remember">记住登录</el-checkbox>
                <el-link type="primary" :underline="false" @click="showResetDialog = true">忘记密码?</el-link>
              </div>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" class="login-btn" :loading="loading" @click="handleLogin">
                登 录
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>

    <el-dialog v-model="showResetDialog" title="重置密码" width="420px" :close-on-click-modal="false">
      <el-form ref="resetFormRef" :model="resetForm" :rules="resetRules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="resetForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="resetForm.newPassword" type="password" placeholder="请输入新密码" show-password />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="resetForm.confirmPassword" type="password" placeholder="请再次输入新密码" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showResetDialog = false">取消</el-button>
        <el-button type="primary" :loading="resetLoading" @click="handleResetPassword">确认重置</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { User, Lock, Key } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { usePermissionStore } from '@/stores/permission'
import { resetRouter } from '@/router'
import { login, getCaptcha, resetPassword } from '@/api/auth'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const permissionStore = usePermissionStore()

const loginFormRef = ref<FormInstance>()
const resetFormRef = ref<FormInstance>()
const loading = ref(false)
const resetLoading = ref(false)
const showResetDialog = ref(false)
const captchaSvg = ref('')
const captchaId = ref('')

const loginForm = reactive({
  username: '',
  password: '',
  captchaCode: '',
  remember: false,
})

const resetForm = reactive({
  username: '',
  newPassword: '',
  confirmPassword: '',
})

const loginRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }, { min: 6, message: '密码至少6位', trigger: 'blur' }],
  captchaCode: [{ required: true, message: '请输入验证码', trigger: 'blur' }],
}

const resetRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }, { min: 6, message: '密码至少6位', trigger: 'blur' }],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (_rule: any, value: string, callback: any) => {
        if (value !== resetForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
}

async function refreshCaptcha() {
  try {
    const res: any = await getCaptcha()
    captchaId.value = res.data.captchaId
    captchaSvg.value = res.data.svg
  } catch {
    ElMessage.error('获取验证码失败')
  }
}

async function handleLogin() {
  const valid = await loginFormRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const res: any = await login({
      username: loginForm.username,
      password: loginForm.password,
      captchaId: captchaId.value,
      captchaCode: loginForm.captchaCode,
    })

    userStore.setToken(res.data.token)
    userStore.setUserInfo(res.data.user)
    if (loginForm.remember) {
      userStore.setRemember(true)
    }

    const redirect = (route.query.redirect as string) || '/dashboard'
    router.push(redirect)
    ElMessage.success('登录成功')
  } catch (error: any) {
    refreshCaptcha()
  } finally {
    loading.value = false
  }
}

async function handleResetPassword() {
  const valid = await resetFormRef.value?.validate().catch(() => false)
  if (!valid) return

  resetLoading.value = true
  try {
    await resetPassword({
      username: resetForm.username,
      newPassword: resetForm.newPassword,
    })
    ElMessage.success('密码重置成功，请使用新密码登录')
    showResetDialog.value = false
    resetForm.username = ''
    resetForm.newPassword = ''
    resetForm.confirmPassword = ''
  } catch {
  } finally {
    resetLoading.value = false
  }
}

onMounted(() => {
  refreshCaptcha()
})
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1B2A4A 0%, #2D3E5F 50%, #1a1a2e 100%);
  padding: 20px;
}

.login-container {
  display: flex;
  width: 900px;
  min-height: 520px;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-brand {
  width: 400px;
  background: linear-gradient(135deg, #1B2A4A, #2D3E5F);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
}

.brand-content {
  text-align: center;
  color: #fff;
}

.brand-title {
  font-size: 28px;
  font-weight: 700;
  margin: 20px 0 8px;
  color: #fff;
}

.brand-desc {
  font-size: 14px;
  color: #B0BEC5;
  margin-bottom: 32px;
}

.brand-features {
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #90CAF9;
  font-size: 14px;
}

.feature-item .el-icon {
  color: #3B82F6;
}

.login-form-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
}

.form-wrapper {
  width: 100%;
  max-width: 340px;
}

.form-title {
  font-size: 24px;
  font-weight: 600;
  color: #1B2A4A;
  margin-bottom: 4px;
}

.form-subtitle {
  font-size: 14px;
  color: #909399;
  margin-bottom: 32px;
}

.captcha-row {
  display: flex;
  gap: 12px;
  width: 100%;
}

.captcha-row .el-input {
  flex: 1;
}

.captcha-img {
  width: 120px;
  height: 40px;
  cursor: pointer;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.captcha-img:hover {
  border-color: #3B82F6;
}

.form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  border-radius: 6px;
  background: #3B82F6;
  border-color: #3B82F6;
}

.login-btn:hover {
  background: #2563EB;
  border-color: #2563EB;
}

@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
    width: 100%;
    max-width: 420px;
  }
  .login-brand {
    width: 100%;
    padding: 32px;
  }
  .brand-features {
    display: none;
  }
}
</style>

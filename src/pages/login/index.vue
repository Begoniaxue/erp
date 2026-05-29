<script setup lang="ts">
import { ref, reactive, onMounted, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store'
import { getCaptcha } from '@/api/auth'
import type { LoginRequest } from '@shared/types'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const loading = ref(false)
const loginFormRef = ref()
const captchaData = ref({ uuid: '', img: '' })

const loginForm = reactive<LoginRequest>({
  username: '',
  password: '',
  captcha: '',
  uuid: ''
})

const rememberMe = ref(false)

const loginRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  captcha: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
}

const UserIcon = () => h('svg', {
  viewBox: '0 0 1024 1024',
  xmlns: 'http://www.w3.org/2000/svg',
  width: '1em',
  height: '1em',
  fill: 'currentColor'
}, [
  h('path', {
    d: 'M512 512a192 192 0 1 0-192-192 192 192 0 0 0 192 192zm0 64c-128 0-384 64-384 192v96h768v-96c0-128-256-192-384-192z'
  })
])

const LockIcon = () => h('svg', {
  viewBox: '0 0 1024 1024',
  xmlns: 'http://www.w3.org/2000/svg',
  width: '1em',
  height: '1em',
  fill: 'currentColor'
}, [
  h('path', {
    d: 'M832 448V256a320 320 0 0 0-640 0v192h-64v512h768V448zm-576-192a256 256 0 0 1 512 0v192H256z'
  })
])

const KeyIcon = () => h('svg', {
  viewBox: '0 0 1024 1024',
  xmlns: 'http://www.w3.org/2000/svg',
  width: '1em',
  height: '1em',
  fill: 'currentColor'
}, [
  h('path', {
    d: 'M832 128a256 256 0 0 0-248.519 320L256 775.481V896h120.519l327.481-327.481A256 256 0 1 0 832 128zm-256 160a96 96 0 1 1 96-96 96 96 0 0 1-96 96z'
  })
])

const refreshCaptcha = async () => {
  try {
    captchaData.value = await getCaptcha()
    loginForm.uuid = captchaData.value.uuid
  } catch (error) {
    console.error('获取验证码失败:', error)
  }
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  try {
    await loginFormRef.value.validate()
    loading.value = true

    await userStore.login(loginForm)
    ElMessage.success('登录成功')

    if (rememberMe.value) {
      localStorage.setItem('rememberedUsername', loginForm.username)
    } else {
      localStorage.removeItem('rememberedUsername')
    }

    const redirect = route.query.redirect as string || '/'
    router.push(redirect)
  } catch (error: any) {
    ElMessage.error(error.message || '登录失败')
    refreshCaptcha()
  } finally {
    loading.value = false
  }
}

const handleForgetPassword = () => {
  router.push('/reset-password')
}

onMounted(() => {
  refreshCaptcha()
  const rememberedUsername = localStorage.getItem('rememberedUsername')
  if (rememberedUsername) {
    loginForm.username = rememberedUsername
    rememberMe.value = true
  }
})
</script>

<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <img src="https://vitejs.dev/logo.svg" alt="logo" class="logo" />
        <h1 class="title">ERP管理系统</h1>
        <p class="subtitle">Enterprise Resource Planning</p>
      </div>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @keyup.enter="handleLogin"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            size="large"
            clearable
          >
            <template #prefix>
              <span class="input-icon"><UserIcon /></span>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            show-password
            clearable
          >
            <template #prefix>
              <span class="input-icon"><LockIcon /></span>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item prop="captcha">
          <div class="captcha-row">
            <el-input
              v-model="loginForm.captcha"
              placeholder="请输入验证码"
              size="large"
              clearable
              class="captcha-input"
            >
              <template #prefix>
                <span class="input-icon"><KeyIcon /></span>
              </template>
            </el-input>
            <img
              :src="captchaData.img"
              alt="验证码"
              class="captcha-img"
              @click="refreshCaptcha"
            />
          </div>
        </el-form-item>

        <div class="login-options">
          <el-checkbox v-model="rememberMe">记住登录</el-checkbox>
          <span class="forget-password" @click="handleForgetPassword">忘记密码？</span>
        </div>

        <el-button
          type="primary"
          size="large"
          :loading="loading"
          class="login-btn"
          @click="handleLogin"
        >
          登 录
        </el-button>
      </el-form>

      <div class="login-footer">
        <span>Copyright © 2024 ERP管理系统</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;

  &::before,
  &::after {
    content: '';
    position: absolute;
    border-radius: 50%;
    opacity: 0.3;
  }

  &::before {
    width: 400px;
    height: 400px;
    background: #fff;
    top: -100px;
    left: -100px;
  }

  &::after {
    width: 600px;
    height: 600px;
    background: #fff;
    bottom: -200px;
    right: -200px;
  }
}

.login-box {
  width: 420px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  position: relative;
  z-index: 1;
  backdrop-filter: blur(10px);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;

  .logo {
    width: 64px;
    height: 64px;
    margin-bottom: 16px;
  }

  .title {
    font-size: 28px;
    font-weight: 700;
    color: #333;
    margin: 0 0 8px;
  }

  .subtitle {
    font-size: 14px;
    color: #999;
    margin: 0;
  }
}

.login-form {
  .input-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    font-size: 16px;
    color: #909399;
    margin-right: 8px;
  }

  .input-icon svg {
    width: 1em;
    height: 1em;
    fill: currentColor;
  }

  .el-input__wrapper {
    padding: 5px 15px;
    background-color: #fff;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    transition: all 0.3s;
    box-shadow: none;

    &:hover {
      border-color: #c0c4cc;
    }

    &.is-focus {
      border-color: #409eff;
      box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
    }
  }

  .el-input__inner {
    height: 32px;
    line-height: 32px;
    font-size: 14px;
    color: #606266;
  }

  .el-input__prefix-inner {
    display: flex;
    align-items: center;
  }

  .captcha-row {
    display: flex;
    gap: 12px;
    align-items: center;

    .captcha-input {
      flex: 1;
    }

    .captcha-img {
      width: 120px;
      height: 40px;
      border-radius: 4px;
      cursor: pointer;
      border: 1px solid #dcdfe6;
    }
  }
}

.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;

  .forget-password {
    color: #409eff;
    cursor: pointer;
    font-size: 14px;

    &:hover {
      text-decoration: underline;
    }
  }
}

.login-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  letter-spacing: 4px;
}

.login-footer {
  text-align: center;
  margin-top: 24px;
  color: #999;
  font-size: 12px;
}
</style>

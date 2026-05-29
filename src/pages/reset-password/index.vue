<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCaptcha } from '@/api/auth'

const router = useRouter()
const step = ref(1)
const loading = ref(false)
const captchaData = ref({ uuid: '', img: '' })

const formData = reactive({
  username: '',
  captcha: '',
  uuid: '',
  newPassword: '',
  confirmPassword: ''
})

const formRef = ref()

const step1Rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  captcha: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
}

const step2Rules = {
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (_rule: any, value: string, callback: any) => {
        if (value !== formData.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const refreshCaptcha = async () => {
  try {
    captchaData.value = await getCaptcha()
    formData.uuid = captchaData.value.uuid
  } catch (error) {
    console.error('获取验证码失败:', error)
  }
}

const handleNextStep = async () => {
  if (!formRef.value) return
  await formRef.value.validate()
  step.value = 2
}

const handlePrevStep = () => {
  step.value = 1
}

const handleSubmit = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    loading.value = true

    ElMessage.success('密码重置成功')
    setTimeout(() => {
      router.push('/login')
    }, 1500)
  } catch (error: any) {
    ElMessage.error(error.message || '重置失败')
  } finally {
    loading.value = false
  }
}

const handleBackToLogin = () => {
  router.push('/login')
}

refreshCaptcha()
</script>

<template>
  <div class="reset-password-container">
    <div class="reset-box">
      <div class="reset-header">
        <h1 class="title">重置密码</h1>
        <p class="subtitle">请按步骤完成密码重置</p>
      </div>

      <el-steps :active="step - 1" finish-status="success" class="steps">
        <el-step title="验证身份" />
        <el-step title="设置新密码" />
      </el-steps>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="step === 1 ? step1Rules : step2Rules"
        class="reset-form"
      >
        <div v-show="step === 1" class="step-content">
          <el-form-item prop="username">
            <el-input
              v-model="formData.username"
              placeholder="请输入用户名"
              size="large"
              clearable
            >
              <template #prefix>
                <el-icon><User /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item prop="captcha">
            <div class="captcha-row">
              <el-input
                v-model="formData.captcha"
                placeholder="请输入验证码"
                size="large"
                clearable
                class="captcha-input"
              >
                <template #prefix>
                  <el-icon><Key /></el-icon>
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

          <el-button
            type="primary"
            size="large"
            class="submit-btn"
            @click="handleNextStep"
          >
            下一步
          </el-button>
        </div>

        <div v-show="step === 2" class="step-content">
          <el-form-item prop="newPassword">
            <el-input
              v-model="formData.newPassword"
              type="password"
              placeholder="请输入新密码"
              size="large"
              show-password
              clearable
            >
              <template #prefix>
                <el-icon><Lock /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item prop="confirmPassword">
            <el-input
              v-model="formData.confirmPassword"
              type="password"
              placeholder="请确认新密码"
              size="large"
              show-password
              clearable
            >
              <template #prefix>
                <el-icon><Lock /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <div class="btn-group">
            <el-button size="large" class="prev-btn" @click="handlePrevStep">
              上一步
            </el-button>
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              class="submit-btn"
              @click="handleSubmit"
            >
              确认重置
            </el-button>
          </div>
        </div>
      </el-form>

      <div class="back-link">
        <span @click="handleBackToLogin">
          <el-icon><ArrowLeft /></el-icon>
          返回登录
        </span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.reset-password-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.reset-box {
  width: 420px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
}

.reset-header {
  text-align: center;
  margin-bottom: 24px;

  .title {
    font-size: 24px;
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

.steps {
  margin-bottom: 32px;
}

.reset-form {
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

  .btn-group {
    display: flex;
    gap: 12px;

    .prev-btn {
      flex: 1;
    }

    .submit-btn {
      flex: 2;
    }
  }

  .submit-btn {
    width: 100%;
    height: 48px;
    font-size: 16px;
  }
}

.back-link {
  text-align: center;
  margin-top: 24px;

  span {
    color: #409eff;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;

    &:hover {
      text-decoration: underline;
    }
  }
}
</style>

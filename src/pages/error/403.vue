<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const handleGoHome = () => {
  router.push('/')
}

const handleLogout = () => {
  router.push('/login')
}
</script>

<template>
  <div class="error-container">
    <div class="error-content">
      <div class="error-icon">
        <el-icon :size="80"><Lock /></el-icon>
      </div>
      <div class="error-code">403</div>
      <h1 class="error-title">访问被拒绝</h1>
      <p class="error-desc">抱歉，您没有权限访问此页面。请联系管理员获取访问权限。</p>
      <div class="error-actions">
        <el-button type="primary" @click="handleGoHome">返回首页</el-button>
        <el-button @click="handleLogout">重新登录</el-button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.error-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.error-content {
  text-align: center;
  color: #fff;

  .error-icon {
    margin-bottom: 16px;
  }

  .error-code {
    font-size: 120px;
    font-weight: 700;
    line-height: 1;
    text-shadow: 4px 4px 8px rgba(0, 0, 0, 0.3);
  }

  .error-title {
    font-size: 32px;
    margin: 16px 0;
    font-weight: 600;
  }

  .error-desc {
    font-size: 16px;
    opacity: 0.9;
    margin-bottom: 32px;
  }

  .error-actions {
    display: flex;
    gap: 16px;
    justify-content: center;
  }
}
</style>

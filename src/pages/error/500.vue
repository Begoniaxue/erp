<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const handleGoHome = () => {
  router.push('/')
}

const handleRefresh = () => {
  window.location.reload()
}
</script>

<template>
  <div class="error-container">
    <div class="error-content">
      <div class="error-icon">
        <el-icon :size="80"><Warning /></el-icon>
      </div>
      <div class="error-code">500</div>
      <h1 class="error-title">服务器错误</h1>
      <p class="error-desc">抱歉，服务器内部出现错误。请稍后重试或联系技术支持。</p>
      <div class="error-actions">
        <el-button type="primary" @click="handleGoHome">返回首页</el-button>
        <el-button @click="handleRefresh">刷新页面</el-button>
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
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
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

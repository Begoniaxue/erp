import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { generateSign } from '@shared/utils/sign'
import type { ApiResponse } from '@shared/types'

const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_APP_API_BASE_URL || '/api',
  timeout: Number(import.meta.env.VITE_APP_TIMEOUT) || 15000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
})

const getToken = (): string | null => {
  const userStore = localStorage.getItem('user')
  if (userStore) {
    try {
      const parsed = JSON.parse(userStore)
      return parsed.token || null
    } catch {
      return null
    }
  }
  return null
}

const handleLogout = () => {
  ElMessageBox.confirm('登录状态已过期，请重新登录', '系统提示', {
    confirmButtonText: '重新登录',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(() => {
      localStorage.removeItem('user')
      sessionStorage.clear()
      window.location.href = '/login'
    })
    .catch(() => {})
}

service.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    const appId = import.meta.env.VITE_APP_ID || 'erp-app-2024'
    const appSecret = import.meta.env.VITE_APP_SECRET || 'erp-app-secret-key-2024'
    const timestamp = Date.now().toString()
    const nonce = Math.random().toString(36).substring(2, 10)

    const params: Record<string, any> = {
      appId,
      timestamp,
      nonce,
      ...(config.params || {}),
      ...(config.data || {})
    }

    const sign = await generateSign(params, appSecret)

    config.headers['X-App-Id'] = appId
    config.headers['X-Timestamp'] = timestamp
    config.headers['X-Nonce'] = nonce
    config.headers['X-Sign'] = sign

    return config
  },
  (error) => {
    console.error('Request Error:', error)
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  (response: AxiosResponse) => {
    if (response.config.responseType === 'blob') {
      return response.data
    }

    const res: ApiResponse = response.data

    if (res.code === 200) {
      return res.data
    }

    if (res.code === 401) {
      handleLogout()
      return Promise.reject(new Error(res.message || '未授权'))
    }

    if (res.code === 403) {
      ElMessage.error(res.message || '没有权限访问')
      return Promise.reject(new Error(res.message || '没有权限访问'))
    }

    if (res.code === 500) {
      ElMessage.error(res.message || '服务器内部错误')
      return Promise.reject(new Error(res.message || '服务器内部错误'))
    }

    ElMessage.error(res.message || '请求失败')
    return Promise.reject(new Error(res.message || '请求失败'))
  },
  (error) => {
    console.error('Response Error:', error)

    if (error.response) {
      const { status } = error.response

      switch (status) {
        case 400:
          ElMessage.error(error.response.data?.message || '请求参数错误')
          break
        case 401:
          handleLogout()
          break
        case 403:
          ElMessage.error('没有权限访问')
          break
        case 404:
          ElMessage.error('请求地址不存在')
          break
        case 500:
          ElMessage.error(error.response.data?.message || '服务器内部错误')
          break
        case 502:
          ElMessage.error('网关错误')
          break
        case 503:
          ElMessage.error('服务不可用')
          break
        case 504:
          ElMessage.error('网关超时')
          break
        default:
          ElMessage.error(`请求失败：${error.message}`)
      }
    } else if (error.message.includes('timeout')) {
      ElMessage.error('请求超时，请稍后重试')
    } else if (error.message.includes('Network')) {
      ElMessage.error('网络错误，请检查网络连接')
    } else {
      ElMessage.error(`请求失败：${error.message}`)
    }

    return Promise.reject(error)
  }
)

export function get<T = any>(url: string, params?: Record<string, any>, config?: AxiosRequestConfig): Promise<T> {
  return service.get(url, { params, ...config })
}

export function post<T = any>(url: string, data?: Record<string, any>, config?: AxiosRequestConfig): Promise<T> {
  return service.post(url, data, config)
}

export function put<T = any>(url: string, data?: Record<string, any>, config?: AxiosRequestConfig): Promise<T> {
  return service.put(url, data, config)
}

export function del<T = any>(url: string, params?: Record<string, any>, config?: AxiosRequestConfig): Promise<T> {
  return service.delete(url, { params, ...config })
}

export function upload<T = any>(url: string, file: File, config?: AxiosRequestConfig): Promise<T> {
  const formData = new FormData()
  formData.append('file', file)
  return service.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    ...config
  })
}

export function download(url: string, params?: Record<string, any>, filename?: string): void {
  service
    .get<Blob>(url, {
      params,
      responseType: 'blob'
    })
    .then((data) => {
      const blob = data as unknown as Blob
      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = filename || ''
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(downloadUrl)
    })
    .catch((error) => {
      console.error('Download error:', error)
      ElMessage.error('下载失败')
    })
}

export default service

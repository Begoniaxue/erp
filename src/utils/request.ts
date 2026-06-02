import axios from 'axios'
import { ElMessage } from 'element-plus'
import { generateSignHeaders } from '@/utils/sign'

const TOKEN_KEY = 'ERP_TOKEN'

const request = axios.create({
  baseURL: '',
  timeout: 15000,
})

request.interceptors.request.use(async (config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  try {
    const method = config.method?.toUpperCase() || 'GET'
    const path = config.url || ''
    const signHeaders = await generateSignHeaders(method, path, config.data)
    config.headers['X-Timestamp'] = signHeaders['X-Timestamp']
    config.headers['X-Nonce'] = signHeaders['X-Nonce']
    config.headers['X-Sign'] = signHeaders['X-Sign']
  } catch {}

  return config
})

request.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code !== undefined && res.code !== 0) {
      ElMessage.error(res.message || '请求失败')
      if (res.code === 401) {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem('ERP_USER_INFO')
        window.location.href = '/login'
      }
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res
  },
  (error) => {
    if (error.response) {
      const status = error.response.status
      if (status === 401) {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem('ERP_USER_INFO')
        window.location.href = '/login'
      } else if (status === 403) {
        ElMessage.error('没有权限访问')
      } else {
        ElMessage.error(error.response.data?.message || '服务器错误')
      }
    } else {
      ElMessage.error('网络连接失败')
    }
    return Promise.reject(error)
  }
)

export default request

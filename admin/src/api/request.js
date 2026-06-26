import axios from 'axios'
import { Message } from 'element-ui'
import router from '../router'
import store from '../store'
import BASE_URL from './config'

const request = axios.create({
  baseURL: BASE_URL,
  timeout: 10000
})

request.interceptors.request.use(
  config => {
    const token = store.state.token
    if (token) {
      config.headers['Authorization'] = token
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 将相对/旧IP图片路径转为当前后端完整 URL
function fixImageUrls(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(item => fixImageUrls(item));
  const result = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const val = obj[key];
      if (typeof val === 'string' && val.startsWith('/uploads/')) {
        // 相对路径 → 补全
        result[key] = BASE_URL + val;
      } else if (typeof val === 'string' && val.includes('/uploads/') && (val.startsWith('http://') || val.startsWith('https://'))) {
        // 任何旧IP地址的/uploads/ → 提取路径，拼上当前BASE_URL
        var pathStart = val.indexOf('/uploads/');
        result[key] = BASE_URL + val.substring(pathStart);
      } else if (typeof val === 'string' && (val.includes('localhost') || val.includes('127.0.0.1'))) {
        result[key] = val.replace(/https?:\/\/(localhost|127\.0\.0\.1):\d+/g, BASE_URL);
      } else if (typeof val === 'object') {
        result[key] = fixImageUrls(val);
      } else {
        result[key] = val;
      }
    }
  }
  return result;
}

request.interceptors.response.use(
  response => {
    const res = response.data
    if (res.code !== 200) {
      Message.error(res.msg || '请求失败')
      if (res.code === 401) {
        store.dispatch('logout')
        router.push('/login')
      }
      return Promise.reject(new Error(res.msg || '请求失败'))
    }
    // 自动修正图片 URL（相对路径 → 完整 URL）
    if (res.data) {
      res.data = fixImageUrls(res.data);
    }
    return res
  },
  error => {
    Message.error(error.message || '网络错误')
    return Promise.reject(error)
  }
)

// 文件上传方法（multipart/form-data）
request.uploadFile = function(file) {
  const formData = new FormData()
  formData.append('file', file)
  const token = store.state.token || ''
  return axios.post(BASE_URL + '/api/file/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      'Authorization': token
    }
  })
}

export default request

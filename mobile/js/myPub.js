import { apiBaseUrl } from './webConfig.js';

const { showFailToast } = vant;

export const httpResult = async (path, body) => {
  const formData = new FormData()
  for (const key in body) {
    formData.append(key, body[key])
  }
  const token = sessionStorage.getItem('token')
  if (token) {
    formData.append('token', token)
  }

  const response = await fetch(apiBaseUrl + path, {
    method: 'POST',
    body: formData,
    //headers: {'Content-Type': 'application/json'},
    //body: JSON.stringify(body)
  });
  if (!response.ok) {
    showFailToast({
      message: '网络响应不正常.',
      type: 'error',
      plain: true,
    })
    return false
  }
  const result = await response.json()
  if (result.code != '0') {
    showFailToast({
      message: result.message,
      type: 'error',
      plain: true,
    })
    if (result.code == 110) {
      location.assign('login_views.html')
    }
    return false
  }
  return result
}

export const setSessionStorage = (key, value) => {
  try {
    const jsonStr = JSON.stringify(value)
    sessionStorage.setItem(key, jsonStr)
    return true
  } catch (e) {
    console.error('sessionStorage存储失败:', e)
    return false
  }
}

export const getSessionStorage = (key) => {
  try {
    const jsonStr = sessionStorage.getItem(key)
    if (jsonStr === null) return null
    return JSON.parse(jsonStr)
  } catch (e) {
    console.error('sessionStorage读取失败:', e)
    return null
  }
}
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
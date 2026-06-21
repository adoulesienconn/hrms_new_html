import { apiBaseUrl } from './webConfig.js';

const { showFailToast } = vant;

// ✅ 新增：动态计算 mobile/ 根目录的绝对路径，避免子目录页面里用相对路径跳转导致 404
// 原理：myPub.js 本身固定位于 mobile/js/myPub.js，
// 用 import.meta.url 拿到这个文件的真实地址，再向上退一级就是 mobile/ 根目录，
// 无论调用页面在 mobile/、mobile/index/ 还是更深的子目录，跳转结果都是一致的绝对路径。
const getMobileRoot = () => {
  // import.meta.url 形如 http://localhost:813/hrms_new_html/mobile/js/myPub.js
  const url = new URL('.', import.meta.url); // -> .../mobile/js/
  return new URL('../', url).href; // -> .../mobile/
};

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
<<<<<<< HEAD
      // ✅ 修复：原先的 location.assign('login.html') 是相对路径，
      // 在 mobile/index/ 等子目录页面触发时会被错误解析为 mobile/index/login.html（404）。
      // 现在用 getMobileRoot() 算出 mobile/ 根目录的绝对地址，再拼接 login.html，
      // 保证无论从哪个子目录触发，都能正确跳转到 mobile/login.html。
      location.assign(getMobileRoot() + 'login.html')
=======
      location.assign('login.html')
>>>>>>> a903e471f32881d7d67184add87f04d86e63eb33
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

<<<<<<< HEAD
// ⚠️ 注意：以下 url 仍为相对路径，仅在调用方与目标页面位于同一目录时才正确解析
// （例如 mobile/index/ 下的页面互相跳转）。如果未来有子目录页面要跳转回这些 tabbar 页，
// 也会复现 login.html 同样的 404 问题，到时可仿照 getMobileRoot() 的方式处理。
export const tabbarItems = [
  { icon: 'wap-home-o', url: 'index.html', text: '首页' },
  { icon: 'user-o', url: 'my.html', text: '我的' },
  { icon: 'chat-o', url:"chat.html", text: '消息' },
  { icon: 'setting-o', url: 'setting.html', text: '设置' },
=======
export const tabbarItems = [
  { icon: 'chat-o', url: 'index.html', text: '消息' },
  { icon: 'wap-home-o', url: 'index.html', text: '主页' },
  { icon: 'friends-o', text: '同事' },
  { icon: 'user-o', url: 'my.html', text: '我的' }
>>>>>>> a903e471f32881d7d67184add87f04d86e63eb33
];
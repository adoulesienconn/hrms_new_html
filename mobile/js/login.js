import { httpResult,setSessionStorage } from './myPub.js'; //获取 httpResult

const { createApp, ref, reactive } = Vue

const response = await fetch('views/login_views.html');
const template = await response.text();

const app = createApp({
  template,
  setup() {
    const { showSuccessToast, showFailToast } = vant;

    // ------ 表单验证规则 ------
    const rules = {
      phone: [
        { required: true, message: '请输入手机号' },
        { 
          pattern: /^1[3-9]\d{9}$/, 
          message: '请输入正确的11位手机号' 
        }
      ],
      password: [
        { required: true, message: '请输入密码' },
        { 
          validator: (val) => val.length >= 6, 
          message: '密码长度不能少于6位' 
        }
      ]
    };

    const formRef = ref(null);
    const loading = ref(false);

    // 表单数据
    const onform = reactive({
      phone: localStorage.getItem('rememberUsername') || '',
      password: localStorage.getItem('rememberPassword') || '',
      remember: !!localStorage.getItem('rememberUsername') 
    });

    const onSubmit = () => {
      formRef.value.validate()
        .then(async () => {
          loading.value = true;
          try {
            const result = await httpResult('emp/login', {
              phone: onform.phone,
              password: onform.password
            });

            if (result && result.token) {
              sessionStorage.setItem('token', result.token);
              setSessionStorage('userInfo', result.userInfo);

              // ✅ 广播给网页端
              localStorage.setItem('broadcast_token', JSON.stringify({
                token: result.token,
                userInfo: result.userInfo,
                time: Date.now()
              }));
              localStorage.removeItem('broadcast_token');

              if (onform.remember) {
                localStorage.setItem('rememberUsername', onform.phone);
                localStorage.setItem('rememberPassword', onform.password);
              } else {
                // 用户名密码清除逻辑
                  localStorage.removeItem('rememberUsername');
                  localStorage.removeItem('rememberPassword')
                }
              showSuccessToast('登录成功，正在跳转...');
              setTimeout(() => { location.assign('index.html') }, 1500);
            } else {
              console.log('result none');
              showFailToast(result?.message || '用户名或密码错误')
            }
          } catch (error) {
            console.error('登录请求失败:', error);
            showFailToast('网络或服务器异常');
          } finally {
            loading.value = false;
          }
        })
        .catch((errors) => {
          showFailToast('请正确填写表单信息');
        });
    };

    // 显示密码
    const isPasswordVisible = ref(false); 
    const togglePasswordVisibility = () => {
      isPasswordVisible.value = !isPasswordVisible.value;
    };

    //------ 忘记密码 ------
    const showForgetDialog = ref(false);
    const forgetForm = reactive({
      email: '',
      code: '',
      newPassword: '',
      confirmPassword: ''
    });
    const countdown = ref(0);
    let timer = null;
    // 打开忘记密码弹窗
    const openForgetPassword = () => {
      showForgetDialog.value = true;
    };
    // 校验两次密码一致性
    const validatePasswordMatch = (val) => {
      return val === forgetForm.newPassword || '两次输入的密码不一致';
    };
    // 发送验证码
    const sendCode = async () => {
      if (countdown.value > 0) return;
      if (!forgetForm.email) {
        showFailToast('请先输入邮箱');
        return;
      }
      // 正则简单校验邮箱
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(forgetForm.email)) {
          showFailToast('请输入有效的邮箱地址');
          return;
        }
      // 模拟 API 调用
      showSuccessToast('验证码已发送');
      countdown.value = 60;
      timer = setInterval(() => {
        if (countdown.value > 0) {
          countdown.value--;
        } else {
          clearInterval(timer);
          timer = null;
        }
      }, 1000);
    };
    // 提交重置密码
    const onConfirmForget = async () => {
      if (!forgetForm.code || !forgetForm.newPassword) {
        showFailToast('请填写完整信息');
        return false; // 关键：返回 false
      }
      if (forgetForm.newPassword !== forgetForm.confirmPassword) {
        showFailToast('两次密码不一致');
        return false; // 关键：返回 false
      }
      try {
        // 调用重置接口...
        showSuccessToast('密码重置成功');
        // 清空表单
        Object.assign(forgetForm, { email: '', code: '', newPassword: '', confirmPassword: '' });
        return true; // 校验通过，允许关闭
      } catch (e) {
        return false; // 接口报错，不关闭
      }
    };
    // 定义拦截函数
    const onBeforeClose = async (action) => {
      if (action === 'confirm') {
        // 只有点击确认按钮时才执行逻辑
        const isValid = await onConfirmForget(); // 调用你原本的提交逻辑
        return isValid; // 返回 true 关闭，返回 false 拦截
      }
      return true; // 点击取消按钮则允许关闭
    };

     // ------ 微信登陆 ------
    const onWechatLogin = () => {
      showFailToast('暂不支持微信登陆');
    };
    
    // ------ 短信登陆 ------
    const onSmsLogin = () => {
      showFailToast('暂不支持短信登录');
    };

    window.addEventListener('storage', (e) => {
      if (e.key === 'broadcast_token' && e.newValue) {
        try {
          const data = JSON.parse(e.newValue);
          if (data.token) {
            sessionStorage.setItem('token', data.token);
            setSessionStorage('userInfo', data.userInfo);
            showSuccessToast('登录成功，正在跳转...');
            setTimeout(() => { location.assign('index.html') }, 1500);
          }
        } catch(err) {
          console.error('解析广播数据失败:', err);
        }
      }
    });

    return {
      //登陆接口
      onform,
      formRef,
      rules,
      loading,
      isPasswordVisible,
      togglePasswordVisibility,
      onSubmit,
      
      // 忘记密码
      showForgetDialog,
      forgetForm,
      countdown,
      openForgetPassword,
      sendCode,
      onConfirmForget,
      validatePasswordMatch,
      onBeforeClose,

      onWechatLogin,
      onSmsLogin,
    };
  }
});
app.use(vant);
app.mount('#app');

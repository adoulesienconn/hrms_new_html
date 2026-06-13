import { HeaderNav, SideMenu } from './pubComponent.js';
import { httpResult, setSessionStorage } from './myPub.js';

const { createApp, ref, reactive } = Vue;
const { ElMessage, ElMessageBox } = ElementPlus;

const app = createApp({
	setup() {
		// 使用Element Plus图标
		const { User, Lock } = ElementPlusIconsVue;

		// 表单数据
		const form = reactive({
			username: localStorage.getItem('rememberUsername') || '',
			password: sessionStorage.getItem('rememberPassword') || '',
			remember: !!localStorage.getItem('rememberUsername') // !! 转换为布尔值

			// localStorage：持久存储，关闭浏览器后仍存在，适合保存长期数据（如记住密码）
			// sessionStorage：会话存储，关闭标签页或浏览器后清除，适合保存临时数据（如 token）
		});

		// 加载状态
		const loading = ref(false);

		// 表单引用
		const loginForm = ref(null);

		// 表单验证规则
		const rules = {
			username: [
				{ required: true, message: '请输入用户名', trigger: 'blur' },
				{ min: 3, message: '用户名长度不能少于3个字符', trigger: 'blur' }
			],
			password: [
				{ required: true, message: '请输入密码', trigger: 'blur' },
				{ min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
			]
		};

		// 处理登录
		const handleLogin = () => {
			loginForm.value.validate(async (valid) => {
				if (valid) {
					loading.value = true;
					const result = await httpResult('emp/login', { phone: form.username, password: form.password })

					loading.value = false;
					if (result) {
						// 保存登录状态
						if (result.token) {
							sessionStorage.setItem('token', result.token);
							setSessionStorage('userInfo', result.userInfo);

							localStorage.setItem('broadcast_token', JSON.stringify({
								token: result.token,
								userInfo: result.userInfo,
								time: Date.now()  // 每次都不同，确保事件触发
							}));
							// 广播完立刻清掉，localStorage 只作为消息通道，不持久保存
							localStorage.removeItem('broadcast_token');

							if (form.remember) {
								localStorage.setItem('rememberUsername', form.username);
								localStorage.setItem('rememberPassword', form.password);
							}
						}
						ElMessage({
							message: '登录成功，正在跳转到系统首页...',
							type: 'success',
							duration: 2000
						});
						loading.value = false;
						setTimeout(() => { location.assign('index.html') }, 1500)
					} else {
						console.log('result none');
					}
				} else {
					ElMessage({
						message: '请正确填写表单信息',
						type: 'warning'
					});
				}
			});
		};

		// 忘记密码功能
		const forgotPassword = () => {
			ElMessageBox.prompt('请输入您的注册邮箱', '重置密码', {
				confirmButtonText: '发送重置链接',
				cancelButtonText: '取消',
				inputPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
				inputErrorMessage: '请输入有效的邮箱地址'
			}).then(({ value }) => {
				ElMessage({
					type: 'success',
					message: `重置链接已发送到: ${value}`
				});
			}).catch(() => {
				// 用户取消
			});
		};

		// 微信登录
		const loginWithWechat = () => {
			ElMessage({
				message: '微信登录功能暂未开发',
				type: 'info',
				duration: 2000
			});
		};

		// 短信登录
		const loginWithSMS = () => {
			ElMessage({
				message: '短信登录功能暂未开发',
				type: 'info',
				duration: 2000
			});
		};

		window.addEventListener('storage', (e) => {
			if (e.key === 'broadcast_token' && e.newValue) {
				try {
				const data = JSON.parse(e.newValue);
				if (data.token) {
					sessionStorage.setItem('token', data.token);
					setSessionStorage('userInfo', data.userInfo);
					ElMessage({
					message: '登录成功，正在跳转到系统首页...',
					type: 'success',
					duration: 2000
					});
					setTimeout(() => { location.assign('index.html') }, 1500);
				}
				} catch(err) {
				console.error('解析广播数据失败:', err);
				}
			}
		});

		return {
			// 图标
			User,
			Lock,

			// 数据
			form,
			loading,
			loginForm,
			rules,

			// 方法
			handleLogin,
			forgotPassword,
			loginWithWechat,
			loginWithSMS
		};
	}
});

// 使用Element Plus
app.use(ElementPlus);
app.mount('#app');
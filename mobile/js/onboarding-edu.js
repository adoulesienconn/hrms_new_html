const { createApp, ref, reactive, watch, onMounted } = Vue;

const app = createApp({
    setup() {
        
        const active = ref(2);

        const formData = reactive({
            education: [
                { school: '', degree: '', period: '', major: '', honors: '' }
            ]
        });

        // 弹窗与选择器状态
        const showPicker = ref(false);
        const currentEduIndex = ref(null); // 记录当前正在为第几条教育经历选择学历
        
        // 学历数据源
        const degreeColumns = [
            { text: '初中及以下', value: '初中及以下' },
            { text: '高中/中专', value: '高中/中专' },
            { text: '大专', value: '大专' },
            { text: '本科', value: '本科' },
            { text: '硕士', value: '硕士' },
            { text: '博士', value: '博士' }
        ];

        // 开启当前行的学历选择器
        const openDegreePicker = (index) => {
            currentEduIndex.value = index;
            showPicker.value = true;
        };

        // 确认选择学历（兼容 Vant3 和 Vant4 的事件参数）
        const onConfirmDegree = (result) => {
            let selectedText = '';
            
            if (result && result.selectedOptions && result.selectedOptions[0]) {
                // Vant 4 语法
                selectedText = result.selectedOptions[0].text;
            } else if (result && result.text) {
                // 部分版本的对象结构
                selectedText = result.text;
            } else {
                // Vant 3 字符串数组语法
                selectedText = result;
            }

            if (currentEduIndex.value !== null) {
                formData.education[currentEduIndex.value].degree = selectedText;
            }
            showPicker.value = false;
        };

        // 添加教育经历
        const addEdu = () => {
            formData.education.push({ school: '', degree: '', period: '', major: '', honors: '' });
        };

        // 删除教育经历
        const removeEdu = (index) => {
            if (formData.education.length > 1) {
                formData.education.splice(index, 1);
            } else {
                vant.showToast('至少需要保留一条教育经历');
            }
        };

        // 保存教育经历数据
        const saveEducationData = () => {
            sessionStorage.setItem('educationData', JSON.stringify(formData.education));
        };

        // 加载已保存的教育经历数据
        const loadEducationData = () => {
            const saved = sessionStorage.getItem('educationData');
            if (saved) {
                try {
                    const data = JSON.parse(saved);
                    if (Array.isArray(data) && data.length > 0) {
                        formData.education = data;
                    }
                } catch (e) {
                    console.error('加载教育经历失败', e);
                }
            }
        };

        // 监听变化自动保存
        watch(
            () => formData.education,
            () => {
                saveEducationData();
            },
            { deep: true }
        );

        // 上一步：跳转到工作经历页面
        const goPrev = () => {
            saveEducationData();
            window.location.href = 'onboarding-work.html';
        };

        // 下一步：校验通过后保存并跳转到家庭信息页面
        const handleNext = async () => {
            saveEducationData();
            window.location.href = 'onboarding-fam.html';
        };

        // 测试填表：填充教育经历数组
        const fillTestData = () => {
            formData.education = [
                {
                    school: '清华大学',
                    degree: '本科',
                    period: '2015.09 - 2019.06',
                    major: '软件工程',
                    honors: '优秀毕业生，ACM校队成员'
                },
            ];
            saveEducationData();
            
            // 检查并补充工作经历测试数据
            const existingWork = sessionStorage.getItem('workData');
            if (!existingWork) {
                const defaultWork = [
                    {
                        company: '网林互联科技有限公司',
                        period: '2023.01 - 2026.02',
                        position: '高级开发经理',
                        content: '主导研发了企业级薪资绩效系统，调优前端渲染架构。'
                    }
                ];
                sessionStorage.setItem('workData', JSON.stringify(defaultWork));
            }
            
            vant.showToast({ message: '教育经历测试数据已填充', position: 'top' });
        };

        const handleConfirmEdit = () => {
            saveEducationData();
            vant.showToast({ type: 'success', message: '教育经历修改成功' });
            setTimeout(() => { window.location.href = 'my.html'; }, 1000);
        };

        // 新增：识别场景
        const urlParams = new URLSearchParams(window.location.search);
        const scene = ref(urlParams.get('scene') || 'onboarding');

        onMounted(() => {
            if (scene.value !== 'edit') {
                const basicsData = sessionStorage.getItem('basicsData');
                if (!basicsData) {
                    vant.showDialog({
                        title: '提示',
                        message: '您的基础信息未登记或登记已过期，请重新登记',
                        confirmButtonText: '返回登录',
                    }).then(() => {
                        window.location.href = 'onboarding.html';
                    });
                    return;
                }
            }
            loadEducationData();
        });

        return {
            formData,
            showPicker,
            degreeColumns,
            scene,
            active,
            openDegreePicker,
            onConfirmDegree,
            addEdu,
            removeEdu,
            goPrev,
            handleNext,
            handleConfirmEdit,
            fillTestData
        };
    }
});

app.use(vant);
app.mount('#app');
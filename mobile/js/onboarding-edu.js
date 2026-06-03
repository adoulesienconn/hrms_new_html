const { createApp, ref, reactive, watch, onMounted } = Vue;

const app = createApp({
    setup() {
        // 将结构改为数组，默认包含一条空数据
        const formData = reactive({
            education: [
                { school: '', period: '', major: '', honors: '' }
            ]
        });

        // 添加教育经历
        const addEdu = () => {
            formData.education.push({ school: '', period: '', major: '', honors: '' });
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
                    period: '2015.09 - 2019.06',
                    major: '软件工程',
                    honors: '优秀毕业生，ACM校队成员'
                },
                {
                    school: '北京大学',
                    period: '2019.09 - 2022.06',
                    major: '计算机科学与技术',
                    honors: '国家奖学金'
                }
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
            
            // 检查并补充家庭信息测试数据
            const existingFamily = sessionStorage.getItem('familyData');
            if (!existingFamily) {
                const defaultFamily = [
                    {
                        name: '李明',
                        relation: '父子',
                        phone: '13812345678',
                        address: '北京市海淀区中关村大街1号'
                    }
                ];
                sessionStorage.setItem('familyData', JSON.stringify(defaultFamily));
            }
            
            vant.showToast({ message: '教育经历测试数据已填充', position: 'top' });
        };

        onMounted(() => {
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
            loadEducationData();
        });

        return {
            formData,
            addEdu,
            removeEdu,
            goPrev,
            handleNext,
            fillTestData
        };
    }
});

app.use(vant);
app.mount('#app');
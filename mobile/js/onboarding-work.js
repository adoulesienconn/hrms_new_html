const { createApp, ref, reactive, watch, onMounted } = Vue;

const app = createApp({
    setup() {

        const formData = reactive({
            work: [
                { company: '', period: '', position: '', content: '', salary: '', witness: '', witnessContact: '' }
            ]
        });

        // --- 工作经历管理 ---
        const addWork = () => {
            formData.work.push({ company: '', period: '', position: '', content: '', salary: '', witness: '', witnessContact: '' });
        };

        const removeWork = (index) => {
            if (formData.work.length > 1) {
                formData.work.splice(index, 1);
            } else {
                vant.showToast({ message: '至少需要保留一条工作经历', position: 'top' });
            }
        };

        // 保存工作经历数据到 sessionStorage
        const saveWorkData = () => {
            const workCopy = JSON.parse(JSON.stringify(formData.work));
            sessionStorage.setItem('workData', JSON.stringify(workCopy));
        };

        const isLoaded = ref(false);

        watch(
            () => formData.work,
            () => {
                if (isLoaded.value) {
                    saveWorkData();
                }
            },
            { deep: true }
        );

        // 加载已保存的工作经历数据
        const loadWorkData = () => {
            const savedWork = sessionStorage.getItem('workData');
            if (savedWork) {
                try {
                    const workArray = JSON.parse(savedWork);
                    if (workArray && workArray.length > 0) {
                        formData.work = workArray;
                    }
                } catch (e) {}
            }
            isLoaded.value = true; // 加载完成后才允许 watch 触发保存
        };

        const handleNext = () => {
            saveWorkData();
            window.location.href = 'onboarding-edu.html';
        };

        // 测试填表（仅开发使用，生产环境应移除）
        const fillTestData = () => {
            formData.work = [
                {
                    company: '网林互联科技有限公司',
                    period: '2023.01 - 2026.02',
                    position: '高级开发经理',
                    content: '主导研发了企业级薪资绩效系统，调优前端渲染架构。',
                    salary: '20000',
                    witness: '张三',
                    witnessContact: '13800138000'
                },
            ];
            saveWorkData();
            
            sessionStorage.setItem('educationData', JSON.stringify(testEducation));
            sessionStorage.setItem('familyData', JSON.stringify(testFamily));

            vant.showToast({ message: '测试数据填充完毕', position: 'top' });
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
            } else {
                loadWorkData();
            }
        });

        return {
            formData,
            addWork,
            removeWork,
            handleNext,
            fillTestData
        };
    }
});

app.use(vant);
app.mount('#app');
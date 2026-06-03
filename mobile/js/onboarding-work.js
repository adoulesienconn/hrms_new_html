const { createApp, ref, reactive, watch, onMounted } = Vue;

const app = createApp({
    setup() {
        
        const formData = reactive({
            work: [
                { company: '', period: '', position: '', content: '' }
            ]
        });

        // --- 工作经历管理 ---
        const addWork = () => {
            formData.work.push({ company: '', period: '', position: '', content: '' });
        };

        const removeWork = (index) => {
            if (formData.work.length > 1) {
                formData.work.splice(index, 1);
                saveWorkData(); // 删除后保存
            } else {
                vant.showToast({ message: '至少需要保留一条工作经历', position: 'top' });
            }
        };

        // 保存工作经历数据到 sessionStorage
        const saveWorkData = () => {
            const workCopy = JSON.parse(JSON.stringify(formData.work));
            sessionStorage.setItem('workData', JSON.stringify(workCopy));
        };

        // 监听数据变化自动保存
        watch(
            () => formData.work,
            () => {
                saveWorkData();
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
        };

        // 下一步：校验通过后跳转到教育经历页面
        const handleNext = async () => {
            // 校验所有必填项 van-form 会自动处理，此方法在表单验证通过后调用
            saveWorkData(); // 最终保存一次
            window.location.href = 'onboarding-edu.html';
        };

        // 测试填表：填充工作经历数据，并同时预设教育经历和家庭信息测试数据到 sessionStorage
        const fillTestData = () => {
            formData.work = [
                {
                    company: '网林互联科技有限公司',
                    period: '2023.01 - 2026.02',
                    position: '高级开发经理',
                    content: '主导研发了企业级薪资绩效系统，调优前端渲染架构。'
                },
            ];
            saveWorkData();
            
            const testEducation = {
                school: '浙江大学',
                period: '2016.09 - 2020.06',
                major: '计算机科学与技术',
                honors: '国家一等奖学金、校优秀毕业生称号'
            };
            const testFamily = {
                name: '王天',
                relationship: '父子',
                phone: '13566667777',
                address: '浙江省杭州市西湖区文三路科技大厦'
            };
            sessionStorage.setItem('educationData', JSON.stringify(testEducation));
            sessionStorage.setItem('familyData', JSON.stringify(testFamily));
            
            vant.showToast({ message: '测试数据填充完毕（含后续页面数据）', position: 'top' });
        };

        onMounted(() => {
            // 检查基本信息是否存在（若不存在则跳回）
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
            loadWorkData();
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
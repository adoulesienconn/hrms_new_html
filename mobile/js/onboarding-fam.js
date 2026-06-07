const { createApp, ref, reactive, watch, onMounted } = Vue;

const app = createApp({
    setup() {
        
        const formData = reactive({
            family: [
                { name: '', relation: '', phone: '', address: '' }
            ]
        });

        // --- 家庭信息增删逻辑 ---
        const addFam = () => {
            formData.family.push({ name: '', relation: '', phone: '', address: '' });
        };

        const removeFam = (index) => {
            if (formData.family.length > 1) {
                formData.family.splice(index, 1);
            } else {
                vant.showToast('至少需要保留一位紧急联系人');
            }
        };

        // --- 家庭关系选择器 ---
        const relationOptions = [
            { text: '父子', value: '父子' },
            { text: '母子', value: '母子' },
            { text: '配偶', value: '配偶' },
            { text: '子女', value: '子女' },
            { text: '兄弟姐妹', value: '兄弟姐妹' },
            { text: '其他', value: '其他' }
        ];
        
        const showRelationPicker = ref(false);
        const pickerRelationValue = ref([]);
        const currentEditIndex = ref(-1); // 记录当前正在选择关系的家属索引

        // 打开关系选择器，并回显当前家属的关系
        const openRelationPicker = (index) => {
            currentEditIndex.value = index;
            const currentRelation = formData.family[index].relation;
            if (currentRelation) {
                const matched = relationOptions.find(opt => opt.text === currentRelation);
                pickerRelationValue.value = matched ? [matched.value] : [];
            } else {
                pickerRelationValue.value = [];
            }
            showRelationPicker.value = true;
        };

        // 确认选择关系
        const onRelationConfirm = ({ selectedOptions }) => {
            if (currentEditIndex.value !== -1 && selectedOptions.length > 0) {
                formData.family[currentEditIndex.value].relation = selectedOptions[0].text;
            }
            showRelationPicker.value = false;
        };

        // 保存家庭信息数据
        const saveFamilyData = () => {
            sessionStorage.setItem('familyData', JSON.stringify(formData.family));
        };

        // 加载已保存的家庭信息
        const loadFamilyData = () => {
            const saved = sessionStorage.getItem('familyData');
            if (saved) {
                try {
                    const data = JSON.parse(saved);
                    if (Array.isArray(data) && data.length > 0) {
                        formData.family = data;
                    }
                } catch (e) {
                    console.error('加载家庭信息失败', e);
                }
            }
        };

        // 监听数据变化自动保存
        watch(
            () => formData.family,
            () => {
                saveFamilyData();
            },
            { deep: true }
        );

        // 上一步：跳转到教育经历页面
        const goPrev = () => {
            saveFamilyData();
            window.location.href = 'onboarding-edu.html';
        };

        // --- Mock API ---
        const mockSubmitAllDataAPI = (data) => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve({ code: 200, msg: 'success' });
                }, 1500);
            });
        };

        // 最终表单提交：合并全部数据
        const onFormSubmit = async () => {
            try {
                vant.showLoadingToast({
                    message: '正在提交入职申请...',
                    forbidClick: true,
                    duration: 0
                });
                
                const basicsData = JSON.parse(sessionStorage.getItem('basicsData') || '{}');
                const workData = JSON.parse(sessionStorage.getItem('workData') || '[]');
                const educationData = JSON.parse(sessionStorage.getItem('educationData') || '[]');
                const familyData = JSON.parse(sessionStorage.getItem('familyData') || '[]');
                
                // 合并完整数据
                const completeData = {
                    ...basicsData,
                    work: workData,
                    education: educationData,
                    family: familyData
                };
                
                const submitRes = await mockSubmitAllDataAPI(completeData);
                if (submitRes.code === 200) {
                    vant.closeToast();
                    vant.showDialog({
                        title: '入职申请完成',
                        message: '您的所有档案信息已同步上报人事系统！',
                        confirmButtonText: '我知道了',
                        confirmButtonColor: '#1a8cff',
                    }).then(() => {
                        console.log('完整档案数据集：', JSON.stringify(completeData, null, 2));
                        // 清空所有会话存储
                        sessionStorage.removeItem('basicsData');
                        sessionStorage.removeItem('workData');
                        sessionStorage.removeItem('educationData');
                        sessionStorage.removeItem('familyData');
                        window.location.href = 'index.html';
                    });
                }
            } catch (error) {
                vant.closeToast();
                vant.showFailToast('网络请求失败，请稍后重试');
            }
        };

        // 测试填表：填充家庭信息数组
        const fillTestData = () => {
            formData.family = [
                {
                    name: '陈丽华',
                    relation: '配偶',
                    phone: '15988886666',
                    address: '上海市浦东新区世纪大道100号'
                },
            ];
            saveFamilyData();
            
            // 检查并补充工作经历测试数据
            if (!sessionStorage.getItem('workData')) {
                const defaultWork = [
                    {
                        company: '网林互联科技有限公司',
                        period: '2023.01 - 2026.02',
                        position: '高级开发经理',
                        content: '主导开发了企业级薪资绩效系统，调优前端渲染架构。'
                    }
                ];
                sessionStorage.setItem('workData', JSON.stringify(defaultWork));
            }
            // 检查并补充教育经历测试数据
            if (!sessionStorage.getItem('educationData')) {
                const defaultEducation = [
                    {
                        school: '复旦大学',
                        period: '2014.09 - 2018.06',
                        major: '信息管理与信息系统',
                        honors: '国家励志奖学金'
                    }
                ];
                sessionStorage.setItem('educationData', JSON.stringify(defaultEducation));
            }
            vant.showToast({ message: '家庭信息测试数据已填充', position: 'top' });
        };

        const handleConfirmEdit = () => {
            saveFamilyData();
            vant.showToast({ type: 'success', message: '家庭信息修改成功' });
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
            loadFamilyData();
        });

        return {
            formData,
            addFam,
            removeFam,
            relationOptions,
            showRelationPicker,
            pickerRelationValue,
            scene,
            openRelationPicker,
            onRelationConfirm,
            goPrev,
            onFormSubmit,
            handleConfirmEdit,
            fillTestData
        };
    }
});

app.use(vant);
app.mount('#app');
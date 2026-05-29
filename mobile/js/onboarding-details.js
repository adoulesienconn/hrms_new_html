const { createApp, ref, reactive, watch, onMounted } = Vue;

const app = createApp({
    setup() {
        const currentStep = ref(1);
        
        const formData = reactive({
            work: [
                { company: '', period: '', position: '', content: '' }
            ],
            education: {
                school: '',
                period: '',
                major: '',
                honors: ''
            },
            family: {
                name: '',
                relationship: '',
                phone: '',
                address: ''
            }
        });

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
        const fieldRelationValue = ref('');
        const pickerRelationValue = ref([]);
        const onRelationConfirm = ({ selectedValues, selectedOptions }) => {
            showRelationPicker.value = false;
            pickerRelationValue.value = selectedValues;
            fieldRelationValue.value = selectedOptions[0].text;
            formData.family.relationship = selectedOptions[0].text; 
        };

        // --- 工作经历管理 ---
        const addWork = () => {
            formData.work.push({ company: '', period: '', position: '', content: '' });
        };

        const removeWork = (index) => {
            if (formData.work.length > 1) {
                formData.work.splice(index, 1);
            } else {
                vant.showToast({ message: '至少需要保留一条工作经历', position: 'top' });
            }
        };

        // --- 自动保存详细信息到 sessionStorage ---
        watch(
            () => formData,
            (newVal) => {
                const dataToSave = {
                    work: JSON.parse(JSON.stringify(newVal.work)),
                    education: { ...newVal.education },
                    family: { ...newVal.family }
                };
                sessionStorage.setItem('detailsData', JSON.stringify(dataToSave));
            },
            { deep: true }
        );

        // --- 屏幕切换 ---
        const switchScreen = (screenNum) => {
            document.querySelectorAll('.form-screen').forEach(screen => {
                screen.classList.remove('active');
            });
            const targetScreen = document.getElementById('screen' + (screenNum + 1));
            if (targetScreen) {
                targetScreen.classList.add('active');
            }
            currentStep.value = screenNum;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };

        const nextScreen = (screenNum) => {
            switchScreen(screenNum + 1);
        };

        const prevScreen = (screenNum) => {
            switchScreen(screenNum - 1);
        };

        // --- Mock API ---
        const mockSubmitAllDataAPI = (data) => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve({ code: 200, msg: 'success' });
                }, 1500);
            });
        };

        // --- 最终表单提交 ---
        const onFormSubmit = async () => {
            try {
                vant.showLoadingToast({
                    message: '正在提交入职申请...',
                    forbidClick: true,
                    duration: 0
                });
                const basicsData = JSON.parse(sessionStorage.getItem('basicsData') || '{}');
                const completeData = {
                    ...basicsData,
                    ...formData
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
                        sessionStorage.removeItem('detailsData');
                        window.location.href = '#';
                    });
                }
            } catch (error) {
                vant.closeToast();
                vant.showFailToast('网络请求失败，请稍后重试');
            }
        };

        // 测试填表工具
        const fillTestData = () => {
            formData.work = [
                {
                    company: '网林互联科技有限公司',
                    period: '2023.01 - 2026.02',
                    position: '高级开发经理',
                    content: '主导研发了企业级薪资绩效系统，调优前端渲染架构。'
                }
            ];

            Object.assign(formData.education, {
                school: '浙江大学',
                period: '2016.09 - 2020.06',
                major: '计算机科学与技术',
                honors: '国家一等奖学金、校优秀毕业生称号'
            });

            Object.assign(formData.family, {
                name: '王天',
                relationship: '父子',
                phone: '13566667777',
                address: '浙江省杭州市西湖区文三路科技大厦'
            });

            fieldRelationValue.value = '父子';
            pickerRelationValue.value = ['父子'];

            vant.showToast({ message: '测试数据填充完毕', position: 'top' });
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

            const savedDetails = sessionStorage.getItem('detailsData');
            if (savedDetails) {
                try {
                    const details = JSON.parse(savedDetails);
                    formData.work = details.work || [{ company: '', period: '', position: '', content: '' }];
                    Object.assign(formData.education, details.education);
                    Object.assign(formData.family, details.family);
                    if (details.family && details.family.relationship) {
                        fieldRelationValue.value = details.family.relationship;
                        const relOption = relationOptions.find(opt => opt.text === details.family.relationship);
                        pickerRelationValue.value = relOption ? [relOption.value] : [];
                    }
                } catch (e) {
                }
            }
            switchScreen(1);
        });

        return {
            currentStep,
            formData,
            relationOptions,
            showRelationPicker,
            fieldRelationValue,
            pickerRelationValue,
            onRelationConfirm,
            addWork,
            removeWork,
            nextScreen,
            prevScreen,
            onFormSubmit,
            fillTestData
        };
    }
});

app.use(vant);
app.mount('#app');
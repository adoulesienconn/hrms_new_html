/**
 * onboarding-fam.js — 入职登记第三步：家庭信息
 *
 * 职责：
 *   1. 维护本页面的家庭成员表单（增删改）
 *   2. 每次变更自动同步到 sessionStorage['familyData']，供前后页跳转时恢复
 *   3. 最终提交时汇总全部入职数据，持久化写入 localStorage，
 *      供"我的"各子页面（onboarding-my.html / onboarding-edu-my.html /
 *      onboarding-work-my.html / onboarding-fam-my.html）在任意时刻读取
 *
 * localStorage key 对照表（与"我的"子页面严格一一对应）：
 *   hrms_my_basics    ← basicsData   → onboarding-my.html      (STORAGE_KEY = 'hrms_my_basics')
 *   hrms_my_work      ← workData     → onboarding-work-my.html  (STORAGE_KEY = 'hrms_my_work')
 *   hrms_my_education ← educationData→ onboarding-edu-my.html   (STORAGE_KEY = 'hrms_my_education')
 *   hrms_my_family    ← familyData   → onboarding-fam-my.html   (STORAGE_KEY = 'hrms_my_family')
 */

const { createApp, ref, reactive, watch, onMounted } = Vue;

const app = createApp({
    setup() {

        // ─── 数据模型 ───────────────────────────────────────────────────────────
        // 默认包含一条空家庭成员，确保页面初始就有一张表单可填
        const formData = reactive({
            family: [
                { name: '', relation: '', phone: '', address: '' }
            ]
        });

        // ─── 家庭成员增删 ────────────────────────────────────────────────────────
        const addFam = () => {
            formData.family.push({ name: '', relation: '', phone: '', address: '' });
        };

        const removeFam = (index) => {
            if (formData.family.length > 1) {
                formData.family.splice(index, 1);
            } else {
                // 至少保留一条，防止提交时家庭信息为空
                vant.showToast('至少需要保留一位紧急联系人');
            }
        };

        // ─── 家庭关系选择器 ───────────────────────────────────────────────────────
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
        const currentEditIndex = ref(-1); // 记录当前正在为第几条成员选择关系

        // 打开选择器时，回显该成员已选的关系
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

        // 确认选择后写回对应成员的 relation 字段
        const onRelationConfirm = ({ selectedOptions }) => {
            if (currentEditIndex.value !== -1 && selectedOptions.length > 0) {
                formData.family[currentEditIndex.value].relation = selectedOptions[0].text;
            }
            showRelationPicker.value = false;
        };

        // ─── sessionStorage 读写（仅限入职流程内页面间传递） ─────────────────────
        // 保存当前家庭信息到 sessionStorage，供页面跳转后恢复
        const saveFamilyData = () => {
            sessionStorage.setItem('familyData', JSON.stringify(formData.family));
        };

        // 从 sessionStorage 恢复家庭信息（从教育经历页返回时使用）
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

        // 深度监听，任何字段变更都自动同步到 sessionStorage
        watch(
            () => formData.family,
            () => { saveFamilyData(); },
            { deep: true }
        );

        // ─── 导航 ─────────────────────────────────────────────────────────────────
        // 上一步：先保存当前填写内容，再跳回教育经历页
        const goPrev = () => {
            saveFamilyData();
            window.location.href = 'onboarding-edu.html';
        };

        // ─── Mock API（对接真实后端时替换此函数即可） ──────────────────────────────
        const mockSubmitAllDataAPI = (data) => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve({ code: 200, msg: 'success' });
                }, 1500);
            });
        };

        // ─── 最终提交 ─────────────────────────────────────────────────────────────
        /**
         * 提交顺序（重要，不可乱序）：
         *   1. 从 sessionStorage 汇总全部入职数据
         *   2. 调用 API 提交
         *   3. 成功后：清空"我的"子页面旧数据（removeItem）
         *   4. 写入本次入职登记数据到 localStorage（setItem）
         *   5. 弹出成功弹窗，用户确认后清空 sessionStorage 并跳转首页
         *
         * 步骤 3 必须先于步骤 4，否则新数据写入后又被 removeItem 清掉。
         * 步骤 4 必须先于步骤 5 的 sessionStorage 清空，否则数据已丢失无法写入。
         */
        const onFormSubmit = async () => {
            try {
                vant.showLoadingToast({
                    message: '正在提交入职申请...',
                    forbidClick: true,
                    duration: 0
                });

                // 步骤 1：从 sessionStorage 取出各阶段收集的数据
                const basicsData    = JSON.parse(sessionStorage.getItem('basicsData')    || '{}');
                const workData      = JSON.parse(sessionStorage.getItem('workData')      || '[]');
                const educationData = JSON.parse(sessionStorage.getItem('educationData') || '[]');
                const familyData    = JSON.parse(sessionStorage.getItem('familyData')    || '[]');

                // 合并成完整的入职档案对象
                const completeData = {
                    ...basicsData,
                    work:      workData,
                    education: educationData,
                    family:    familyData
                };

                // 步骤 2：调用后端 API 提交
                const submitRes = await mockSubmitAllDataAPI(completeData);

                if (submitRes.code === 200) {
                    vant.closeToast();

                    // 步骤 3：清空"我的"各子页面在 localStorage 中的旧数据
                    // 确保新数据不会与旧数据混合显示
                    localStorage.removeItem('hrms_my_basics');     // 对应 onboarding-my.html
                    localStorage.removeItem('hrms_my_work');       // 对应 onboarding-work-my.html
                    localStorage.removeItem('hrms_my_education');  // 对应 onboarding-edu-my.html
                    localStorage.removeItem('hrms_my_family');     // 对应 onboarding-fam-my.html

                    // 步骤 4：将本次入职数据写入 localStorage，供"我的"各子页面读取
                    // ⚠️ key 必须与各子页面的 STORAGE_KEY 常量完全一致，否则读不到数据

                    // 基本信息 → onboarding-my.html（STORAGE_KEY = 'hrms_my_basics'）
                    if (basicsData && basicsData.name) {
                        localStorage.setItem('hrms_my_basics', JSON.stringify({
                            name:           basicsData.name,
                            gender:         basicsData.gender,
                            education:      basicsData.education,
                            department:     basicsData.department,
                            departmentId:   basicsData.departmentId,
                            departmentValue: basicsData.departmentValue,
                            position:       basicsData.position,
                            phone:          basicsData.phone,
                            idCard:         basicsData.idCard,
                            password:       basicsData.password,
                        }));
                    }

                    // 工作经历 → onboarding-work-my.html（STORAGE_KEY = 'hrms_my_work'）
                    if (workData.length > 0) {
                        localStorage.setItem('hrms_my_work', JSON.stringify(workData));
                    }

                    // 教育经历 → onboarding-edu-my.html（STORAGE_KEY = 'hrms_my_education'）
                    if (educationData.length > 0) {
                        localStorage.setItem('hrms_my_education', JSON.stringify(educationData));
                    }

                    // 家庭信息 → onboarding-fam-my.html（STORAGE_KEY = 'hrms_my_family'）
                    if (familyData.length > 0) {
                        localStorage.setItem('hrms_my_family', JSON.stringify(familyData));
                    }

                    // 步骤 5：弹出完成提示，用户确认后清空临时数据并跳转
                    vant.showDialog({
                        title: '入职申请完成',
                        message: '您的所有档案信息已同步上报人事系统！',
                        confirmButtonText: '我知道了',
                        confirmButtonColor: '#1a8cff',
                    }).then(() => {
                        console.log('完整档案数据集：', JSON.stringify(completeData, null, 2));
                        // 清空入职流程所有临时 sessionStorage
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

        // ─── 测试填表（开发调试用，生产环境可移除） ───────────────────────────────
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

            // 若前面步骤的测试数据不存在，补充默认值，防止提交时数据缺失
            if (!sessionStorage.getItem('workData')) {
                sessionStorage.setItem('workData', JSON.stringify([
                    { company: '网林互联科技有限公司', period: '2023.01 - 2026.02', position: '高级开发经理', content: '主导开发了企业级薪资绩效系统，调优前端渲染架构。', salary: '20000', witness: '', witnessContact: '' }
                ]));
            }
            if (!sessionStorage.getItem('educationData')) {
                sessionStorage.setItem('educationData', JSON.stringify([
                    { school: '复旦大学', degree: '本科', period: '2014.09 - 2018.06', major: '信息管理与信息系统', honors: '国家励志奖学金' }
                ]));
            }

            vant.showToast({ message: '家庭信息测试数据已填充', position: 'top' });
        };

        // ─── 页面初始化 ────────────────────────────────────────────────────────────
        onMounted(() => {
            // 必须有基础信息才能进入此页，否则引导重新登记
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
            // 恢复之前已填写的家庭信息（从教育经历页返回时）
            loadFamilyData();
        });

        return {
            formData,
            addFam,
            removeFam,
            relationOptions,
            showRelationPicker,
            pickerRelationValue,
            openRelationPicker,
            onRelationConfirm,
            goPrev,
            onFormSubmit,
            fillTestData
        };
    }
});

app.use(vant);
app.mount('#app');
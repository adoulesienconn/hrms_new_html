import { httpResult } from '../js/myPub.js';

const { createApp, ref, reactive } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

// 接口路径与网页端保持一致：hire/hires、hire/addhire、hire/updatehire、hire/delhire、job/jobs
// 请求方式、鉴权 token、失败提示、登录态失效跳转均由 ../js/myPub.js 中的 httpResult 统一处理，
// 这里直接复用，无需再单独封装请求逻辑。
// httpResult 失败时会自动弹出错误提示并返回 false；成功时返回完整的响应对象（包含 data / pagination）。

const app = createApp({
    setup() {
        const PAGE_SIZE = 10;

        const loading = ref(false);
        const finished = ref(false);
        const refreshing = ref(false);
        const applicantList = ref([]);
        const page = ref(1);

        const xueliOptions = ref([
            { id: '高中', name: '高中' },
            { id: '本科', name: '本科' },
            { id: '大专', name: '大专' },
            { id: '硕士', name: '硕士' },
            { id: '博士', name: '博士' },
            { id: '其他', name: '其他' }
        ]);
        const jobOptions = ref([]);

        // ---------------- 搜索 / 筛选 ----------------
        const showFilterPopup = ref(false);
        const searchForm = reactive({
            name: '',
            sex: '',
            job: '',
            jobText: '',
            deptId: '',
            xueli: '',
            writedateStart: '',
            writedateEnd: ''
        });

        const buildSearchParams = () => {
            const params = { page: page.value, pageSize: PAGE_SIZE };
            if (searchForm.name) params.name = searchForm.name;
            if (searchForm.sex !== '') params.sex = searchForm.sex;
            if (searchForm.job !== '') params.job = searchForm.job;
            if (searchForm.deptId !== '') params.deptId = searchForm.deptId;
            if (searchForm.xueli) params.xueli = searchForm.xueli;
            if (searchForm.writedateStart) params.writedateStart = searchForm.writedateStart;
            if (searchForm.writedateEnd) params.writedateEnd = searchForm.writedateEnd;
            return params;
        };

        const resetFilter = () => {
            Object.assign(searchForm, {
                name: '', sex: '', job: '', jobText: '', deptId: '',
                xueli: '', writedateStart: '', writedateEnd: ''
            });
            showFilterPopup.value = false;
            refreshList();
        };

        const applyFilter = () => {
            showFilterPopup.value = false;
            refreshList();
        };

        // ---------------- 列表加载（滚动到底部触发分页） ----------------
        const fetchList = async (append) => {
            const params = buildSearchParams();
            const result = await httpResult('hire/hires', params);
            loading.value = false;
            refreshing.value = false;

            if (result && Array.isArray(result.data)) {
                applicantList.value = append ? applicantList.value.concat(result.data) : result.data;
                const total = (result.pagination && result.pagination.total) || applicantList.value.length;
                if (applicantList.value.length >= total || result.data.length < PAGE_SIZE) {
                    finished.value = true;
                } else {
                    finished.value = false;
                }
            } else {
                finished.value = true;
                if (!append) applicantList.value = [];
            }
        };

        const refreshList = () => {
            page.value = 1;
            finished.value = false;
            loading.value = true;
            fetchList(false);
        };

        const onLoad = () => {
            if (page.value === 1 && applicantList.value.length === 0) {
                fetchList(false);
                return;
            }
            page.value += 1;
            fetchList(true);
        };

        const fetchJobList = async () => {
            const result = await httpResult('job/jobs', {});
            if (result && result.data) jobOptions.value = result.data;
        };
        fetchJobList();

        // ---------------- 通用选择器（学历 / 应聘职位筛选） ----------------
        const showPicker = ref(false);
        const pickerColumns = ref([]);
        const pickerTarget = ref(''); // 'addXueli' | 'editXueli' | 'filterXueli' | 'filterJob'

        const openXueliPicker = (target) => {
            pickerTarget.value = target;
            pickerColumns.value = xueliOptions.value.map(o => ({ text: o.name, value: o.id }));
            showPicker.value = true;
        };
        const openJobPicker = (target) => {
            pickerTarget.value = target;
            pickerColumns.value = jobOptions.value.map(o => ({ text: o.name, value: o.id }));
            showPicker.value = true;
        };
        const onPickerConfirm = ({ selectedOptions }) => {
            const opt = selectedOptions && selectedOptions[0];
            if (opt) {
                switch (pickerTarget.value) {
                    case 'addXueli': addForm.xueli = opt.value; break;
                    case 'editXueli': editForm.xueli = opt.value; break;
                    case 'filterXueli': searchForm.xueli = opt.value; break;
                    case 'filterJob': searchForm.job = opt.value; searchForm.jobText = opt.text; break;
                }
            }
            showPicker.value = false;
        };

        // ---------------- 通用日期选择（填写日期 / 筛选起止日期） ----------------
        const showCalendar = ref(false);
        const calendarTarget = ref(''); // 'addWritedate' | 'editWritedate' | 'filterStart' | 'filterEnd'

        const openCalendar = (target) => {
            calendarTarget.value = target;
            showCalendar.value = true;
        };
        const formatDate = (date) => {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            return `${y}-${m}-${d}`;
        };
        const onCalendarConfirm = (date) => {
            const str = formatDate(date);
            switch (calendarTarget.value) {
                case 'addWritedate': addForm.writedate = str; break;
                case 'editWritedate': editForm.writedate = str; break;
                case 'filterStart': searchForm.writedateStart = str; break;
                case 'filterEnd': searchForm.writedateEnd = str; break;
            }
            showCalendar.value = false;
        };

        // ---------------- 新增 / 编辑表单 ----------------
        function emptyForm() {
            return {
                name: '', sex: 1, job: '', deptId: 1, phone: '', jjPhone: '',
                writedate: '', xueli: '', idnum: '', homeinfo: '',
                workJineng: '', education: '', workJingli: ''
            };
        }

        const validateForm = (form) => {
            if (!form.name || !form.name.trim()) { showFailToast('请输入应聘者姓名'); return false; }
            if (!form.phone || !/^1\d{10}$/.test(form.phone)) { showFailToast('请输入有效手机号'); return false; }
            if (!form.jjPhone || !/^1\d{10}$/.test(form.jjPhone)) { showFailToast('请输入有效紧急联系人手机号'); return false; }
            if (!form.job || !form.job.trim()) { showFailToast('请输入应聘职位'); return false; }
            if (!form.xueli) { showFailToast('请选择学历'); return false; }
            if (!form.writedate) { showFailToast('请选择填写日期'); return false; }
            if (!form.idnum || form.idnum.length !== 18) { showFailToast('请输入18位身份证号'); return false; }
            if (!form.homeinfo || !form.homeinfo.trim()) { showFailToast('请输入家庭信息'); return false; }
            if (!form.workJineng || !form.workJineng.trim()) { showFailToast('请输入工作技能'); return false; }
            if (!form.education || !form.education.trim()) { showFailToast('请输入教育经历'); return false; }
            if (!form.workJingli || !form.workJingli.trim()) { showFailToast('请输入工作经历'); return false; }
            return true;
        };

        // 新增
        const showAddPopup = ref(false);
        const addForm = reactive(emptyForm());

        const openAddPopup = () => {
            Object.assign(addForm, emptyForm());
            showAddPopup.value = true;
        };

        const submitAdd = async () => {
            if (!validateForm(addForm)) return;
            const payload = { ...addForm, dept_id: addForm.deptId };
            const result = await httpResult('hire/addhire', payload);
            // httpResult 失败时已经自动弹出错误提示（来自后端 message），这里只处理成功分支
            if (result) {
                showSuccessToast('添加成功');
                showAddPopup.value = false;
                refreshList();
            }
        };

        // 编辑 / 删除
        const showEditPopup = ref(false);
        const editForm = reactive(emptyForm());

        const openEditPopup = (item) => {
            Object.assign(editForm, {
                id: item.id,
                name: item.name,
                sex: Number(item.sex),
                job: item.job,
                deptId: Number(item.deptId),
                phone: item.phone,
                jjPhone: item.jjPhone,
                writedate: item.writedate,
                xueli: item.xueli,
                idnum: item.idnum,
                homeinfo: item.homeinfo,
                workJineng: item.workJineng,
                education: item.education,
                workJingli: item.workJingli
            });
            showEditPopup.value = true;
        };

        const submitEdit = async () => {
            if (!validateForm(editForm)) return;
            const payload = { ...editForm, dept_id: editForm.deptId };
            const result = await httpResult('hire/updatehire', payload);
            if (result) {
                showSuccessToast('修改成功');
                showEditPopup.value = false;
                refreshList();
            }
        };

        const deleteApplicant = () => {
            showConfirmDialog({
                title: '确认删除',
                message: '确定要删除该应聘者记录吗？',
                confirmButtonText: '删除',
                cancelButtonText: '取消'
            }).then(async () => {
                const result = await httpResult('hire/delhire', { id: editForm.id });
                if (result) {
                    showEditPopup.value = false;
                    showSuccessToast('删除成功');
                    refreshList();
                }
            }).catch(() => {});
        };

        const xueliText = (id) => {
            const found = xueliOptions.value.find(o => o.id === id);
            return found ? found.name : (id || '-');
        };

        const goBack = () => history.back();

        return {
            loading, 
            finished, 
            applicantList, 
            onLoad,
            showFilterPopup, 
            searchForm, 
            applyFilter, 
            resetFilter,
            showPicker, 
            pickerColumns, 
            onPickerConfirm, 
            openXueliPicker, 
            openJobPicker,
            showCalendar, 
            onCalendarConfirm, 
            openCalendar,
            showAddPopup, 
            addForm, 
            openAddPopup, 
            submitAdd,
            showEditPopup, 
            editForm, 
            openEditPopup, 
            submitEdit, 
            deleteApplicant,
            xueliOptions, 
            jobOptions, 
            xueliText,
            goBack
        };
    }
});

app.use(vant);
app.mount('#app');
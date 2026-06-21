// ✅ 改为 type="module"，以便 import httpResult（HTML 中已是 type="module"，无需改动）
import { httpResult } from '../js/myPub.js';

const { createApp, ref, reactive } = Vue;
const { showSuccessToast, showFailToast, showConfirmDialog } = vant;

const app = createApp({
    setup() {
        const loading = ref(false);
        const finished = ref(false);
        const positionList = ref([]);
        const showCancel = ref(true);
        const showAddDialog = ref(false);
        const showEditDialog = ref(false);
        const editIndex = ref(-1);

        // ✅ 分页参数：用 van-list 的 onLoad 触发滚动分页加载
        const currentPage = ref(1);
        const pageSize = ref(10);

        // ✅ 权限选项，与网页端 job.html 的 qxItems 保持一致
        const qxItems = ref([
            '用户列表','登录','个人资料修改','组织架构类型列表',
            '添加组织类型','修改组织类型','删除组织类型',
            '组织架构列表','组织架构树','添加组织架构节点',
            '修改组织架构节点','删除组织架构节点','职位列表',
            '添加职位','修改职位','删除职位','员工列表','添加员工',
            '修改员工','设为离职','删除员工','员工登录','审批列表',
            '添加审批','保存审批','修改审批','审批过程列表',
            '修改审批过程','工作经历列表','添加工作经历',
            '修改工作经历','删除工作经历','家庭成员列表',
            '添加家庭成员','修改家庭成员','删除家庭成员',
            '教育经历列表','添加教育经历','修改教育经历',
            '删除教育经历','考勤列表','添加考勤','修改考勤',
            '删除考勤','应聘数据列表','添加应聘数据',
            '修改应聘数据','删除应聘数据'
        ]);

        // ✅ 新增表单：以后端 job 表字段为准（name + quanxian 数组）
        const newPosition = reactive({
            name: '',
            quanxian: []
        });

        // ✅ 编辑表单：携带 id，便于调用 updatejob
        const editPositionData = reactive({
            id: null,
            name: '',
            quanxian: []
        });

        const goBack = () => history.back();

        // ✅ 将后端返回的 quanxian（逗号分隔字符串或数组）统一转为数组，便于列表渲染 tag
        const normalizeQuanxian = (quanxian) => {
            if (Array.isArray(quanxian)) return quanxian;
            if (typeof quanxian === 'string') return quanxian.split(',').filter(Boolean);
            return [];
        };

        // ✅ 核心改造：从后端拉取职位列表（分页加载）
        const fetchPositions = async () => {
            try {
                const res = await httpResult('job/jobs', {
                    page: currentPage.value,
                    pageSize: pageSize.value
                });
                if (res && res.code === 0 && Array.isArray(res.data)) {
                    const newItems = res.data.map(item => ({
                        id: item.id,
                        name: item.name,
                        quanxian: normalizeQuanxian(item.quanxian)
                    }));
                    positionList.value = positionList.value.concat(newItems);

                    const total = res.pagination?.total ?? positionList.value.length;
                    if (positionList.value.length >= total || newItems.length === 0) {
                        finished.value = true;
                    } else {
                        currentPage.value += 1;
                    }
                } else {
                    finished.value = true;
                    showFailToast((res && res.msg) || '获取职位数据失败');
                }
            } catch (error) {
                console.error('职位列表请求异常:', error);
                finished.value = true;
                showFailToast('网络异常，请稍后重试');
            } finally {
                loading.value = false;
            }
        };

        // van-list 触发的加载回调
        const onLoad = () => {
            fetchPositions();
        };

        // ✅ 新增职位：调用后端 job/addjob
        const addPosition = async () => {
            if (!newPosition.name.trim()) {
                showFailToast('请输入职位名称');
                return false;
            }
            try {
                const res = await httpResult('job/addjob', {
                    name: newPosition.name,
                    quanxian: newPosition.quanxian.join(',')
                });
                if (res && res.code === 0) {
                    showSuccessToast('职位添加成功');
                    newPosition.name = '';
                    newPosition.quanxian = [];
                    // 重新从第一页拉取，保证列表与后端一致
                    resetAndReload();
                    return true;
                } else {
                    showFailToast((res && res.msg) || '添加失败');
                    return false;
                }
            } catch (error) {
                console.error('添加职位请求异常:', error);
                showFailToast('网络异常，请稍后重试');
                return false;
            }
        };

        const editPosition = (item, index) => {
            editIndex.value = index;
            editPositionData.id = item.id;
            editPositionData.name = item.name;
            editPositionData.quanxian = [...item.quanxian];
            showEditDialog.value = true;
        };

        // ✅ 编辑职位：调用后端 job/updatejob
        const saveEdit = async () => {
            if (!editPositionData.name.trim()) {
                showFailToast('请输入职位名称');
                return false;
            }
            try {
                const res = await httpResult('job/updatejob', {
                    id: editPositionData.id,
                    name: editPositionData.name,
                    quanxian: editPositionData.quanxian.join(',')
                });
                if (res && res.code === 0) {
                    showSuccessToast('职位修改成功');
                    // 直接更新本地列表项，避免整页重拉造成的闪烁
                    positionList.value[editIndex.value] = {
                        id: editPositionData.id,
                        name: editPositionData.name,
                        quanxian: [...editPositionData.quanxian]
                    };
                    return true;
                } else {
                    showFailToast((res && res.msg) || '修改失败');
                    return false;
                }
            } catch (error) {
                console.error('修改职位请求异常:', error);
                showFailToast('网络异常，请稍后重试');
                return false;
            }
        };

        // ✅ 删除职位：调用后端 job/deljob
        const deletePosition = () => {
            showConfirmDialog({
                title: '确认删除',
                message: '确定要删除该职位吗？',
                confirmButtonText: '删除',
                cancelButtonText: '取消',
            }).then(async () => {
                try {
                    const res = await httpResult('job/deljob', { id: editPositionData.id });
                    if (res && res.code === 0) {
                        positionList.value.splice(editIndex.value, 1);
                        showEditDialog.value = false;
                        showSuccessToast('职位删除成功');
                    } else {
                        showFailToast((res && res.msg) || '删除失败');
                    }
                } catch (error) {
                    console.error('删除职位请求异常:', error);
                    showFailToast('网络异常，请稍后重试');
                }
            }).catch(() => {
                // 用户取消删除，无需处理
            });
        };

        // ✅ 重置分页状态并重新加载（用于新增后刷新列表）
        const resetAndReload = () => {
            positionList.value = [];
            currentPage.value = 1;
            finished.value = false;
            loading.value = true;
            fetchPositions();
        };

        return {
            loading,
            finished,
            positionList,
            showAddDialog,
            showEditDialog,
            showCancel,
            qxItems,
            newPosition,
            editPositionData,
            goBack,
            onLoad,
            addPosition,
            editPosition,
            saveEdit,
            deletePosition
        };
    }
});

app.use(vant);
app.mount('#app');
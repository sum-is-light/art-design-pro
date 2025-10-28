<template>
  <ElDialog v-model="dialogVisible" title="用户权限分配" width="30%" align-center>
    <ElForm ref="formRef" :model="formData" :rules="rules" label-width="80px">
      <ElFormItem label="用户名" prop="name">
        <ElInput v-model="formData.name" placeholder="请输入用户名" disabled />
      </ElFormItem>
      <ElFormItem label="手机号" prop="phone">
        <ElInput v-model="formData.phone" placeholder="请输入手机号" disabled />
      </ElFormItem>
      <ElFormItem label="性别" prop="gender">
        <ElSelect v-model="formData.gender" disabled>
          <ElOption v-for="item in GenderOptions" :label="item.label" :value="item.value" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="角色" prop="role">
        <ElSelect v-model="formData.rid">
          <ElOption
            v-for="role in roleList"
            :key="role.id"
            :value="role.id"
            :label="role.name + ':' + role.code"
          />
        </ElSelect>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton @click="dialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="handleSubmit">提交</ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { GenderOptions } from '@/enums/formEnum'
  import { fetchUserInfoByIdAPI, dispatchUserRoleAPI } from '@/api/users'
  import { fetchGetAllRoleList } from '@/api/roles'

  interface Props {
    visible: boolean
    userData?: Partial<Api.SystemManage.UserListItem>
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  // 角色列表数据
  const roleList = ref<Api.SystemManage.RoleListItem[]>([])

  // 对话框显示控制
  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  // 表单实例
  const formRef = ref<FormInstance>()

  // 表单数据
  const formData = reactive({
    id: null,
    name: '',
    phone: '',
    gender: 'unknow',
    password: '',
    rid: null
  })

  // 表单验证规则
  const rules: FormRules = {
    rid: [{ required: true, message: '请选择角色', trigger: 'blur' }]
  }

  /**
   * 初始化表单数据
   * 根据对话框类型（新增/编辑）填充表单
   */
  const initFormData = async () => {
    const row = props.userData
    fetchGetAllRoleList().then((data: any) => {
      roleList.value = data
    })
    let userId = row?.id as number | null
    // 获取用户角色信息
    const data: any = await fetchUserInfoByIdAPI(userId)
    Object.assign(formData, data)
    if(data && data.role && data.role.id) formData.rid = data.role.id
    else formData.rid = null
  }

  /**
   * 监听对话框状态变化
   * 当对话框打开时初始化表单数据并清除验证状态
   */
  watch(
    () => [props.visible, props.userData],
    ([visible]) => {
      if (visible) {
        initFormData()
        nextTick(() => {
          formRef.value?.clearValidate()
        })
      }
    },
    { immediate: true }
  )

  /**
   * 提交表单
   * 验证通过后触发提交事件
   */
  const handleSubmit = async () => {
    if (!formRef.value) return

    await formRef.value.validate(async (valid) => {
      if (valid) {
        if (formData.rid == null) {
          ElMessage.warning('请选择需要分配的角色')
          return
        }
        await dispatchUserRoleAPI(formData.id, formData.rid)
        ElMessage.success('角色分配成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>

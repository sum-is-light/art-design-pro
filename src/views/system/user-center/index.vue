<template>
  <div class="page-content user">
    <div class="content">
      <div class="left-wrap">
        <div class="user-wrap box-style">
          <img class="bg" src="@imgs/user/bg.webp" />
          <img class="avatar" :src="userInfo.avatar? userInfo.avatar: ''" />
          <h2 class="name">{{ userInfo.name }}</h2>
          <p class="des">{{ userInfo.introduce? userInfo.introduce: '暂无' }}</p>

          <div class="outer-info">
            <div>
              <i class="iconfont-sys">&#xe72e;</i>
              <span>{{ userInfo.email? userInfo.email: '暂无' }}</span>
            </div>
            <div>
              <i class="iconfont-sys">&#xe770;</i>
              <span>{{ userInfo.phone? userInfo.phone: '暂无' }}</span>
            </div>
            <div>
              <i class="iconfont-sys">&#xe736;</i>
              <span>{{ userInfo.address? userInfo.address: '暂无' }}</span>
            </div>
          </div>

        </div>
        <div class="upload info box-style">
          <h2 class="title ">头像编辑</h2>
          <ElRow :gutter="20" class="upload-wrap">
            <ElCol :span="12" class="upload-left-wrap">
              <ElUpload
                drag
                :before-upload="beforeAvatarUpload"
                :show-file-list="false"
              >
                <ElIcon class="el-icon--upload"><upload-filled /></ElIcon>
                <div class="el-upload__text">
                  拖拽或者 <em>点击上传头像</em>
                </div>
              </ElUpload>
            </ElCol>
            <ElCol :span="12" class="upload-right-wrap">
              <div class="title">头像预览</div>
              <ElAvatar shape="square" :size="100" fit="cover" :src="previewURL"></ElAvatar>
            </ElCol>
          </ElRow>
          <ElButton type="primary" style="width: 90px; margin-top: 10px;" v-ripple @click="editAvator">更换</ElButton>
        </div>
      </div>
      <div class="right-wrap">
        <div class="info box-style">
          <h1 class="title">基本设置</h1>

          <ElForm
            :model="form"
            class="form"
            ref="ruleFormRef"
            :rules="rules"
            label-width="86px"
            label-position="top"
          >
            <ElRow>
              <ElFormItem label="姓名" prop="name">
                <ElInput v-model="form.name" :disabled="!isEdit" />
              </ElFormItem>
              <ElFormItem label="性别" prop="gender" class="right-input">
                <ElSelect v-model="form.gender" :disabled="!isEdit">
                  <ElOption v-for="item in GenderOptions" :label="item.label" :value="item.value" />
                </ElSelect>
              </ElFormItem>
            </ElRow>

            <ElRow>
              <ElFormItem label="昵称" prop="nickname">
                <ElInput v-model="form.nickname" :disabled="!isEdit" />
              </ElFormItem>
              <ElFormItem label="邮箱" prop="email" class="right-input">
                <ElInput v-model="form.email" :disabled="!isEdit" />
              </ElFormItem>
            </ElRow>

            <ElRow>
              <ElFormItem label="手机" prop="phone">
                <ElInput v-model="form.phone" :disabled="!isEdit" />
              </ElFormItem>
              <ElFormItem label="地址" prop="address" class="right-input">
                <ElInput v-model="form.address" :disabled="!isEdit" />
              </ElFormItem>
            </ElRow>

            <ElFormItem label="个人介绍" prop="introduce" :style="{ height: '130px' }">
              <ElInput type="textarea" :rows="4" v-model="form.introduce" :disabled="!isEdit" />
            </ElFormItem>

            <div class="el-form-item-right">
              <ElButton type="primary" style="width: 90px" v-ripple @click="edit">
                {{ isEdit ? '保存' : '编辑' }}
              </ElButton>
            </div>
          </ElForm>
        </div>

        <div class="info box-style" style="margin-top: 20px">
          <h1 class="title">更改密码</h1>

          <ElForm :model="pwdForm" class="form" label-width="86px" label-position="top" :rules="pwdRules">
            <ElFormItem label="新密码" prop="newPassword">
              <ElInput
                v-model="pwdForm.newPassword"
                type="password"
                :disabled="!isEditPwd"
                show-password
              />
            </ElFormItem>

            <ElFormItem label="确认新密码" prop="confirmPassword">
              <ElInput
                v-model="pwdForm.confirmPassword"
                type="password"
                :disabled="!isEditPwd"
                show-password
              />
            </ElFormItem>

            <div class="el-form-item-right">
              <ElButton type="primary" style="width: 90px" v-ripple @click="editPwd">
                {{ isEditPwd ? '保存' : '编辑' }}
              </ElButton>
            </div>
          </ElForm>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useUserStore } from '@/store/modules/user'
  import { type FormInstance, type FormRules, type UploadRawFile } from 'element-plus'
  import { GenderOptions } from '@/enums/formEnum'
  import { updateSelfAPI, updateSelfPWDAPI, uploadAvatarFile } from '@/api/users'
  import { fetchGetUserInfo } from '@/api/auth'

  defineOptions({ name: 'UserCenter' })
  
  const { VITE_SOURCE_URL } = import.meta.env
  const userStore = useUserStore()
  const userInfo = computed(() => userStore.getUserInfo)

  const isEdit = ref(false)
  const isEditPwd = ref(false)
  const date = ref('')
  const ruleFormRef = ref<FormInstance>()
  const previewURL = ref('')
  const avatarFile = ref<UploadRawFile>()

  /**
   * 用户信息表单
   */
  const form = reactive({
    name: '',
    nickname: '',
    email: '',
    phone: '',
    address: '',
    gender: '',
    introduce: ''
  })

  /**
   * 密码修改表单
   */
  const pwdForm = reactive({
    newPassword: '',
    confirmPassword: ''
  })

  /**
   * 表单验证规则
   */
  const rules = reactive<FormRules>({
    name: [
      { required: true, message: '请输入姓名', trigger: 'blur' },
      { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
    ],
    nickname: [
      { required: true, message: '请输入昵称', trigger: 'blur' },
      { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
    ],
    email: [{ required: true, message: '请输入邮箱', trigger: 'blur' }],
    phone: [{ required: true, message: '请输入手机号码', trigger: 'blur' }],
    address: [{ required: true, message: '请输入地址', trigger: 'blur' }],
    gender: [{ required: true, message: '请选择性别', trigger: 'blur' }]
  })

  const pwdRules = reactive<FormRules>({
    newPassword: [
      { required: true, message: '请输入新密码', trigger: 'blur' },
      { min: 4, max: 25, message: '长度在 4 到 25 个字符', trigger: 'blur' }
    ],
    confirmPassword: [
      { required: true, message: '请输入确认新密码', trigger: 'blur' },
      { min: 4, max: 25, message: '长度在 4 到 25 个字符', trigger: 'blur' }
    ]
  })

  onMounted(() => {
    getDate()
    Object.assign(form, userInfo.value)
  })

  const beforeAvatarUpload = (rawFile: UploadRawFile) => {
    console.log(rawFile, '======')
    if (rawFile.size / 1024 / 1024 > 2) {
      ElMessage.error('头像大小必须小于2MB!')
      return false
    }
    avatarFile.value = rawFile
    // 本地预览图片
    const blobURL = URL.createObjectURL(rawFile)
    previewURL.value = blobURL
    return false
  }
  /**
   * 根据当前时间获取问候语
   */
  const getDate = () => {
    const h = new Date().getHours()

    if (h >= 6 && h < 9) date.value = '早上好'
    else if (h >= 9 && h < 11) date.value = '上午好'
    else if (h >= 11 && h < 13) date.value = '中午好'
    else if (h >= 13 && h < 18) date.value = '下午好'
    else if (h >= 18 && h < 24) date.value = '晚上好'
    else date.value = '很晚了，早点睡'
  }

  /**
   * 切换用户信息编辑状态
   */
  const edit = async () => {
    if (isEdit.value) {
      await updateSelfAPI(form)
      let userInfo = await fetchGetUserInfo()
      userStore.setUserInfo(userInfo)
      ElMessage.success('更新信息成功！')
    }
    isEdit.value = !isEdit.value
  }

  /**
   * 更换用户头像信息
   */
  const editAvator = async () => {
    if(avatarFile.value == null) {
      ElMessage.warning('请选择需要更换的新头像')
      return
    }
    // 手动上传头像并将地址更新
    const fileForm = new FormData()
    fileForm.append('avatar_file', avatarFile.value)
    const data : any = await uploadAvatarFile(fileForm)
    
    const url = VITE_SOURCE_URL + data?.url
    await updateSelfAPI({ avatar: url })

    let userInfo = await fetchGetUserInfo()
    userStore.setUserInfo(userInfo)

    ElMessage.success('更换头像成功！')
  }

  /**
   * 切换密码编辑状态
   */
  const editPwd = async () => {
    if (isEditPwd.value) {
      const { newPassword, confirmPassword } = pwdForm
      if (!newPassword || !confirmPassword) {
        ElMessage.warning('密码为空，请仔细检查')
        return 
      }
      
      if (newPassword != confirmPassword) {
        ElMessage.warning('密码不一致，请仔细检查')
        return 
      }

      await updateSelfPWDAPI({ password: newPassword })
      ElMessage.success('更新密码成功！')
    }
    isEditPwd.value = !isEditPwd.value
  }
</script>

<style lang="scss">
  .user {
    .icon {
      width: 1.4em;
      height: 1.4em;
      overflow: hidden;
      vertical-align: -0.15em;
      fill: currentcolor;
    }
  }
</style>

<style lang="scss" scoped>
  .page-content {
    width: 100%;
    height: 100%;
    padding: 0 !important;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;

    $box-radius: calc(var(--custom-radius) + 4px);

    .box-style {
      border: 1px solid var(--art-border-color);
    }

    .content {
      position: relative;
      display: flex;
      justify-content: space-between;
      margin-top: 10px;

      .left-wrap {
        width: 450px;
        margin-right: 25px;

        .user-wrap {
          position: relative;
          height: 440px;
          padding: 35px 40px;
          overflow: hidden;
          text-align: center;
          background: var(--art-main-bg-color);
          border-radius: $box-radius;

          .bg {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 200px;
            object-fit: cover;
          }

          .avatar {
            position: relative;
            z-index: 10;
            width: 80px;
            height: 80px;
            margin-top: 120px;
            object-fit: cover;
            border: 2px solid #fff;
            border-radius: 50%;
          }

          .name {
            margin-top: 20px;
            font-size: 22px;
            font-weight: 400;
          }

          .des {
            margin-top: 20px;
            font-size: 14px;
          }

          .outer-info {
            width: 300px;
            margin: auto;
            margin-top: 30px;
            text-align: left;

            > div {
              margin-top: 10px;

              span {
                margin-left: 8px;
                font-size: 14px;
              }
            }
          }

          .lables {
            margin-top: 40px;

            h3 {
              font-size: 15px;
              font-weight: 500;
            }

            > div {
              display: flex;
              flex-wrap: wrap;
              justify-content: center;
              margin-top: 15px;

              > div {
                padding: 3px 6px;
                margin: 0 10px 10px 0;
                font-size: 12px;
                background: var(--art-main-bg-color);
                border: 1px solid var(--art-border-color);
                border-radius: 2px;
              }
            }
          }
        }

        .gallery {
          margin-top: 25px;
          border-radius: 10px;

          .item {
            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }
          }
        }

        .upload {
          background: var(--art-main-bg-color);
          border-radius: $box-radius;
          margin-top: 25px;
          padding: 10px;
          text-align: center;
          
          .title {
            padding: 15px 25px;
            font-size: 20px;
            font-weight: 400;
            color: var(--art-text-gray-800);
            border-bottom: 1px solid var(--art-border-color);
          }

          .upload-wrap {
            display: flex;

            .upload-right-wrap {
              display: flex;
              align-items: center;
              justify-content: center;
              flex-direction: column;

              .title {
                margin-bottom: 20px;
                font-size: 18px;
              }
            }
          }
        }
      }

      .right-wrap {
        flex: 1;
        overflow: hidden;
        border-radius: $box-radius;

        .info {
          background: var(--art-main-bg-color);
          border-radius: $box-radius;

          .title {
            padding: 15px 25px;
            font-size: 20px;
            font-weight: 400;
            color: var(--art-text-gray-800);
            border-bottom: 1px solid var(--art-border-color);
          }

          .form {
            box-sizing: border-box;
            padding: 30px 25px;

            > .el-row {
              .el-form-item {
                width: calc(50% - 10px);
              }

              .el-input,
              .el-select {
                width: 100%;
              }
            }

            .right-input {
              margin-left: 20px;
            }

            .el-form-item-right {
              display: flex;
              align-items: center;
              justify-content: end;

              .el-button {
                width: 110px !important;
              }
            }
          }
        }
      }
    }
  }

  @media only screen and (max-width: $device-ipad-vertical) {
    .page-content {
      .content {
        display: block;
        margin-top: 5px;

        .left-wrap {
          width: 100%;
        }

        .right-wrap {
          width: 100%;
          margin-top: 15px;
        }
      }
    }
  }
</style>

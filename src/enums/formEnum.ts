// 表单枚举
export enum GenderEnum {
  Male = 'male',
  Female = 'female',
  Unknow = 'unknow'
}

export const GenderLabelMap: Record<GenderEnum, string> = {
  [GenderEnum.Male]: '男',
  [GenderEnum.Female]: '女',
  [GenderEnum.Unknow]: '未知'
}

export const GenderOptions = Object.entries(GenderLabelMap).map(([value, label]) => ({
  label, value: value as GenderEnum // 类型断言：确保 value 是 GenderEnum 类型​
}))

// 页面类型
export enum PageModeEnum {
  Add, // 新增
  Edit // 编辑
}

// 表格大小
export enum TableSizeEnum {
  DEFAULT = 'default',
  SMALL = 'small',
  LARGE = 'large'
}

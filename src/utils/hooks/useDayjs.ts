import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import relativeTime from 'dayjs/plugin/relativeTime';

// 全局注册一次插件（所有使用该 Hook 的组件都生效）
dayjs.extend(utc);
dayjs.extend(relativeTime);

export const useDayjs = () => {
  // 1. 基础格式转换
  const formatBaseTime = (isoTime: any, format = 'YYYY-MM-DD HH:mm:ss') => {
    if (!isoTime) return '暂无数据';
    return dayjs(isoTime).format(format);
  }

  // 2. UTC 转本地时区
  const formatUtcToLocal = (utcTime: any, format = 'YYYY-MM-DD HH:mm:ss') => {
    if (!utcTime) return '暂无数据';
    return dayjs(utcTime).utc().local().format(format);
  }

  // 3. 相对时间
  const formatRelativeTime = (isoTime: any) => {
    if (!isoTime) return '暂无数据';
    return dayjs(isoTime).fromNow();
  }

  // 4. 扩展：时间加减（如“3天后”）
  const addTime = (isoTime: any, amount: any, unit: any = 'day') => {
    if (!isoTime) return '暂无数据';
    // unit 可选：day（天）、hour（小时）、minute（分钟）
    return dayjs(isoTime).add(amount, unit).format('YYYY-MM-DD HH:mm:ss');
  }

  // 返回所有方法
  return {
    formatBaseTime,
    formatUtcToLocal,
    formatRelativeTime,
    addTime,
    dayjs // 暴露原始 dayjs 实例，方便自定义扩展
  }
}

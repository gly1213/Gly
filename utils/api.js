// utils/api.js
// 心电图识别接口封装
// ------------------------------------------------------------------
// 当前为「先做 UI + 预留接口」阶段：默认走 mock 模拟识别。
// 待你的真实识别服务就绪后，把 USE_MOCK 设为 false，并填写 API_BASE_URL，
// recognizeECG() 会自动改为通过 wx.uploadFile 上传图片到你的后端。
// ------------------------------------------------------------------

// ====== 接入真实接口时需要修改的配置 ======
const USE_MOCK = true;                       // true=模拟识别；false=调用真实接口
const API_BASE_URL = '';                     // 例如：'https://your-domain.com'
const RECOGNIZE_PATH = '/api/ecg/recognize'; // 识别接口路径
const UPLOAD_FIELD = 'file';                 // 上传图片时的表单字段名
// ==========================================

/**
 * 识别心电图图片
 * @param {string} filePath 本地临时文件路径（wx.chooseMedia 返回）
 * @returns {Promise<Object>} 标准化后的识别结果
 */
function recognizeECG(filePath) {
  if (USE_MOCK) {
    return mockRecognize(filePath);
  }
  return uploadRecognize(filePath);
}

/**
 * 真实接口：把图片上传给后端做识别
 */
function uploadRecognize(filePath) {
  return new Promise((resolve, reject) => {
    if (!API_BASE_URL) {
      reject(new Error('未配置 API_BASE_URL，请在 utils/api.js 中填写后端地址'));
      return;
    }
    wx.uploadFile({
      url: API_BASE_URL + RECOGNIZE_PATH,
      filePath,
      name: UPLOAD_FIELD,
      // header: { Authorization: 'Bearer xxx' }, // 如需鉴权在此添加
      success(res) {
        try {
          const data = JSON.parse(res.data);
          // 期望后端返回与 normalizeResult 输入一致的结构，
          // 若结构不同，请在此处做字段映射后再 resolve。
          resolve(normalizeResult(data));
        } catch (e) {
          reject(new Error('识别结果解析失败：' + res.data));
        }
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

/**
 * 模拟识别：本地随机生成一份合理的心电图分析结果，方便联调 UI。
 */
function mockRecognize(filePath) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const samples = [
        {
          heartRate: 72,
          rhythm: '窦性心律',
          classification: '正常心电图',
          level: 'normal',
          confidence: 0.96,
          findings: [
            { label: '心率', value: '72 次/分', normal: true },
            { label: '节律', value: '窦性、规整', normal: true },
            { label: 'PR 间期', value: '0.16 s', normal: true },
            { label: 'QRS 时限', value: '0.09 s', normal: true },
            { label: 'QT/QTc', value: '0.38 / 0.41 s', normal: true },
            { label: 'ST 段', value: '无明显偏移', normal: true }
          ],
          summary: '窦性心律，各波段在正常范围内，未见明显异常。'
        },
        {
          heartRate: 126,
          rhythm: '心房颤动',
          classification: '快速性心律失常',
          level: 'danger',
          confidence: 0.88,
          findings: [
            { label: '心率', value: '126 次/分（不齐）', normal: false },
            { label: '节律', value: 'P 波消失，RR 绝对不齐', normal: false },
            { label: '类型', value: '考虑心房颤动伴快速心室率', normal: false },
            { label: 'QRS 时限', value: '0.08 s', normal: true },
            { label: 'ST 段', value: '部分导联轻度压低', normal: false }
          ],
          summary: '提示心房颤动伴快速心室率，建议结合临床尽快就医。'
        },
        {
          heartRate: 54,
          rhythm: '窦性心动过缓',
          classification: '缓慢性心律',
          level: 'warning',
          confidence: 0.91,
          findings: [
            { label: '心率', value: '54 次/分', normal: false },
            { label: '节律', value: '窦性、规整', normal: true },
            { label: 'PR 间期', value: '0.18 s', normal: true },
            { label: 'QRS 时限', value: '0.09 s', normal: true },
            { label: 'ST 段', value: '无明显偏移', normal: true }
          ],
          summary: '窦性心动过缓，若无不适多为生理性，必要时随访。'
        }
      ];
      const picked = samples[Math.floor(Math.random() * samples.length)];
      resolve(normalizeResult(Object.assign({ image: filePath }, picked)));
    }, 1500); // 模拟网络/推理耗时
  });
}

/**
 * 统一识别结果结构，补齐缺省字段。
 */
function normalizeResult(raw) {
  return {
    image: raw.image || '',
    heartRate: raw.heartRate ?? null,
    rhythm: raw.rhythm || '未知',
    classification: raw.classification || '未分类',
    level: raw.level || 'normal', // normal | warning | danger
    confidence: typeof raw.confidence === 'number' ? raw.confidence : 0,
    findings: Array.isArray(raw.findings) ? raw.findings : [],
    summary: raw.summary || '',
    time: Date.now()
  };
}

module.exports = {
  recognizeECG,
  USE_MOCK
};

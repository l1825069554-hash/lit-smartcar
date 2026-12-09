/* ==========================================================================
   Global Site Identity & Configuration — 洛阳理工学院 · 电子信息学院
   ========================================================================== */

window.SITE_CONFIG = {
  // 暂用全称（随时可在此处一行替换为正式队名）
  siteName: "超级无敌暴龙战士联合假面骑士暴打奥特曼科技协会",

  // 顶栏紧凑呼号（结合洛理电信科协真实身份，单行永不溢出）
  shortName: "洛理电信科协",
  callsign: "LIT · SMART MOBILITY // EST.2026",

  // 所属院校与学院
  school: "洛阳理工学院 · 电子信息学院",
  motto: "BUILD YOUR OWN SMART CAR · HERE & NOW",
  mottoZh: "在这里，亲手造一辆自己的智能车",

  heroIntro:
    "洛阳理工学院电子信息学院智能汽车战队。和队友一起画板、写程序、调车，从零开始做出能跑的智能车。",

  logoSrc: "assets/img/kexie-logo.jpg",
  foundedYear: 2026,
  revision: "SEASON 22 // 2026.12",
  lastUpdated: "2026-12-09",
  statusText: "SYS.ONLINE // S22 备赛启动",

  // GitHub 开源仓库地址
  githubRepo: "https://github.com/l1825069554-hash/lit-smartcar",

  nav: [
    { code: "01", label: "遥测总台", href: "index.html", key: "home" },
    { code: "02", label: "关于战队", href: "about.html", key: "about" },
    { code: "03", label: "动态与战绩", href: "news.html", key: "news" },
    { code: "04", label: "实训闯关", href: "training.html", key: "training" },
    { code: "05", label: "新赛题与开源追踪", href: "contest-watch.html", key: "watch" },
    { code: "06", label: "工程手册 Wiki", href: "wiki/index.html", key: "wiki" }
  ],

  // Hero 4-Channel Telemetry Readout Bar (真实对齐：2026新建队 + 21届海报战绩 1+5+15=21项 + 22届新组别)
  stats: [
    { code: "CH-01 // FOUNDED", value: 2026, suffix: " 年", label: "新锐战队正式组建" },
    { code: "CH-02 // S21 HONORS", value: 21, suffix: " 项", label: "第21届国省奖总数" },
    { code: "CH-03 // NATIONAL", value: 6, suffix: " 项", label: "第21届国家级大奖(1国一5国二)" },
    { code: "CH-04 // S22 ARENAS", value: 5, suffix: " 大赛场", label: "第22届新赛题全面布局" }
  ],

  // 第 21 届真实战绩（提取自电信科协招新海报，不含旧车模与旧群码）
  seasonBanner: {
    seasonTitle: "洛理电信科协 · 第 21 届全国大学生智能汽车竞赛硬核战绩",
    seasonNote: "传承洛阳理工学院电子信息学院科协往届荣耀底蕴，2026 新建战队现已全面转向第 22 届最新赛题规则研发。",
    metrics: [
      { code: "NATIONAL // 1ST", value: "× 1", unit: "项", title: "全国总决赛一等奖", desc: "国家级最高梯队突破 · 硬核实车完赛验证" },
      { code: "NATIONAL // 2ND", value: "× 5", unit: "项", title: "全国总决赛二等奖", desc: "多赛道组别全面开花 · 稳定挺进全国决赛圈" },
      { code: "PROVINCIAL // ALL", value: "× 15", unit: "项", title: "分赛区省级奖项", desc: "涵盖省一、省二、省三等奖 · 高密度梯队培养成果" },
      { code: "SEASON 22 // NEW", value: "2026", unit: "全新启航", title: "新战队迎战第 22 届新规", desc: "电磁门导航 / 不限压供电 / 涵道负压全面预研中" }
    ]
  },

  // 真实官方阵地（B站与抖音均为「洛理电子信息科协」，GitHub 标注筹备待接入）
  channels: [
    {
      code: "VIDEO // BILIBILI",
      name: "Bilibili · 洛理电子信息科协",
      handle: "B站搜索：洛理电子信息科协",
      desc: "发布智能车调车实录、招新宣讲演示、电子设计竞赛科普与软硬件入门公开课视频。",
      url: "https://search.bilibili.com/all?keyword=%E6%B4%9B%E7%90%86%E7%94%B5%E5%AD%90%E4%BF%A1%E6%81%AF%E7%A7%91%E5%8D%8F",
      badge: "官方 B 站号"
    },
    {
      code: "SHORT // DOUYIN",
      name: "抖音 · 洛理电子信息科协",
      handle: "抖音搜索：洛理电子信息科协",
      desc: "记录实验室熬夜调车名场面、实车跑圈花絮、新赛题开箱测试与科协日常动态。",
      url: "https://www.douyin.com/search/%E6%B4%9B%E7%90%86%E7%94%B5%E5%AD%90%E4%BF%A1%E6%81%AF%E7%A7%91%E5%8D%8F",
      badge: "官方抖音号"
    },
    {
      code: "OSS // GITHUB",
      name: "GitHub · 战队官网与开源主仓",
      handle: "github.com/l1825069554-hash/lit-smartcar",
      desc: "托管本网站全部开源代码、工程手册、赛题/开源自动同步工作流，后续逐步归档第 22 届测试工程。",
      url: "https://github.com/l1825069554-hash/lit-smartcar",
      badge: "MIT 开源"
    }
  ],

  contestWatch: {
    mode: "static",
    apiBase: "/__view/api",
    pollIntervalMs: 60000
  }
};

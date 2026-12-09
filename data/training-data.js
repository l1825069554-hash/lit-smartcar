/* ==========================================================================
   Dual-Track Training Center Resource Library (Software CH-A & Hardware CH-B)
   ========================================================================== */

window.TRAINING_DATA = {
  banner: {
    code: "TRAINING // SEASON 2026",
    status: "ACTIVE · 双轨实训开放中",
    note: "点击每张卡片右上角「已学」即可点亮示波器绿灯并在当前浏览器本地（localStorage）持久保存个人进度；按键盘 / 键快速聚焦搜索。"
  },

  items: [
    // ==================== CH-A: SOFTWARE TRACK ====================
    {
      id: "sw-01",
      track: "software",
      trackLabel: "CH-A // 软件",
      category: "开发环境与工程",
      level: "入门",
      tag: "必学",
      title: "MounRiver Studio / ADS 编译工具链安装与开源库工程结构拆解",
      desc: "配置 RISC-V / TriCore 交叉编译环境、WCH-Link / DAP 调试器驱动，理解启动文件、时钟树与分层目录规范。",
      url: "wiki/page.html?doc=assessment-spec"
    },
    {
      id: "sw-02",
      track: "software",
      trackLabel: "CH-A // 软件",
      category: "开发环境与工程",
      level: "入门",
      tag: "必学",
      title: "Git 团队协作规范：分支管理、Commit 约定与防冲突合并指南",
      desc: "掌握赛前调车阶段参数快照管理、Tag 版本回滚以及向协会开源仓库提交 Pull Request 的标准流程。",
      url: "wiki/page.html?doc=hardware-notice"
    },
    {
      id: "sw-03",
      track: "software",
      trackLabel: "CH-A // 软件",
      category: "MCU 底层外设",
      level: "入门",
      tag: "基础",
      title: "GPIO、外部中断与按键状态机消抖（拒绝死等 Delay）",
      desc: "利用 1ms 滴答定时器中断构建非阻塞按键扫描状态机，实现短按、长按与多级调参菜单丝滑切换。",
      url: "wiki/page.html?doc=assessment-spec"
    },
    {
      id: "sw-04",
      track: "software",
      trackLabel: "CH-A // 软件",
      category: "MCU 底层外设",
      level: "入门",
      tag: "核心",
      title: "高级定时器 20kHz 互补 PWM 输出与正交编码器硬件测速",
      desc: "配置死区时间驱动全桥电路，结合正交解码模式与一阶低通滤波获取无毛刺的实时轮速反馈。",
      url: "wiki/page.html?doc=assessment-spec"
    },
    {
      id: "sw-05",
      track: "software",
      trackLabel: "CH-A // 软件",
      category: "传感器与通信",
      level: "进阶",
      tag: "核心",
      title: "UART + DMA 环形缓冲区与高速无线数传帧协议设计",
      desc: "零 CPU 阻塞收发高帧率浮点遥测包，编写帧头校验（CRC8）对接上位机实时绘制 8 通道波形。",
      url: "wiki/page.html?doc=hardware-notice"
    },
    {
      id: "sw-06",
      track: "software",
      trackLabel: "CH-A // 软件",
      category: "传感器与通信",
      level: "进阶",
      tag: "核心",
      title: "SPI 硬件高速读取六轴 IMU（ICM-42688 / BMI088）与零偏标定",
      desc: "实现 1kHz 陀螺仪采样、上电静止自动去零漂、四元数互补滤波姿态解算与俯仰坡道判别。",
      url: "wiki/page.html?doc=hardware-notice"
    },
    {
      id: "sw-07",
      track: "software",
      trackLabel: "CH-A // 软件",
      category: "控制算法",
      level: "进阶",
      tag: "核心",
      title: "电机速度环增量式 PID 与抗积分饱和（Anti-Windup）整定实战",
      desc: "通过阶跃响应曲线定量分析超调量与调节时间，处理打滑悬空时的积分疯长与加减速平滑斜坡。",
      url: "wiki/page.html?doc=assessment-spec"
    },
    {
      id: "sw-08",
      track: "software",
      trackLabel: "CH-A // 软件",
      category: "控制算法",
      level: "进阶",
      tag: "核心",
      title: "转向环位置式 PD + 陀螺仪角速度内环串级控制架构",
      desc: "引入远近双前瞻曲率前馈与角速度阻尼内环，彻底消除高速直道摆尾与入弯推头现象。",
      url: "wiki/page.html?doc=assessment-spec"
    },
    {
      id: "sw-09",
      track: "software",
      trackLabel: "CH-A // 软件",
      category: "控制算法",
      level: "高阶",
      tag: "进阶",
      title: "阿克曼电子差速模型与弯道速度规划（前瞻曲率自适应控速）",
      desc: "根据前方有效视野长度与中线曲率动态切换直道冲刺与入弯重刹档位，压榨轮胎摩擦圆极限。",
      url: "wiki/page.html?doc=hardware-notice"
    },
    {
      id: "sw-10",
      track: "software",
      trackLabel: "CH-A // 软件",
      category: "机器视觉与导航",
      level: "进阶",
      tag: "核心",
      title: "全局快门摄像头 DVP/DMA 采集、大津法动态阈值与迷宫巡线",
      desc: "应对赛场顶光不均与反光干扰，结合自适应局部二值化与八邻域爬线稳定提取左右赛道边线。",
      url: "wiki/page.html?doc=hardware-notice"
    },
    {
      id: "sw-11",
      track: "software",
      trackLabel: "CH-A // 软件",
      category: "机器视觉与导航",
      level: "高阶",
      tag: "核心",
      title: "张正友标定、逆透视变换（IPM）查表加速与十字/环岛状态机",
      desc: "将透视梯形图像还原为真实俯视物理坐标系，利用角点曲率特征构建零误判的环岛出入状态机。",
      url: "wiki/page.html?doc=hardware-notice"
    },
    {
      id: "sw-12",
      track: "software",
      trackLabel: "CH-A // 软件",
      category: "机器视觉与导航",
      level: "高阶",
      tag: "进阶",
      title: "室外越野组 RTK-GNSS 经纬度投影与 IMU 航位推算紧耦合",
      desc: "建立局部东北天（ENU）坐标系，结合 Pure Pursuit 纯跟踪算法与航点平滑插值实现高速越野巡航。",
      url: "wiki/page.html?doc=hardware-notice"
    },

    // ==================== CH-B: HARDWARE TRACK ====================
    {
      id: "hw-01",
      track: "hardware",
      trackLabel: "CH-B // 硬件",
      category: "EDA 工具入门",
      level: "入门",
      tag: "必学",
      title: "嘉立创 EDA 专业版 / KiCad 工程规范、封装库核对与 BOM 管理",
      desc: "掌握网络标签命名规范、立创商城元器件选型核对脚位尺寸，杜绝原理图画反与封装买错。",
      url: "wiki/page.html?doc=pcb-checklist"
    },
    {
      id: "hw-02",
      track: "hardware",
      trackLabel: "CH-B // 硬件",
      category: "电源拓扑设计",
      level: "入门",
      tag: "必学",
      title: "智能车多级供电树规划：锂电池防反接、Buck 降压与低压差 LDO",
      desc: "区分大动态舵机 6V/7.4V 供电、数字 3.3V 与摄像头/运放纯净模拟电源，计算电感饱和电流与纹波。",
      url: "wiki/page.html?doc=pcb-checklist"
    },
    {
      id: "hw-03",
      track: "hardware",
      trackLabel: "CH-B // 硬件",
      category: "电源拓扑设计",
      level: "进阶",
      tag: "进阶",
      title: "恒功率超级电容组充放电管理与欠压锁定（UVLO）保护电路",
      desc: "针对节能/无线充电赛题设计高效升降压（Buck-Boost）恒流充电环路与电压采样监控。",
      url: "wiki/page.html?doc=pcb-checklist"
    },
    {
      id: "hw-04",
      track: "hardware",
      trackLabel: "CH-B // 硬件",
      category: "电机驱动与功率",
      level: "进阶",
      tag: "核心",
      title: "全桥栅极驱动芯片（DRV8701 / EG2104）自举电容与死区防直通分析",
      desc: "详解高侧 NMOS 自举升压原理、栅极串阻选型与快慢续流二极管配置，从根源消灭上电炸管。",
      url: "wiki/page.html?doc=pcb-checklist"
    },
    {
      id: "hw-05",
      track: "hardware",
      trackLabel: "CH-B // 硬件",
      category: "电机驱动与功率",
      level: "高阶",
      tag: "进阶",
      title: "无刷电机三相逆变桥、低边/母线采样运放与硬件过流保护电路",
      desc: "设计开尔文四线毫欧采样电阻走线与高共模抑制比电流放大网络，支撑高带宽 FOC 力矩控制。",
      url: "wiki/page.html?doc=pcb-checklist"
    },
    {
      id: "hw-06",
      track: "hardware",
      trackLabel: "CH-B // 硬件",
      category: "信号调理与主控",
      level: "入门",
      tag: "核心",
      title: "20kHz 交变磁场工字电感 LC 谐振选频与双运放检波放大电路",
      desc: "掌握谐振电容配谐计算、轨到轨运放比例放大与肖特基倍压检波，输出高信噪比 ADC 模拟电压。",
      url: "wiki/page.html?doc=pcb-checklist"
    },
    {
      id: "hw-07",
      track: "hardware",
      trackLabel: "CH-B // 硬件",
      category: "信号调理与主控",
      level: "进阶",
      tag: "核心",
      title: "MCU 最小系统载板：晶振包地、去耦电容就近摆放与防倒灌隔离接口",
      desc: "设计可靠的复位电路、SWD/JTAG 防插反接口以及带 TVS 静电防护的陀螺仪/屏幕高速排座。",
      url: "wiki/page.html?doc=pcb-checklist"
    },
    {
      id: "hw-08",
      track: "hardware",
      trackLabel: "CH-B // 硬件",
      category: "四层板 Layout 规范",
      level: "进阶",
      tag: "必学",
      title: "四层沉金板层叠结构（SIG-GND-PWR-SIG）与大电流功率回路最小化",
      desc: "规划完整参考地平面、电机大电流开窗铺铜过孔阵列，防止电机换向噪声串扰 MCU 复位与图像信号。",
      url: "wiki/page.html?doc=pcb-checklist"
    },
    {
      id: "hw-09",
      track: "hardware",
      trackLabel: "CH-B // 硬件",
      category: "四层板 Layout 规范",
      level: "入门",
      tag: "必学",
      title: "投板前 DRC 终检 18 条军规与丝印测试点工程化标注规范",
      desc: "核查安装孔机械干涉、接插件拔插空间、正负极醒目丝印与关键电源轨探针测试环（Test Point）。",
      url: "wiki/page.html?doc=pcb-checklist"
    },
    {
      id: "hw-10",
      track: "hardware",
      trackLabel: "CH-B // 硬件",
      category: "焊接与仪器排障",
      level: "入门",
      tag: "必学",
      title: "QFN / LQFP 密脚芯片锡膏钢网风枪焊接与洗板水清洁实操",
      desc: "掌握恒温烙铁刀头拖焊、热风枪温度风速曲线控制以及显微镜下连锡/虚焊快速排查技巧。",
      url: "wiki/page.html?doc=equipment-sop"
    },
    {
      id: "hw-11",
      track: "hardware",
      trackLabel: "CH-B // 硬件",
      category: "焊接与仪器排障",
      level: "入门",
      tag: "必学",
      title: "新板首次上电 SOP：万用表阻抗摸底 + 可调电源限流分级上电",
      desc: "严禁新焊 PCB 直接插满电锂电池！按 3.3V/5V/VBAT 顺序阻抗测试并用 150mA 限流档安全首测。",
      url: "wiki/page.html?doc=lab-rules"
    },
    {
      id: "hw-12",
      track: "hardware",
      trackLabel: "CH-B // 硬件",
      category: "焊接与仪器排障",
      level: "进阶",
      tag: "核心",
      title: "数字示波器进阶：接地弹簧测电源纹波与单次触发抓 MOS 栅极振铃",
      desc: "告别长鳄鱼夹地线引入的假振铃，精准观测开关节点尖峰电压与死区时间真实裕量。",
      url: "wiki/page.html?doc=equipment-sop"
    }
  ]
};

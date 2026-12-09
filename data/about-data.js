/* ==========================================================================
   About & Interactive Subsystem X-Ray + 22nd Season Arena Matrix Data
   ========================================================================== */

window.ABOUT_DATA = {
  lead: "我们扎根于洛阳理工学院电子信息学院科技协会（电信科协 SMART MOBILITY）。在承接往届「国一×1、国二×5、省奖×15」深厚工程沉淀的基础上，于 2026 年全新成立专项智能车战队，全面聚焦第 22 届全国大学生智能汽车竞赛最新赛制与硬核造车实践。",

  // 第 22 届最新赛题 5 大场地沙盘（置于首页与关于页，彻底替代过时的 21 届旧车模展示）
  arenas22: [
    {
      id: "em-gate",
      arenaName: "电磁门场地（22届全新引入）",
      tag: "NEW TECH // 电磁门导航",
      groups: [
        {
          name: "穿针引线组",
          rankRule: "本/专科分别排名",
          tech: "电磁门空间磁场感知 + 涵道负压/高速转向控制",
          evolution: "第 22 届核心竞速新组，首次引入离散电磁门穿过式导航，支持 STC 或指定 MCU 构建电磁接收阵列。"
        },
        {
          name: "金鸡独立组",
          rankRule: "全国统一竞速",
          tech: "单轮/点接触动量轮非线性自平衡 + 电磁门导引",
          evolution: "承接往届单车定向/独轮平衡控制积淀，叠加第 22 届全新电磁门定位约束。"
        },
        {
          name: "鲤跃龙门组",
          rankRule: "本/专科分别排名",
          tech: "立体坡道/跨障姿态控制 + 高功率不限压驱动",
          evolution: "融合往届立体越障与轮腿/飞跃控制经验，考验腾空落地瞬态姿态收敛。"
        }
      ]
    },
    {
      id: "pvc-track",
      arenaName: "PVC 经典与协同赛道",
      tag: "HIGH SPEED // 极限竞速",
      groups: [
        {
          name: "曲径通幽组",
          rankRule: "本/专科分别排名",
          tech: "高速全局快门视觉 / 电磁门复合巡线 + 涵道负压吸附",
          evolution: "第 22 届放开涵道负压风扇与芯片限制，弯道极限向心力大幅跃升。"
        },
        {
          name: "双驰合璧组",
          rankRule: "双车协同竞速",
          tech: "双车超低延迟通信 + 动态超车/编队协同控制",
          evolution: "在复杂曲率 PVC 赛道实现双车默契配合与防碰撞高速巡航。"
        }
      ]
    },
    {
      id: "spray-maze",
      arenaName: "喷涂平面迷宫与视觉场",
      tag: "EDGE AI // 视觉与决策",
      groups: [
        {
          name: "楚河寻宝 / 黄金矿工组",
          rankRule: "视觉识别与路径规划",
          tech: "边缘 NPU 目标检测 + 迷宫全局路径搜索（A* / Dijkstra）",
          evolution: "由往届「走马观碑 / 人工智能视觉 / 蚂蚁搬家」全面升级，强调动态识图与高速博弈决策。"
        },
        {
          name: "协作方舟 / 智能模型组",
          rankRule: "多机协同 / 端到端模型",
          tech: "轻量化神经网络部署 + 机械执行机构精准交互",
          evolution: "面向智能感知、任务调度与复杂背景抗干扰推理。"
        }
      ]
    },
    {
      id: "beacon-air",
      arenaName: "光电信标与凌空飞渡场",
      tag: "3D & OMNI // 全向与空地",
      groups: [
        {
          name: "珠走玉盘 / 牵云逐光组",
          rankRule: "光电信标无轨竞速",
          tech: "远红外/可见光信标高速锁定 + 全向麦轮/阿克曼漂移规划",
          evolution: "无固定赛道边界，每次亮灯目标随机切换，考验瞬时加减速与轨迹重规划。"
        },
        {
          name: "凌空飞渡组",
          rankRule: "特种空地/立体机动",
          tech: "轻量化碳纤结构 + 高倍率不限压无刷动力系统",
          evolution: "延续往届「飞跃雷区 / 飞檐走壁」极限运动基因，探索三维空间机动边界。"
        }
      ]
    }
  ],

  // 交互式「智能车五维硬件解剖台」数据（点击节点实时切换原理、芯片与第22届新规要点）
  subsystems: [
    {
      id: "sub-sensor",
      code: "NODE 01 // SENSING",
      name: "多模态感知阵列（电磁门 / 全局快门 / IMU）",
      coords: { x: 145, y: 120 },
      chips: "总钻风全局快门相机 · 20kHz 电磁门谐振阵列 · ICM-42688 六轴 IMU",
      rule22: "第 22 届首次引入「电磁门导航技术」，允许使用 STC 单片机独立构建前端电磁信号解算模块（不直接参与运动控制）。",
      metrics: ["采样率: 180 FPS / 1 kHz", "信噪比: > 48 dB", "接口: DVP + 硬件 SPI"],
      courseTrack: "software"
    },
    {
      id: "sub-mcu",
      code: "NODE 02 // COMPUTE",
      name: "多核实时主控与边缘算力核心",
      coords: { x: 340, y: 175 },
      chips: "Infineon TC264 / TC377 · NXP RT1064 · 龙芯 / STC32G",
      rule22: "第 22 届重磅放宽：驱动负压风扇及无刷电机的控制芯片允许跨平台选用 Infineon、NXP、STC、龙芯等，不再受单一组别捆绑限制。",
      metrics: ["控制周期: 1 ms 硬实时", "架构: 多核异构并行", "调试: 高速无线串口遥测"],
      courseTrack: "software"
    },
    {
      id: "sub-power",
      code: "NODE 03 // POWER TREE",
      name: "不限压高倍率供电与充放电保护系统",
      coords: { x: 340, y: 310 },
      chips: "多串 LiPo 动力电池 · 同步整流 Buck · 硬件过流/欠压保护（UVLO/OCP）",
      rule22: "第 22 届取消电池节数、容量与输出电压等级限制！但强制要求参赛队自行设计可靠的充放电安全保护电路。",
      metrics: ["母线电压: 按需定制 3S–6S", "纹波控制: < 30 mVpp", "安全防护: 防反接 + 硬件熔断"],
      courseTrack: "hardware"
    },
    {
      id: "sub-drive",
      code: "NODE 04 // ACTUATION & EDF",
      name: "无刷 FOC 驱动与涵道负压气动吸附单元",
      coords: { x: 545, y: 215 },
      chips: "三相逆变 MOSFET 桥 · 低边采样运放 · 高转速涵道负压风扇（EDF）",
      rule22: "第 22 届明确竞速车模允许使用涵道式负压装置提供主动下压力，大幅突破轮胎摩擦极限，实现贴地飞行过弯。",
      metrics: ["PWM 载波: 20–40 kHz", "法向增重: +1.5G 等效下压力", "响应延迟: < 200 μs"],
      courseTrack: "hardware"
    },
    {
      id: "sub-pcb",
      code: "NODE 05 // JLC-PCB SPEC",
      name: "嘉立创四层沉金载板与赛事身份二维码丝印",
      coords: { x: 235, y: 265 },
      chips: "SIG-GND-PWR-SIG 四层阻抗控制板 · 镀金测试环 · 赛事合规丝印",
      rule22: "第 22 届硬性规定：比赛最终电路板须在嘉立创大赛专区免费下单，正面覆铜层标注「学校+队名+日期」，丝网层印制工程文件链接二维码。",
      metrics: ["层数工艺: 4 层沉金", "DRC 规范: 零报错强校验", "身份溯源: 覆铜铭牌 + 丝印二维码"],
      courseTrack: "hardware"
    }
  ],

  history: [
    {
      year: "往届积淀",
      code: "HERITAGE // LIT KEXIE",
      title: "洛阳理工学院电子信息学院科协多届技术传承",
      desc: "依托电信科协开放工坊，历届学长学姐在单车定向、飞檐走壁、疯狂电路、走马观碑、人工智能视觉、飞跃雷区、蚂蚁搬家、雁过留痕、轮腿穿越等 9 大方向积累了扎实工程底蕴。"
    },
    {
      year: "2026 盛夏",
      code: "PODIUM // SEASON 21",
      title: "第 21 届全国大学生智能汽车竞赛斩获 21 项国省大奖",
      desc: "单赛季一举夺得全国一等奖 × 1、全国二等奖 × 5、省级奖项 × 15（省一/二/三），验证了从零基础培养到国赛领奖台的完整体系。"
    },
    {
      year: "2026 金秋",
      code: "FOUNDED // NEW SQUAD",
      title: "2026 新锐战队正式建队（暂名：超级无敌暴龙战士联合假面骑士暴打奥特曼科技协会）",
      desc: "面向新一代队员重组软件、硬件与机械算法梯队，确立「在这里，亲手造一辆自己的智能车」实训理念。"
    },
    {
      year: "2026.12",
      code: "SEASON 22 // LAUNCH",
      title: "全面切入第 22 届新赛题预研，交互式遥测官网上线",
      desc: "针对第 22 届电磁门导航、电池电压解禁、涵道负压与五大场地新组别启动首轮测试板打样与算法仿真。"
    }
  ],

  gallery: [
    {
      code: "BLUEPRINT-01 // TRACK",
      title: "第 22 届电磁门与复合曲率赛道闭环运动学仿真视图（实拍图待替换）",
      src: "assets/img/snap-race.svg"
    },
    {
      code: "BLUEPRINT-02 // PCB",
      title: "符合第 22 届嘉立创专区规范的四层主控载板拓扑（正面覆铜铭牌+二维码区）",
      src: "assets/img/snap-pcb.svg"
    },
    {
      code: "BLUEPRINT-03 // EDF-CHASSIS",
      title: "涵道负压风扇（EDF）气动中心与碳纤底盘四轮载荷分布示意图",
      src: "assets/img/snap-chassis.svg"
    },
    {
      code: "BLUEPRINT-04 // BENCH",
      title: "电控联调标准台：20kHz 驱动波形与陀螺仪角速度闭环阶跃测试",
      src: "assets/img/snap-lab.svg"
    },
    {
      code: "BLUEPRINT-05 // VISION",
      title: "高速全局快门逆透视变换与喷涂平面目标动态检测框图",
      src: "assets/img/snap-vision.svg"
    },
    {
      code: "BLUEPRINT-06 // HONORS",
      title: "电信科协第 21 届「1 国一 · 5 国二 · 15 省奖」荣耀归档铭牌",
      src: "assets/img/snap-award.svg"
    }
  ],

  contact: {
    locationCode: "LOC // LIT · ELECTRONICS",
    address: "洛阳理工学院 · 电子信息学院创新实验室 / 电信科协智能车工坊（具体房间号可后续补充）",
    openHours: "日常晚自习与周末全天开放 · 寒暑期备赛集训全时段开放",
    visitGuide: "本年度招新与第 22 届新赛题分组正在推进中！欢迎直接前往 B 站或抖音搜索关注「洛理电子信息科协」获取最新招新群号与宣讲通知（旧海报 21 届群码已停用）。"
  }
};

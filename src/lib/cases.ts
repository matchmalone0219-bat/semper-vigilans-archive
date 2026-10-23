export type EvidenceItem = {
  id: string;
  name: string;
  nameEn: string;
  type: string;
  desc: string;
  image?: string;
  imageAlt?: string;
};

export type CaseFile = {
  id: string;
  caseNo: string;
  title: string;
  titleEn: string;
  victim: string;
  victimRole: string;
  date: string;
  location: string;
  status: "solved" | "closed" | "catastrophe";
  image: string;
  imageAlt: string;
  summary: string;
  method: string;
  evidences: EvidenceItem[];
  revelation: string;
};

export const CASE_FILES: CaseFile[] = [
  {
    id: "case-01-mitchell",
    caseNo: "GCPD-2022-1031-A",
    title: "市长唐·米切尔官邸遇害案",
    titleEn: "Homicide of Mayor Don Mitchell Jr.",
    victim: "唐·米切尔 (Don Mitchell Jr.)",
    victimRole: "哥谭市现任市长（三届连任）",
    date: "10 月 31 日 · 万圣节",
    location: "市长私人官邸二楼书房",
    status: "solved",
    image: "/media/case-mitchell-scene.jpg",
    imageAlt: "剧照：米切尔市长官邸遇害现场，死者面部缠裹「NO MORE LIES」封口胶带",
    summary: "万圣节当夜，哥谭市长唐·米切尔在私人官邸书房遭遇潜入室内的谜语人袭击。凶手以重型钝器多次击打其头部，并以工业管道胶带缠裹面部，写下「NO MORE LIES」（不要再说谎）。",
    method: "入室潜伏伏击 · 重型钝器击打头部 · 工业管道胶带缠面 · 标语留言",
    evidences: [
      {
        id: "ev-01-card",
        name: "首张致蝙蝠侠谜语贺卡",
        nameEn: "First Riddle Card for the Batman",
        type: "加密文书",
        desc: "现场勘验提取的深绿色信封，封面手写「To the Batman」。内附带有猫头鹰图案的折叠贺卡，书写「From your secret friend. Who? Haven't a clue? Let's play a game, just me and you.」及符号密文，经紫外荧光灯照射显影。",
        image: "/media/case-riddle-card.jpg",
        imageAlt: "戴手套的手翻开深绿色信封里的谜语贺卡：Haven't a Clue? Let's Play a Game",
      },
      {
        id: "ev-01-knife",
        name: "地毯压边器与封口胶带",
        nameEn: "Carpet Tucker & Duct Tape",
        type: "作案工具",
        desc: "死者面部缠绕多层银色管道胶带。袭击所用的镀铬地毯压边器后来在谜语人公寓起获；马丁内斯辨认出其铺装地毯的用途，帮助蝙蝠侠找到地毯下的计划。",
        image: "/media/people-dossier/riddler-knife.jpg",
        imageAlt: "地毯压边器工具特写与工业管道胶带",
      },
      {
        id: "ev-01-shears",
        name: "断指家禽剪钳（刺入车胎）",
        nameEn: "Blood-Stained Poultry Shears (Embedded in Tire)",
        type: "凶器工具",
        desc: "凶手用于切除市长右手拇指的不锈钢弹簧家禽剪钳（Poultry Shears）。刀刃残留大量干涸血迹，行凶后被故意刺入市长阿斯顿·马丁座驾车胎中，作为引导警方搜查车内闪存盘的物证标记。",
        image: "/media/case-01-poultry-shears.png",
        imageAlt: "刺入市长座驾车胎的血染断指剪钳特写",
      },
      {
        id: "ev-01-thumb",
        name: "离断右手拇指与挂载加密 U 盘",
        nameEn: "Severed Thumb & Encrypted USB Drive",
        type: "数字物证",
        desc: "在官邸车库市长座驾内查获。死者右手拇指被外力切断，断指末端用金属环串联一枚加密闪存盘（谐音“Thumb Drive”）。破译后读取到市长与安妮卡出入冰山俱乐部的偷拍照片。",
        image: "/media/case-01-thumb-drive.png",
        imageAlt: "法医物证袋中查获的断指与挂载闪存盘",
      },
    ],
    revelation: "直接查实哥谭最高行政长官与冰山俱乐部地下洗钱网络的交集，牵出卡尔迈恩·法尔科内掌控市政资金与选举献金的黑幕。",
  },
  {
    id: "case-02-savage",
    caseNo: "GCPD-2022-1101-B",
    title: "警察局长萨维奇陷阱处决案",
    titleEn: "Execution of Commissioner Pete Savage",
    victim: "彼得·萨维奇 (Pete Savage)",
    victimRole: "哥谭市警察局局长 (Police Commissioner)",
    date: "11 月 1 日 · 万圣节次日",
    location: "废弃水厂地下管网",
    status: "solved",
    image: "/media/case-02-scene-cage.jpg",
    imageAlt: "剧照：停尸房地下勘验现场，法医台上的受害者遗体与特制老鼠铁笼装置",
    summary: "警察局长萨维奇离开警局后遭电击伏击并绑架。凶手将其拘禁于废弃水厂地下管网，头部固定在手工焊接的铁丝迷宫头笼内，放入饥饿大鼠啃咬致死。尸体胸前悬挂指控标语，现场留有受贿音视频证据。",
    method: "电击绑架 · 机械老鼠刑具拘束 · 活体动物撕咬创伤 · 预谋录像取证",
    evidences: [
      {
        id: "ev-02-cage",
        name: "特制双通道老鼠迷宫头笼",
        nameEn: "Custom Rat Maze Headgear Mechanism",
        type: "致命刑具",
        desc: "由铁丝网、透明亚克力前窗与双侧进出导管焊接而成的定制拘束头笼。内部设有单向闸门与诱饵仓，受害人头部被完全锁闭其中承受啮齿动物撕咬。",
        image: "/media/case-rat-cage.jpg",
        imageAlt: "老鼠迷宫头套概念设计图：亚克力观察窗、金属丝网与导管通道",
      },
      {
        id: "ev-02-card",
        name: "第二封疯科学家贺卡",
        nameEn: "Second Riddle Card: Mad Scientist",
        type: "加密文书",
        desc: "现场勘验提取的带图贺卡，封面为卡通疯科学家形象并印有「I'm MAD about you!」，内文写道「What does a commissioner do when he is caught? He squeals.」，附带第二段符号密文。",
        image: "/media/case-02-mad-card.jpg",
        imageAlt: "现场提取的疯科学家图案谜语贺卡物证",
      },
      {
        id: "ev-02-rataalada",
        name: "西班牙语双关解密信函",
        nameEn: "Spanish Pun Cipher: You Are El Rata Alada",
        type: "密码分析",
        desc: "蝙蝠侠与戈登破译的信件文本，凶手利用西班牙语语法双关设计「You are el」（URL）与「Rata Alada」（有翼飞鼠），指向暗网域名 rataalada.com 及告密者真实身份。",
        image: "/media/case-02-rataalada-card.jpg",
        imageAlt: "西班牙语双关密码手稿与网址解析",
      },
      {
        id: "ev-02-envelope",
        name: "法医台现场提取紫色“致蝙蝠侠”信封",
        nameEn: "Morgue Forensic Evidence: Purple \"To the Batman\" Envelope",
        type: "物证包装",
        desc: "在法医勘验台老鼠迷宫装置旁提取的手工紫色信封。紫外荧光灯照射下，正面可见凶手以粗黑色马克笔手写的「To the Batman」字样，内装第二封疯科学家贺卡与符号密码。",
        image: "/media/case-02-purple-envelope.jpg",
        imageAlt: "剧照：法医勘验台紫光灯下照射的紫色“To the Batman”信封与老鼠迷宫锁扣",
      },
    ],
    revelation: "证实哥谭警局最高指挥层已被法尔科内黑金网完全蚕食，警局高层长期收受毒品销售分红并压制内部调查。",
  },
  {
    id: "case-03-colson",
    caseNo: "GCPD-2022-1102-C",
    title: "地方检察官科尔森项圈炸弹案",
    titleEn: "Bombing of District Attorney Gil Colson",
    victim: "吉尔·科尔森 (Gil Colson)",
    victimRole: "哥谭市地方检察官 (District Attorney)",
    date: "11 月 2 日 · 市长追悼会",
    location: "哥谭市政大教堂追悼大厅",
    status: "solved",
    image: "/media/still-colson.jpg",
    imageAlt: "剧照：地方检察官科尔森被胶带封口、颈戴定时炸药项圈闯入追悼大厅",
    summary: "地方检察官吉尔·科尔森在地下车库遭谜语人麻醉劫持。凶手为其佩戴带有倒计时与水银倾斜开关的 C4 塑胶炸药项圈，用胶带封口，强迫其驾驶 SUV 撞入市长唐·米切尔的市政追悼会。谜语人通过其胸前手机进行视频连线审讯，科尔森因恐惧法尔科内灭门报复拒绝回答第三问，项圈爆炸当场身亡。",
    method: "强力麻醉劫持 · 车辆冲击公共追悼集会 · C4 塑胶炸药项圈锁闭 · 实时音视频公审引爆",
    evidences: [
      {
        id: "ev-03-collar",
        name: "C4 塑胶炸药定时项圈锁",
        nameEn: "C4 Explosive Collar Mechanism",
        type: "爆炸装置",
        desc: "工业级重型钢制闭锁项圈，内嵌军用级 C4 塑胶炸药、三位数按键密码盘、LED 倒计时器以及防拆水银倾斜传感器。",
        image: "/media/case-colson-collar.jpg",
        imageAlt: "科尔森颈部的 C4 定时项圈特写，液晶屏显示倒计时 00:58",
      },
      {
        id: "ev-03-envelope",
        name: "胸前胶带封存致蝙蝠侠信封",
        nameEn: "Chest-Taped \"To the Batman\" Envelope",
        type: "物证包装",
        desc: "用工业胶带横向固定在受害人西装胸前的黄色信封，正面手写「TO THE BATMAN」，内置用于指示开启公审连线的加密折叠贺卡（即证物 D）。",
        image: "/media/case-03-chest-envelope.jpg",
        imageAlt: "工业胶带贴在科尔森胸前的致蝙蝠侠黄色信封",
      },
      {
        id: "ev-03-phone",
        name: "现场连线 iPhone 手机与语音通信",
        nameEn: "Crime Scene iPhone & Live Facetime Feed",
        type: "通信物证",
        desc: "粘贴在受害者胸前的智能手机，通过加密网络向现场大厅开启 FaceTime 视频通话，扬声器播放谜语人经过变声处理的实时审讯音频。",
        image: "/media/case-03-facetime-phone.jpg",
        imageAlt: "科尔森胸前胶带固定的 iPhone 手机与实时视频连线画面",
      },
      {
        id: "ev-03-matrix",
        name: "「我只需一通电话」致蝙蝠侠加密贺卡",
        nameEn: "\"Just a Phone Call Away\" Encrypted Greeting Card",
        type: "加密文书",
        desc: "自科尔森胸前黄色信封内起获的手写折叠贺卡。封面印有复古插画及『艰难时刻，切记……』，内页密布替换式符号密文，并以粗笔下划线手写『我只需一通电话，接听吧（ANSWER）』。凶手以此卡作为开启公审的行动指令，指示调查人员接通胸前绑缚的手机，随后在 FaceTime 实时通话中口头提出三道连环公审谜题。",
        image: "/media/case-03-riddle-matrix.jpg",
        imageAlt: "科尔森胸前信封起获的致蝙蝠侠折叠贺卡：封面复古插画与内页符号密文、ANSWER 答题指令拼接原件",
      },
    ],
    revelation: "科尔森临死前口供证实，地方检察官办公室系统性撤销了针对「哥谭新生基金（Renewal Fund）」的洗钱公诉，直接包庇法尔科内长达二十年。",
  },
  {
    id: "case-04-annika",
    caseNo: "GCPD-2022-1104-D",
    title: "安妮卡·科索洛夫绑架谋杀案",
    titleEn: "Abduction & Murder of Annika Kosolov",
    victim: "安妮卡·科索洛夫 (Annika Kosolov)",
    victimRole: "冰山俱乐部服务生 · 瑟琳娜室友",
    date: "11 月 4 日",
    location: "40 号街码头废弃汽车后备箱",
    status: "solved",
    image: "/media/case-04-trunk-scene.jpg",
    imageAlt: "剧照：40号街码头废弃车辆后备箱，安妮卡·科索洛夫遗体勘验现场",
    summary: "冰山俱乐部服务生安妮卡·科索洛夫在出租屋遭遇绑架。随后其遗体在 40 号街码头一辆废弃汽车后备箱中被发现。法医勘验证实死因为机械性窒息（徒手扼颈）。安妮卡在陪伴市长米切尔期间无意知悉卡尔迈恩·法尔科内为警方秘密线人的事实，遭法尔科内亲手灭口。",
    method: "住宅破门绑架 · 徒手扼颈窒息 · 车辆后备箱弃尸",
    evidences: [
      {
        id: "ev-04-portrait",
        name: "受害人安妮卡身份档案照",
        nameEn: "Victim Identification File: Annika Kosolov",
        type: "身份证明",
        desc: "俄籍移民安妮卡·科索洛夫的户籍与在职档案，生前受雇于冰山俱乐部 44 Below 贵宾室担任服务生，与瑟琳娜·凯尔同住。",
        image: "/media/portraits/annika.jpg",
        imageAlt: "受害人安妮卡·科索洛夫生前身份档案照片",
      },
      {
        id: "ev-04-lounge",
        name: "44 Below 贵宾室隐形眼镜偷录视听记录",
        nameEn: "44 Below VIP Lounge Covert Optical Footage",
        type: "视听证据",
        desc: "瑟琳娜佩戴特制隐形眼镜相机在俱乐部地下贵宾室秘密摄录的影像，记录下政商要员与安妮卡的密切接触以及涉毒交易场景。",
        image: "/media/lounge.jpg",
        imageAlt: "冰山俱乐部 44 Below 内部秘密视听记录截帧",
      },
      {
        id: "ev-04-safe",
        name: "市长私人保险柜破拆与扣押护照",
        nameEn: "Mayor's Drilled Safe & Seized Passport",
        type: "关键物证",
        desc: "瑟琳娜使用专业钻孔工具破拆米切尔市长私人保险柜取出的核心物证，内含安妮卡被非法扣押的护照与重要出逃凭证，确立其被灭口动机。",
        image: "/media/case-04-safe-heist.jpg",
        imageAlt: "破拆工具钻开市长私人保险柜提取安妮卡护照现场",
      },
      {
        id: "ev-04-trunk",
        name: "40 号街码头废弃车辆后备箱勘验",
        nameEn: "Pier 40 Abandoned Vehicle Trunk Forensic Exam",
        type: "抛尸现场",
        desc: "遗体藏匿于雨夜码头废弃车辆后备箱内，法医在死者颈部提取到深色皮下淤血与压迫痕迹，证实系徒手扼颈致机械性窒息死亡。",
        image: "/media/case-04-trunk-exam.jpg",
        imageAlt: "码头汽车后备箱现场遗体提取与痕迹勘验",
      },
    ],
    revelation: "彻底击碎卡尔迈恩·法尔科内的合法商人假象，坐实其就是马罗尼毒品案的警方线人（“带翼飞鼠”），直接引发瑟琳娜持枪复仇并将法尔科内逼出俱乐部。",
  },
  {
    id: "case-05-flood",
    caseNo: "GCPD-2022-1105-E",
    title: "防洪大堤决堤与哥谭体育馆袭击案",
    titleEn: "Gotham Seawall Bombing & Arena Siege",
    victim: "哥谭市全体市民 · 贝拉·蕾尔市长（受袭幸存）",
    victimRole: "公共安全与市政基础设施",
    date: "11 月 5 日 · 选举日决算之夜",
    location: "哥谭市外围防洪大堤 / 哥谭广场花园体育馆",
    status: "catastrophe",
    image: "/media/case-seawall.jpg",
    imageAlt: "剧照：从阿卡姆窗口远眺防洪大堤七处货车同步起爆，火光照亮海面",
    summary: "谜语人被收押于阿卡姆后，其暗网信徒按照预谋指令，在全城 7 处外围防洪大堤承重弱点同步引爆满载炸药的厢式货车，导致防洪大堤全面坍塌，海水灌入市区。武装信徒埋伏于哥谭广场花园体育馆钢架顶部，居高临下向避难市民与新当选市长贝拉·蕾尔射击。",
    method: "7 辆炸药货车同步定向起爆 · 水利基础设施结构性破坏 · 海水倒灌城市 · 体育馆穹顶高处狙击",
    evidences: [
      {
        id: "ev-05-hellcard",
        name: "邮包炸弹附卡「See you in hell」",
        nameEn: "Letter-Bomb Card: \"See you in hell\"",
        type: "加密文书",
        desc: "随寄给布鲁斯·韦恩的 C4 邮包炸弹一同找到的黑色贺卡，装在写着红字「For the Batman」的铝色防火布信封里。封面只有一对黄色圆眼，内页用刮擦般的白字写着「See you in hell」。阿尔弗雷德拆开邮包时被炸成重伤；医院里，警探把它交给布鲁斯：「我们还找到了这个。」谜语人被关进阿卡姆后，对蝙蝠侠说的第一句话就是「我说过会在地狱见你」。",
        image: "/media/people-dossier/riddler-card-hell.jpg",
        imageAlt: "设定集中的邮包炸弹附卡：铝色防火布信封「For the Batman」、黄眼睛黑色封面与内页「See you in hell」",
      },
      {
        id: "ev-05-blueprint",
        name: "防洪大堤定向爆破工程蓝图",
        nameEn: "Seawall Demolition Engineering Blueprint",
        type: "工程图纸",
        desc: "在谜语人公寓地板下起获的市政防洪大堤施工图纸，精确标明 7 处结构应力临界点与炸药货车停放坐标。",
        image: "/media/case-seawall-blueprint.jpg",
        imageAlt: "公寓地板下发现的防洪大堤结构定向爆破蓝图",
      },
      {
        id: "ev-05-journal",
        name: "谜语人手写日记 · 7 月 16 日",
        nameEn: "The Riddler's Handwritten Journal · July 16th",
        type: "手写日记",
        desc: "在谜语人公寓起获的手写日记，7 月 16 日这一页。中译：“7 月 16 日，星期五。我的人生一直是一个我解不开的残忍谜题，窒息着我的心智，无处可逃。但就在今天，我看到了它。放在我桌旁账本上的一个词：‘焕新’。那是他们在我还是孤儿院长大的孩子时卖给我的空洞诺言。只需往里看上一眼，我终于明白了。我的一生都在为这一刻做准备。为获知真相的时刻。为了我终于能够反击、揭穿他们谎言的时刻。……如果你想让人们明白，真正地明白，你不能直接给他们答案。你必须当面逼问他们，用那些可怕的问题折磨他们，就像他们曾经折磨我一样。现在我知道我必须成为什么了。” 原文：“Friday, July 16th -- My life has been a cruel riddle I could not solve, suffocating my mind, no escape. But then today, I saw it, a single word sitting on this ledger sitting on the desk beside me -- 'Renewal.' The empty promise they sold to me as a child in that orphanage. One look inside, and finally I understood. My whole life has been preparing me for this. The moment when I would learn the truth. When I could finally strike back and expose their lies... If you want people to understand, really understand, you can't just give them the answers. You have to confront them. Torture them with the horrifying questions, just like they tortured me. I know now what I must become.”",
        image: "/media/people-dossier/riddler-journal.jpg",
        imageAlt: "在谜语人公寓起获的手写犯罪日记原件",
      },
      {
        id: "ev-05-confession",
        name: "暗网终极告白折叠贺卡",
        nameEn: "Final Confession Folded Riddle Card",
        type: "加密文书",
        desc: "凶手藏匿于咖啡厅吧台糖罐旁的最后一份纸质物证，封面写有「My Confession.」，内页为向全网追随者发布最终决堤与清除计划的动员誓词。",
        image: "/media/case-05-confession-card.jpg",
        imageAlt: "凶手留下的终极告白折叠贺卡物理原件",
      },
      {
        id: "ev-05-mask",
        name: "信徒制式防毒面罩与狙击步枪",
        nameEn: "Cultist Combat Respirator & Sniper Rifle",
        type: "军火装备",
        desc: "体育馆穹顶缴获的信徒装备，包含防寒战术护目镜、美军制式防毒呼吸面罩以及带高倍光学瞄准镜的重型步枪。",
        image: "/media/case-riddler-mask.jpg",
        imageAlt: "信徒佩戴的冬季防毒面罩与瞄准风镜",
      },
      {
        id: "ev-05-flare",
        name: "高压主电缆切口与红色照明弹残骸",
        nameEn: "Severed Main Cable & Highway Flare Remnants",
        type: "救援物证",
        desc: "蝙蝠侠斩断坠落水中的高压供电线缆以阻止大范围漏电伤亡，并点燃红色应急照明弹带领被困群众涉水疏散的现场实物残骸。",
        image: "/media/case-flare.jpg",
        imageAlt: "洪水中用于疏散被困市民的红色军用照明弹",
      },
    ],
    revelation: "导致哥谭全城陷入百年一遇严重洪灾与瘫痪状态，彻底终结了旧市政权贵与黑帮长达数十年的暗中统治结构；促使义警力量从纯粹复仇转向拯救与庇护公共安全。",
  },
];

export type JournalEntry = {
  id: string;
  date: string;
  day: string;
  title: string;
  excerptZh: string;
  excerptEn: string;
  context: string;
};

export const BRUCE_JOURNALS: JournalEntry[] = [
  {
    id: "journal-oct-31",
    date: "10 月 31 日",
    day: "星期四 (Thursday, October 31st)",
    title: "万圣节夜巡 · 恐惧的阴影",
    excerptZh:
      "“10 月 31 日，星期四。节日期间，城市街道挤满了人，哪怕下着雨。混乱中藏着那些伺机而动的人，像蛇一样等待出手。而我也在那里，观察着。两年的夜晚让我变成了夜行动物。我必须谨慎选择目标。这座城市很大，我不可能无处不在。但他们不知道我在哪里。现在我们有了一个信号，在需要我的时候点亮。那束光照向天空时，不只是在召唤我——也是对他们的警告。恐惧是一种工具。他们以为我藏在阴影里，但我就是阴影。”",
    excerptEn:
      "“Thursday, October 31st. The city streets are crowded for the holiday. Even with the rain. Hidden in the chaos is the element, waiting to strike like snakes. And I'm there too. Watching. Two years of nights have turned me into a nocturnal animal. I must choose my targets carefully. It's a big city. I can't be everywhere. But they don't know where I am. We have a signal now, for when I'm needed. When that light hits the sky, it's not just a call-it's a warning. To them. Fear is a tool. They think I am hiding in the shadows. But I am the shadows.”",
    context: "电影开场旁白。布鲁斯在万圣节雨夜俯瞰哥谭街头罪恶，确立蝙蝠信号的威慑力，并将恐惧视为打击街头罪犯的工具。",
  },
  {
    id: "journal-nov-01",
    date: "11 月 1 日",
    day: "星期五 · 凌晨 (Friday, November 1st · Dawn)",
    title: "夜巡归途 · 徒劳与反思",
    excerptZh:
      "“我希望可以说我带来了改变，但我不知道。谋杀、抢劫、袭击——两年过去了，全都在上升。而现在又发生了这个。这座城市正在自食其肉。也许它已经无药可救。但我必须试一试。逼自己一把。戴上面具的这些夜晚全都仓促地混成了一团。有时候在早晨，我必须强迫自己回想发生过的一切。”",
    excerptEn:
      "“I wish I could say I'm making a difference, but I don't know. Murder, robberies, assault—two years later, they're all up. And now this. The city's eating itself. Maybe it's beyond saving. But I have to try. Push myself. These nights all roll together in a rush, behind the mask. Sometimes, in the morning, I have to force myself to remember everything that happened.”",
    context:
      "勘察完市长命案后，布鲁斯骑摩托返回韦恩塔，脱下战衣坐在书桌前翻开《哥谭项目》黑皮笔记本亲自落笔记录。他直面打击犯罪两年犯罪率反升的徒劳感，强迫自己在疲惫与迷失中继续前行。",
  },
  {
    id: "journal-nov-06",
    date: "11 月 6 日",
    day: "星期三 · 洪灾余波 (Post-Flood)",
    title: "希望的火种 · 告别复仇",
    excerptZh:
      "“11 月 6 日，星期三。城市被淹没在水下。国民警卫队正在开进，戒严令已经生效……但犯罪分子从不休眠。在无人能及的城区，抢劫与无法无天将肆意蔓延。我预见到情况在好转之前还会变得更糟，有些人会趁机掠夺他们能夺走的一切。我现在开始明白了。我确实对这里产生了影响……但绝非我原本的意图。复仇改变不了过去，无论是我的过去还是其他任何人的过去。我必须成为更多。人们需要希望，需要知道有人在为他们守望。这座城市满腔愤怒、伤痕累累，就像我一样。伤疤会摧毁我们，哪怕肉体的创口已经愈合；但如果我们能挺过来，伤痕就能改变我们，赋予我们忍耐的力量……以及战斗的勇气。”",
    excerptEn:
      "“Wednesday, November 6th. The city is underwater. The National Guard is coming. Martial law is in effect... but the criminal element never sleeps. Looting and lawlessness will be rampant in the parts of the city no one can get to. I can already see things will get worse before they get better. And some will seize the chance to grab everything they can. I'm starting to see now. I have had an effect here... but not the one I intended. Vengeance won't change the past, mine or anyone else's. I have to become more. People need hope. To know someone's out there for them. The city's angry, scarred, like me. Our scars can destroy us, even after the physical wounds have healed. But if we survive them, they can transform us. They can give us the power to endure... and the strength to fight.”",
    context:
      "电影终局旁白。洪灾救援之后，布鲁斯目睹市民在信号弹火光下握住他的手，深刻体悟到纯粹的复仇与恐惧只会招致毁灭，立誓超越复仇，成为带给哥谭坚韧与希望的象征。",
  },
]

export const ARKHAM_SCENE = {
  title: "阿卡姆疯人院 5 分钟删减审讯解析",
  titleEn: "The Deleted Arkham Interrogation Scene Breakdown",
  actors: "罗伯特·帕丁森 (蝙蝠侠) × 巴里·基奥甘 (神秘重犯 / 小丑)",
  setting: "阿卡姆疯人院重症监护病房 (Arkham State Hospital High-Security Cell)",
  overview:
    "在《新蝙蝠侠》院线公映数周后，华纳官方在互动网站 rataalada.com 释出了一支长达 5 分钟的未公映删减片段。场景发生在第二幕中期，布鲁斯在面对谜语人的连环暗杀陷入僵局时，带着谜语人现场留下的物证档案来到阿卡姆疯人院，向已被关押的神秘重犯（巴里·基奥甘饰）寻求心理侧写。",
  points: [
    {
      heading: "一、 心理攻防与人物镜像",
      body: "重犯并未直接提供线索，而是剖析蝙蝠侠的潜意识：他指出蝙蝠侠之所以对谜语人感到焦虑，是因为在内心深处，蝙蝠侠其实暗自认同谜语人揭发贪腐政客的动机。这一段心理侧写触及了布鲁斯关于‘义警私刑是否在催生新的恶性循环’的深层困惑。",
    },
    {
      heading: "二、 写实风格的病理化妆造型",
      body: "导演马特·里夫斯透露，本宇宙的小丑形象并未沿用传统的‘掉入化工厂变异’设定，而是设定为患有罕见先天性面部肌肉与皮肤病症。化妆团队为其设计了后脑斑驳脱发、全身溃烂疤痕以及由于永久性神经损伤而形成的固定畸形笑容，极具写实质感。",
    },
    {
      heading: "三、 导演删减考量",
      body: "里夫斯在专访中解释，虽然这段 5 分钟戏份中帕丁森与基奥甘的对戏张力十足，但放在电影第二幕会打乱整部电影以‘侦破谜语人主线’为核心的叙事节奏，并过早分散观众对谜语人大坝阴谋的注意力，因此最终决定移出成片，作为官方拓展物料释出。",
    },
  ],
};

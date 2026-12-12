export type Still = {
  src: string;
  title: string;
  caption: string;
  source: string;
};

export type GalleryGroup = {
  id: "film" | "penguin" | "part2";
  kicker: string;
  title: string;
  titleEn: string;
  intro: string;
  stills: Still[];
};

export const GALLERIES: GalleryGroup[] = [
  {
    id: "film",
    kicker: "2022",
    title: "第一部",
    titleEn: "The Batman",
    intro:
      "《新蝙蝠侠》官方媒体剧照。由马特·里夫斯执导，奥斯卡最佳摄影格雷格·弗雷泽（Greig Fraser）掌镜，呈现出冷峻写实的黑色电影美学。",
    stills: [
      {
        src: "/media/gotham.jpg",
        title: "俯瞰哥谭",
        caption: "蝙蝠侠伫立于摩天楼顶俯瞰整座哥谭市，展现其作为暗夜守护者的经典视角。",
        source: "华纳官方剧照 · Inverse",
      },
      {
        src: "/media/still-sunset.jpg",
        title: "黄昏剪影",
        caption: "夕阳余晖中的蝙蝠侠侧影，耳廓轮廓与哥谭天际线交融。",
        source: "华纳官方剧照 · The New Yorker",
      },
      {
        src: "/media/street.jpg",
        title: "雨中战衣",
        caption: "暴雨中战衣特写，展现出厚重防弹装甲未抛光、带有实战磨损的粗粝工业质感。",
        source: "华纳官方剧照 · CBR",
      },
      {
        src: "/media/rooftop.jpg",
        title: "屋顶对谈",
        caption: "布鲁斯与瑟琳娜在天台倚栏对谈，是第一部中两人探寻彼此立场的关键戏份。",
        source: "华纳官方剧照 · Frame.io / Vulture",
      },
      {
        src: "/media/still-selina-apt.jpg",
        title: "瑟琳娜公寓",
        caption: "脱下面具后的瑟琳娜·凯尔，在简陋公寓中整理调查线索。",
        source: "华纳官方剧照 · Heroic Hollywood",
      },
      {
        src: "/media/still-cat-mask.jpg",
        title: "猫女夜行",
        caption: "戴上面罩的瑟琳娜·凯尔，造型写实精炼，以敏捷身手穿梭于夜色之中。",
        source: "华纳官方剧照 · /Film",
      },
      {
        src: "/media/still-cat-bike.jpg",
        title: "机车夜巡",
        caption: "雨夜街道上的骑行特写，记录瑟琳娜在哥谭街头的穿梭身影。",
        source: "华纳官方剧照 · /Film",
      },
      {
        src: "/media/selina.jpg",
        title: "离开哥谭",
        caption: "落日余晖下，瑟琳娜骑行机车告别哥谭前往布鲁德海文。",
        source: "华纳官方剧照 · Salon",
      },
      {
        src: "/media/court.jpg",
        title: "警局现身",
        caption: "吉姆·戈登中尉顶住警局内部压力，将蝙蝠侠带入案发现场协同办案。",
        source: "华纳官方剧照 · IndieWire",
      },
      {
        src: "/media/still-morgue.jpg",
        title: "停尸间勘验",
        caption: "戈登中尉与蝙蝠侠在停尸间共同核对死者伤痕与现场物证。",
        source: "华纳官方剧照 · The Hollywood Reporter",
      },
      {
        src: "/media/still-gordon.jpg",
        title: "吉姆·戈登",
        caption: "杰弗里·怀特饰演的吉姆·戈登中尉，是哥谭警界坚守正义底线的核心盟友。",
        source: "华纳官方剧照 · ScreenRant",
      },
      {
        src: "/media/riddler.jpg",
        title: "谜语人",
        caption: "保罗·达诺饰演的连环罪犯谜语人潜入市长官邸，制造了震惊全城的首桩命案。",
        source: "华纳官方剧照 · Entertainment Weekly",
      },
      {
        src: "/media/still-lair.jpg",
        title: "谜语人巢穴",
        caption: "蝙蝠侠搜查谜语人租住的公寓，墙面密密麻麻贴满了针对政要的剪报与财务线索。",
        source: "华纳官方剧照 · Business Insider",
      },
      {
        src: "/media/still-falcone.jpg",
        title: "法尔科内",
        caption: "约翰·特托罗饰演的黑道教父卡尔迈恩·法尔科内，在冰山俱乐部顶层操控整座城市的黑金网络。",
        source: "华纳官方剧照 · CinemaBlend",
      },
      {
        src: "/media/engine.jpg",
        title: "蝙蝠战车",
        caption: "由布鲁斯亲手改装的美式重型肌肉车，配备后置喷气涡轮与防滚架，充满强悍的机械力量感。",
        source: "华纳官方剧照 · Hagerty",
      },
      {
        src: "/media/still-alfred.jpg",
        title: "阿尔弗雷德与地下车间",
        caption: "安迪·瑟金斯饰演阿尔弗雷德，在韦恩塔地下车间为布鲁斯提供情报与后勤支援。",
        source: "华纳官方剧照 · Frame.io",
      },
      {
        src: "/media/still-bruce.jpg",
        title: "卸下头套",
        caption: "摘下头套后的布鲁斯·韦恩，眼眶周围仍留有夜巡油彩，展现义警高强度作战后的真实疲态。",
        source: "华纳官方剧照 · CinemaBlend",
      },
      {
        src: "/media/orphanage.jpg",
        title: "市政追悼会",
        caption: "布鲁斯·韦恩罕见地以家族继承人身份在白天公开露面，出席已故市长唐·米切尔的市政大教堂追悼会，在人群中暗中观察各方政要与警方疑点。",
        source: "华纳官方剧照 · MovieWeb",
      },
      {
        src: "/media/still-fire.jpg",
        title: "烈焰缓步",
        caption: "经典公路追击终局：蝙蝠侠从翻覆起火的爆炸火海中逆光缓步走出，走向企鹅人倒扣的座驾。",
        source: "华纳官方剧照 · Rolling Stone",
      },
      {
        src: "/media/flood.jpg",
        title: "洪灾救援",
        caption: "大坝决堤后，布鲁斯在哥谭体育馆跳入水中救援受困民众，完成了向正义守护者的精神跨越。",
        source: "华纳官方剧照 · CinemaBlend",
      },
      {
        src: "/media/still-mud.jpg",
        title: "泥泞微光",
        caption: "在体育馆深水中斩断高压电缆后，满身泥浆与水渍的蝙蝠侠仰望穹顶，完成了从复仇者向守护者的升华。",
        source: "华纳官方剧照 · Total Film",
      },
      {
        src: "/media/signal.jpg",
        title: "蝙蝠信号灯",
        caption: "架设于未完工摩天楼顶层的探照灯，投射在云层上的蝙蝠徽记成为正义与希望的象征。",
        source: "华纳官方物料 · TheWrap",
      },
    ],
  },
  {
    id: "penguin",
    kicker: "2024",
    title: "企鹅人",
    titleEn: "The Penguin",
    intro:
      "HBO / Max 限定剧《企鹅人》官方剧照。故事时间紧承电影大洪水数周之后，记录了奥兹·科布在权力真空期步步为营登上黑道王座的历程。",
    stills: [
      {
        src: "/media/lounge.jpg",
        title: "冰山俱乐部",
        caption: "法尔科内倒台后，奥兹·科布现身冰山俱乐部，开始谋划填补地下权力真空。",
        source: "HBO 官方剧照",
      },
      {
        src: "/media/peng-lounge2.jpg",
        title: "接管账目",
        caption: "奥兹坐上俱乐部主理人位置，开始系统核查并整合原属于法尔科内家族的财务账目。",
        source: "HBO 官方剧照 · British GQ / Fandom",
      },
      {
        src: "/media/peng-back.jpg",
        title: "黑道新秀",
        caption: "身着西装的奥兹逐步通过手腕与威慑建立起在各派势力中的话语权。",
        source: "HBO 官方剧照 · Deadline",
      },
      {
        src: "/media/peng-smoke.jpg",
        title: "街头交涉",
        caption: "奥兹在街头与各方势力周旋，步步为营推进自己的商业版图。",
        source: "HBO 官方剧照 · Collider",
      },
      {
        src: "/media/peng-gun.jpg",
        title: "街头枪火",
        caption: "雨夜交火与街头对峙，展现了奥兹在黑道争霸中残酷果决的一面。",
        source: "HBO 官方剧照 · Television Academy",
      },
      {
        src: "/media/peng-sofia.jpg",
        title: "索菲亚·法尔科内",
        caption: "克里斯汀·米莉奥蒂饰演的索菲亚结束十年冤狱回归，强势重组家族势力。",
        source: "HBO 官方剧照 · Bleeding Cool",
      },
      {
        src: "/media/peng-coat.jpg",
        title: "地下据点",
        caption: "奥兹在皇冠角仓库秘密设立新型毒品加工基地，作为夺权的核心依托。",
        source: "HBO 官方剧照 · TechRadar",
      },
      {
        src: "/media/peng-office.jpg",
        title: "入主顶层",
        caption: "剧集尾声，奥兹成功扳倒对手，正式入主俯瞰哥谭的顶层豪宅。",
        source: "HBO 官方剧照 · Forbes",
      },
    ],
  },
  {
    id: "part2",
    kicker: "2026",
    title: "第二部路透",
    titleEn: "The Batman: Part II",
    intro:
      "《新蝙蝠侠2》外景实拍画廊。完整记录苏格兰格拉斯哥的冬日雪景追逐、改装战车与升级版战衣细节，以及 9 月中旬剧组移师伦敦圣保罗大教堂拍摄的哥谭法院外群众示威大戏（罗伯特·帕丁森以考究西装造型现身，戈登同场调度；抗议标语引发对猫头鹰法庭与无政府客的推测）。并同步收录博思韦尔街警方秘密押送人员的日戏补档。2026 年蝙蝠侠日，导演马特·里夫斯从伦敦发出一张加框的官方蝙蝠侠静帧；次日伦敦夜戏再现同款 GCPD 警用摩托与多机位特技跟拍摄影车。10 月初接连补全 Queen Alexandra’s House 遮光封闭内景，以及蝙蝠侠带伤跨乘 GCPD 摩托、长耳头套与车头机位同场的实拍动态。",
    stills: [
      {
        src: "/media/log/p2-1202-canary-wharf-hospital.jpg",
        title: "金丝雀码头：哥谭综合医院急诊夜戏",
        caption:
          "12 月初伦敦金丝雀码头雪景外景：楼宇改造为哥谭综合医院（Gotham General Hospital）急诊入口，红色 EMERGENCY 霓虹招牌下停放着哥谭消防局（FDGC）救护车。",
        source: "Evening Standard · 伦敦片场报道",
      },
      {
        src: "/media/log/p2-1202-canary-wharf-street.jpg",
        title: "金丝雀码头雪街与警员调度",
        caption:
          "同组金丝雀码头金融区夜拍现场：路面铺满人造积雪，身着哥谭警服的人员在停靠车辆旁候场，外界目击称系马丁内斯警官替身。",
        source: "片场路透 · r/TheBatmanFilm",
      },
      {
        src: "/media/log/p2-1128-graveyard-bruce.jpg",
        title: "雪地墓园中的布鲁斯·韦恩",
        caption:
          "11 月 28 日英国雪地墓园外景：罗伯特·帕丁森身着剪裁合体的深色西装、梳理利落短背头，立于覆雪天使石雕一侧，疑似拍摄冬季葬礼戏。",
        source: "Click News and Media / 片场路透",
      },
      {
        src: "/media/log/p2-1003-rear.jpg",
        title: "车尾近景",
        caption:
          "更近的夜戏照片：蝙蝠侠背对镜头跨在白蓝警用摩托上，侧箱印着 POLICE。左边是背双肩包的金发路人，右边还有一名黑衣路人。地面铺着人造雪。",
        source: "片场路透",
      },
      {
        src: "/media/log/p2-1003-cowl.jpg",
        title: "头套下颌近景",
        caption:
          "同场侧面近景：头套耳廓加长，下颌露在面罩外面，胸口甲片更厚。车尾侧箱印着 POLICE。",
        source: "片场路透",
      },
      {
        src: "/media/log/p2-1003-blood.jpg",
        title: "带伤跨乘 GCPD 巡警摩托",
        caption:
          "10 月 3 日伦敦夜戏：蝙蝠侠身着加厚战衣跨在白蓝 GCPD 摩托上，下颌与胸甲带着血痕，左右各有一名警员随行。",
        source: "片场路透 · UnBoxPHD",
      },
      {
        src: "/media/log/p2-1003-front.jpg",
        title: "车头拍摄机位与加长战盔",
        caption:
          "正面近景特写：车头焊装了专用管状机位支架直对驾驶位，头套双耳明显长于第一部，胸部装甲分块更厚。",
        source: "片场路透 · UnBoxPHD",
      },
      {
        src: "/media/log/p2-1003-side.jpg",
        title: "POLICE 巡警边箱侧影",
        caption:
          "侧面机位：车尾印着 POLICE 标识，蝙蝠侠脚踏踏板保持就绪，后方机组人员正在调试夜戏实拍。",
        source: "片场路透 · UnBoxPHD",
      },
      {
        src: "/media/log/p2-1002-qah-b.jpg",
        title: "Queen Alexandra’s House 遮光封控",
        caption:
          "10 月 2 日，肯辛顿 Queen Alexandra’s House 红砖立面搭起通顶黑布脚手架阻绝采光，用于封闭式内景拍摄。",
        source: "片场路透 · Which-Mushroom5490 / The Batman Saga News",
      },
      {
        src: "/media/log/p2-1002-qah-a.jpg",
        title: "脚手架与后勤保障车队",
        caption:
          "近景视角：通体包裹黑布的脚手架立于街沿，门前停放着剧组运输厢式车与设备路障。",
        source: "片场路透 · Which-Mushroom5490 / The Batman Saga News",
      },
      {
        src: "/media/log/p2-19-batman-day.jpg",
        title: "蝙蝠侠日官方静帧",
        caption:
          "马特·里夫斯 2026 年 9 月 19 日从伦敦发出：蝙蝠侠背对镜头立于落雪与橙月之间。导演未标明这是成片截帧还是摄影测试。",
        source: "马特·里夫斯 @mattreevesLA",
      },
      {
        src: "/media/log/p2-20-gcpd-201.jpg",
        title: "GCPD 摩托 GC-201",
        caption:
          "9 月 20 日伦敦夜戏高清特写：哥谭警局警用巡逻摩托，车尾悬挂「CITY OF GOTHAM / GC-201」牌照，侧边箱附编号 201，与此前格拉斯哥雪景追逐戏实车完全一致。",
        source: "片场路透 · UnBoxPHD",
      },
      {
        src: "/media/log/p2-20-gcpd-201b.jpg",
        title: "GCPD 摩托车尾近景",
        caption:
          "伦敦夜戏现场竖幅近景：清晰展现警用摩托后轮挡泥板、双侧战术边箱与车尾警灯布局。",
        source: "片场路透 · UnBoxPHD",
      },
      {
        src: "/media/log/p2-20-cam-bike.jpg",
        title: "多机位特技跟拍车",
        caption:
          "同场夜戏中停靠的重型黑色越野车，车顶与车侧加装多机位减震支架、低角度云台与监视屏，用于近距离捕捉贴地高速追逐动作（系摄制组摄影器材，非角色专属座驾）。",
        source: "片场路透 · UnBoxPHD",
      },
      {
        src: "/media/log/p2-13-bruce-walk.jpg",
        title: "GCPD 护送广角",
        caption:
          "摄影师 UnBoxPHD 释出高清特写：身着深色正装西服的布鲁斯·韦恩在两名身穿「GOTHAM CITY COURTS」反光背心的警员护卫下穿过示威台阶走向宾利，背景可见圣保罗大教堂高耸石柱与群情激愤的抗议人群。",
        source: "片场路透 · UnBoxPHD / The Batman Saga News",
      },
      {
        src: "/media/log/p2-13-bruce-profile.jpg",
        title: "布鲁斯侧影",
        caption:
          "布鲁斯·韦恩近景侧颜：修剪整肃的三七分油头与剪裁精良的深色双排扣西装，神情冷峻坚毅。相较第一部颓丧不羁的过眉长发，造型明显向漫画《第一年》（Year One）中作为公众名流姿态回归哥谭的成熟布鲁斯靠拢。",
        source: "片场路透 · UnBoxPHD / The Batman Saga News",
      },
      {
        src: "/media/log/p2-13-bentley-door.jpg",
        title: "手扶宾利车门",
        caption:
          "登车特写：布鲁斯·韦恩在保镖与便衣警员拦护下握住黑色宾利轿车后门把手。现场高清镜头清晰捕捉到帕丁森的面部神情与西装暗纹细节。",
        source: "片场路透 · UnBoxPHD / The Batman Saga News",
      },
      {
        src: "/media/log/p2-13-bruce-cops.jpg",
        title: "GCPD 护送布鲁斯",
        caption:
          "布鲁斯·韦恩在哥谭法院法警与持械特警的严密护送下缓步下台阶，神情凝重，四周闪光灯与抗议标语密集交织。",
        source: "片场路透 · UnBoxPHD / The Batman Saga News",
      },
      {
        src: "/media/log/p2-13-bruce-crush.jpg",
        title: "抗议人群中的布鲁斯",
        caption:
          "帕丁森被记者、闪光灯与纸板标语围在台阶上，表情紧绷。同框可见 GCPD 警帽与现场摄影机。",
        source: "片场路透 · 伦敦外景高清",
      },
      {
        src: "/media/log/p2-13-bruce-steps.jpg",
        title: "石柱前的布鲁斯",
        caption:
          "圣保罗大教堂石柱前，便装布鲁斯在闪光灯与抗议纸板中被护送下行。布景为哥谭律师公会 / 法院台阶。",
        source: "片场路透 · 伦敦外景高清",
      },
      {
        src: "/media/log/p2-13-bentley.jpg",
        title: "布鲁斯登上宾利",
        caption:
          "护送结束后，帕丁森以布鲁斯身份在阿尔弗雷德替身旁登上黑色宾利。瑟金斯本人未到场。",
        source: "片场路透 · RayChand006 / Mark around london",
      },
      {
        src: "/media/log/p2-13-gordon.jpg",
        title: "戈登抵达伦敦片场",
        caption: "杰弗里·怀特以吉姆·戈登造型现身续集外景，为目前确认的戈登片场第一组照片。",
        source: "片场路透 · FinlayParker16",
      },
      {
        src: "/media/log/p2-13-alfred.jpg",
        title: "阿尔弗雷德替身与宾利",
        caption:
          "安迪·瑟金斯的特技替身以管家阿尔弗雷德经典风衣造型立于宾利轿车旁守候（瑟金斯本人同期在新西兰筹备执导《指环王：猎捕咕噜》，故由替身出镜完成外景远景调度）。",
        source: "片场路透 · luke_laroy",
      },
      {
        src: "/media/log/p2-13-anarky.jpg",
        title: "白面罩与 A 字夹克",
        caption:
          "抗议群众中一人佩戴遮脸白面罩，夹克绘有无政府主义 A 字符号，影迷据此联想到无政府客（Anarky）。",
        source: "片场路透 · RayChand006",
      },
      {
        src: "/media/log/p2-13-signs.jpg",
        title: "Court of Fowls 抗议标语",
        caption:
          "抗议纸板上写有 Court of Fowls 字样，很快引发了猫头鹰法庭可能入局的影迷猜想。",
        source: "片场路透 · robymav_ / DCU Argentina",
      },
      {
        src: "/media/log/p2-13-oligarchs.jpg",
        title: "Court of Oligarchs 标语",
        caption:
          "同场另一块纸板写有 Court of Oligarchs，与 Court of Fowls 一起强化了这场抗议戏的寡头政治意象。",
        source: "片场路透 · At Horse Guards",
      },
      {
        src: "/media/log/p2-13-saveus.jpg",
        title: "SAVE US 蝙蝠头套标语",
        caption:
          "纸板绘有蝙蝠侠头套剪影，下方写 SAVE US。抗议者把蝙蝠侠当作反抗符号，同时将布鲁斯本人视为权贵一方。",
        source: "片场路透 · At Horse Guards / erikmts123",
      },
      {
        src: "/media/log/p2-13-crowd.jpg",
        title: "法院台阶前的抗议人群",
        caption:
          "圣保罗大教堂台阶下聚集大量群众演员与标语牌，其中可见疑似《未来蝙蝠侠》剪影的纸板道具。",
        source: "片场路透 · The Batman Film News",
      },
      {
        src: "/media/log/p2-13-reeves.jpg",
        title: "里夫斯与梅塞施密特调度",
        caption:
          "导演马特·里夫斯与奥斯卡最佳摄影埃里克·梅塞施密特于圣保罗大教堂外景摄影机位旁深入研讨镜头构图，指挥协调大型示威群戏走位。",
        source: "片场路透 · UnBoxPHD / The Batman Saga News",
      },
      {
        src: "/media/log/p2-16-load.jpg",
        title: "GCPD 押上厢式车",
        caption:
          "格拉斯哥博思韦尔街日戏补充视角：两名身着 GCPD 深色战术警服的警员押解一名无法辨认面目的人员进入特警押运车后厢，街道覆满人造积雪。",
        source: "片场路透 · cp_allan / The Batman Saga News",
      },
      {
        src: "/media/log/p2-16-rear.jpg",
        title: "厢式车后厢与警员",
        caption: "两名持械 GCPD 警员驻守在押运车敞开的尾门前警戒，周边街区挂有圣诞常青花环，保留了 8 月中下旬冬夜封街实拍的原貌布景。",
        source: "片场路透 · cp_allan / The Batman Saga News",
      },
      {
        src: "/media/log/p2-16-drive.jpg",
        title: "押送车辆驶离",
        caption: "押送完成后特警厢式车关紧尾门启动，在哥谭警局巡逻车伴行下沿积雪覆面的单行道驶离外景现场。",
        source: "片场路透 · cp_allan / The Batman Saga News",
      },
      {
        src: "/media/log/p2-16-swat.jpg",
        title: "特警厢式车停靠雪街",
        caption: "白天停驻于博思韦尔街拐角处的哥谭特警（SWAT）重型勤务车辆，周围地面铺设了厚实的防滑雪道，沿街商铺点缀着节日灯饰。",
        source: "片场路透 · cp_allan / The Batman Saga News",
      },
      {
        src: "/media/log/p2-04-blood.jpg",
        title: "战损战衣近景（改款头套实戴）",
        caption:
          "9 月 4 日夜戏高清近景：头套下颌与胸甲部位附有明显道具血浆与重度战损痕迹，耳廓造型加长；腰间可见新换装的芥末黄色多功能战术腰带。",
        source: "片场路透 · AFrazzledScot",
      },
      {
        src: "/media/log/p2-04-walk.jpg",
        title: "战损战衣地面镜头",
        caption: "9 月 4 日实拍地面镜头。背景为 GCPD 巡逻车与积雪街景，出镜者为特技替身瑞克·英格利希。",
        source: "片场路透 · AFrazzledScot",
      },
      {
        src: "/media/log/p2-04-standoff.jpg",
        title: "与持枪 GCPD 警员对峙",
        caption: "戴头套的蝙蝠侠与持枪哥谭警员对峙戏份。STV 证实该外景组由特技替身实拍，帕丁森未在现场。",
        source: "片场路透 · Dan Groundland / BoinkBuzz",
      },
      {
        src: "/media/log/p2-04-street.jpg",
        title: "积雪街道全景",
        caption: "人造积雪、GCPD 巡逻车队与战衣同框全景。现场未配挂实物斗篷，留待后期特效添加。",
        source: "片场路透 · alastairneil29",
      },
      {
        src: "/media/log/p2-04-cowl.jpg",
        title: "改款头套全身实戴",
        caption: "头套耳廓线条修长挺拔，与 7 月摄影测试片曝光的改版一致。现场由特技替身瑞克·英格利希实戴测试。",
        source: "片场路透 · DCFilmNews / Jasraj Sidhu",
      },
      {
        src: "/media/log/p2-04-moto1.jpg",
        title: "驾驶 GCPD 警用摩托车",
        caption: "油箱印有 Gotham City Police 标识。替身驾驶摩托在积雪街道穿行警车，斗篷预计后期合成。",
        source: "片场路透 · ciaron97",
      },
      {
        src: "/media/log/p2-31-wreck1.jpg",
        title: "金斯顿桥下受损战车道具",
        caption:
          "8 月 31 日外景道具细节：车顶与车身结构严重挤压受损，挡风玻璃碎裂。背景立有 KEEP GOTHAM GREEN 市政告示牌与 AWAKE 街头涂鸦。",
        source: "片场路透 · Fraser Wilson",
      },
      {
        src: "/media/log/p2-31-rig1.jpg",
        title: "加装翻滚架的特技战车",
        caption: "特技拍摄配置：战车外挂钢缆翻滚框架，同场备有特制滑橇套件，用于实拍翻覆与路面滑移特技。",
        source: "片场路透 · mattatthecinema",
      },
      {
        src: "/media/log/p2-30-suit5.jpg",
        title: "替身战衣全身实拍",
        caption:
          "4K 片场记录：特技替身瑞克·英格利希身着续集战衣走在格拉斯哥街头。现场未佩戴分体头套，清晰呈现出全身战术装甲布局与高领护颈剪裁。",
        source: "片场路透 · ScottishTravelGuides",
      },
      {
        src: "/media/log/p2-30-suit1.jpg",
        title: "战衣胸甲与护颈近景",
        caption: "特写近景清晰记录了胸甲金属蝙蝠徽记、加厚护颈结构与装甲缝线细节，延续了前作冷硬实战的工业质感。",
        source: "片场路透 · ross_sneddon",
      },
      {
        src: "/media/log/p2-29-truck2.jpg",
        title: "战车避让迎面货车",
        caption: "8 月 29 日夜戏：积雪路面上蝙蝠战车与迎面货车错车避让，同框可见哥谭警车紧随。",
        source: "片场路透 · hoeBread36",
      },
      {
        src: "/media/log/p2-29-air1.jpg",
        title: "航拍积雪街道追逐",
        caption: "航拍记录战车沿封街路段疾驰，路面覆盖人造积雪并保留了节日灯饰。",
        source: "片场路透 · aylissab",
      },
      {
        src: "/media/log/p2-28-cpr.jpg",
        title: "阿尔弗雷德雪地抢救布鲁斯",
        caption:
          "8 月 28 日格拉斯哥大桥日戏：安迪·瑟金斯跪在雪地中，紧急为倒地昏迷的布鲁斯做心肺复苏。一旁有金发女性怀抱男孩凝视，另一条拍摄中布鲁斯双手疑似被手铐锁住。",
        source: "片场路透 · 格拉斯哥大桥",
      },
      {
        src: "/media/log/p2-28-boat1.jpg",
        title: "克莱德河上的游艇",
        caption: "大桥拍摄现场克莱德河面上停泊着一艘悬挂旗帜的游艇，也让新登场势力与神秘角色的猜想继续升温。",
        source: "片场路透 · hoeBread36",
      },
      {
        src: "/media/log/p2-27-front.jpg",
        title: "驾驶席与金发副驾",
        caption:
          "圣文森特街夜戏高清近景：挡风玻璃后可见清晰的蝙蝠头套轮廓与副驾驶座金发女性，帕丁森、约翰逊及二人特技替身的身份猜测由此升温。",
        source: "片场路透 · hoeBread36",
      },

      {
        src: "/media/log/p2-27-wide.jpg",
        title: "圣文森特街夜戏调度",
        caption:
          "升降机、大型照明设备与遮光布围绕战车就位，格拉斯哥圣文森特街封街夜戏正在重置机位。",
        source: "片场路透 · hoeBread36",
      },
      {
        src: "/media/log/p2-27-gcpd1.jpg",
        title: "撞损的哥谭警车",
        caption:
          "哥谭市警局（GCPD）巡逻车车头严重凹陷，为当晚战车冲撞戏留下的实拍道具车辆。",
        source: "片场路透 · kt_perspective",
      },
      {
        src: "/media/log/p2-27-gcpd2.jpg",
        title: "警车受损细节",
        caption:
          "巡逻车翼子板与保险杠凹陷变形，记录了实拍撞击后的车身受损情况。",
        source: "片场路透 · kt_perspective",
      },
      {
        src: "/media/log/p2-27-gcpd3.jpg",
        title: "停靠路边的受损警车",
        caption:
          "夜戏结束后停放在圣文森特街附近的 GCPD 巡逻车，车前大灯与车头部件损毁明显。",
        source: "片场路透 · kt_perspective",
      },
      {
        src: "/media/log/p2-25-suit1.jpg",
        title: "续集战衣夜戏实拍",
        caption:
          "特技替身瑞克·英格利希（Rick English）身着全套蝙蝠战衣现身格拉斯哥夜戏现场，展现出续集战衣清晰的护甲细节与实材质感。",
        source: "片场路透 · marcossabino",
      },
      {
        src: "/media/log/p2-25-suit2.jpg",
        title: "夜戏街道上的战衣替身",
        caption: "身着战衣的特技演员走在格拉斯哥封街路段，现场有摄制车与路灯，是当晚实际手机路透而非合成图。",
        source: "片场路透 · marcossabino",
      },
      {
        src: "/media/log/p2-24-swat1.jpg",
        title: "特警装甲车列阵围捕",
        caption: "哥谭特警（SWAT）重型装甲车与多辆巡逻警车将蝙蝠战车围在积雪街道中央。",
        source: "片场路透 · ross_sneddon",
      },
      {
        src: "/media/log/p2-24-swat4.jpg",
        title: "战车前脸与装甲车对峙",
        caption: "近距离记录战车全钢冲撞前杠、防滑雪地胎，以及右侧待命的特警装甲车。",
        source: "片场路透 · ross_sneddon",
      },
      {
        src: "/media/log/p2-24-blonde.jpg",
        title: "副驾驶神秘金发乘客",
        caption:
          "片场路透捕捉到战车副驾驶坐有一名金发女性，这一细节随即引发了对新加盟演员角色的猜想。",
        source: "片场路透 · sydd.91",
      },
      {
        src: "/media/log/p2-25-bumper.jpg",
        title: "加装防撞杠的原地漂移",
        caption: "车头加装了拍摄专用的冲撞防护杠，战车在积雪路面上完成原地定圆漂移，用于拍摄复杂的追车与围捕镜头。",
        source: "片场路透 · kt_perspective",
      },
      {
        src: "/media/log/p2-escape-1.jpg",
        title: "战车雪地漂移",
        caption:
          "蝙蝠战车在格拉斯哥积雪街道上完成高速漂移过弯，后方有多辆警车跟随拍摄。",
        source: "片场照片 · 当地路透报道",
      },
      {
        src: "/media/log/p2-escape-2.jpg",
        title: "警车列队包围",
        caption: "哥谭市警局（GCPD）警车阵列在湿滑路面上形成封锁线，配合拍摄围堵战车的戏份。",
        source: "片场照片 · 当地路透报道",
      },
      {
        src: "/media/log/p2-escape-3.jpg",
        title: "雪地高速突围",
        caption: "特技替身驾驶蝙蝠战车从警车阵列中加速驶出，展现冬季街道追逐动作。",
        source: "片场照片 · 当地路透报道",
      },
      {
        src: "/media/log/p2-bothwell-snow.jpg",
        title: "博思韦尔街雪景",
        caption: "格拉斯哥博思韦尔街（Bothwell Street）人工铺设厚重积雪，路边停靠哥谭市警车。",
        source: "片场照片 · The Herald / Colin Mearns",
      },
      {
        src: "/media/log/p2-gotham-sign.jpg",
        title: "哥谭市路牌与布景",
        caption: "剧组在市中心更换了哥谭市街道路牌与商业招牌，还原阴郁冬日都会风貌。",
        source: "片场照片 · 当地路透报道",
      },
      {
        src: "/media/log/p2-firetruck.jpg",
        title: "哥谭消防与警用车辆",
        caption: "美式消防车与哥谭警局巡逻车在封街路段整齐停靠，配合大场面调度。",
        source: "片场照片 · 当地路透报道",
      },
      {
        src: "/media/p2-batman.jpg",
        title: "蝙蝠战衣雪中巡行",
        caption:
          "身着全套蝙蝠战衣的特技演员走在积雪覆盖的街道上进行站位测试与排练。",
        source: "片场照片 · 当地路透报道",
      },
      {
        src: "/media/p2-snow4.jpg",
        title: "战车与大型摄影吊臂",
        caption:
          "摄制组在雪地路段架设重型摄影吊臂与移动机位，排练复杂的车辆特写。",
        source: "片场照片 · 当地路透报道",
      },
      {
        src: "/media/p2-snow3.jpg",
        title: "外挂摄影支架的战车",
        caption:
          "车身加装特制拍摄支架，用于在行驶与漂移时捕捉贴地动态视角。",
        source: "片场照片 · 当地路透报道",
      },
      {
        src: "/media/p2-snow1.jpg",
        title: "雪景俯瞰机位",
        caption:
          "从高处俯拍停在积雪街道上的战车，摄制团队正在调整灯光与降雪布景。",
        source: "片场照片 · 当地路透报道",
      },
      {
        src: "/media/p2-car19.jpg",
        title: "日间实拍战车",
        caption:
          "白天停靠在街头的蝙蝠战车实车，车身换装了雪地防滑轮胎并带有实战撞击痕迹。",
        source: "片场照片 · 当地路透报道",
      },
      {
        src: "/media/p2-dmg1.jpg",
        title: "前脸战损细节",
        caption:
          "战车前部全钢冲撞保险杠与翼子板的撞击磨损近景，延续了硬派改装风格。",
        source: "片场照片 · 当地路透报道",
      },
      {
        src: "/media/p2-swat.jpg",
        title: "哥谭特警（SWAT）装甲车",
        caption:
          "车身喷涂有 GCPD / SWAT 标识的重型特警防暴装甲车在片场待命。",
        source: "片场照片 · 当地路透报道",
      },
      {
        src: "/media/car.jpg",
        title: "战车运抵市区",
        caption:
          "剧组使用平板运输车将蝙蝠战车运抵格拉斯哥外景地，已提前换装雪地轮胎。",
        source: "片场照片 · 苏格兰太阳报",
      },
      {
        src: "/media/p2-trailer.jpg",
        title: "战车机械结构侧影",
        caption: "蝙蝠战车侧面特写，展示了手工改装的防滚架、后轮结构以及车身磨损细节。",
        source: "片场照片 · 苏格兰太阳报",
      },
      {
        src: "/media/p2-lacys.jpg",
        title: "Lacy's 百货店招",
        caption:
          "剧组将临街商铺门面改建为哥谭市复古百货商店与餐厅风格。",
        source: "片场照片 · Yahoo / 当地媒体",
      },
    ],
  },
];

export const STILLS = GALLERIES.flatMap((g) =>
  g.stills.map((s) => ({
    src: s.src,
    title: s.title,
    kicker: `${g.kicker} / ${g.title}`,
    caption: s.caption,
  })),
);

export const STILL_MAP: Record<string, Still> = Object.fromEntries(
  GALLERIES.flatMap((g) => g.stills.map((s) => [s.src, s])),
);

export function resolveStills(srcs: string[]): Still[] {
  return srcs.map((src) => STILL_MAP[src]).filter((s): s is Still => Boolean(s));
}

export const STILL_TEASERS = [
  GALLERIES[0].stills[0],
  GALLERIES[1].stills[0],
  GALLERIES[2].stills[0],
].map((s, i) => ({
  ...s,
  kicker: GALLERIES[i].titleEn,
}));

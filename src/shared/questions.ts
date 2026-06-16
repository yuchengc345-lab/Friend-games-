import type { Question } from "./types.js";

const SEED_QUESTIONS: Question[] = [
  {
    id: "q001",
    category: "生活",
    prompt: "煮飯時如果米飯太硬，最合理的補救方式是什麼？",
    options: ["直接加冷油拌勻", "加少量熱水再悶一下", "馬上放進冰箱", "撒鹽再大火炒"],
    correctIndex: 1
  },
  {
    id: "q002",
    category: "科學",
    prompt: "白醋常被用於居家清潔，主要是因為它偏什麼性質？",
    options: ["酸性", "強鹼性", "金屬性", "磁性"],
    correctIndex: 0
  },
  {
    id: "q003",
    category: "地理",
    prompt: "世界上面積最大的國家是哪一個？",
    options: ["加拿大", "俄羅斯", "中國", "巴西"],
    correctIndex: 1
  },
  {
    id: "q004",
    category: "文學",
    prompt: "《西遊記》中陪唐三藏取經、會七十二變的角色是誰？",
    options: ["沙悟淨", "豬八戒", "孫悟空", "白龍馬"],
    correctIndex: 2
  },
  {
    id: "q005",
    category: "生物",
    prompt: "人體主要負責輸送氧氣的血球是哪一種？",
    options: ["紅血球", "白血球", "血小板", "神經元"],
    correctIndex: 0
  },
  {
    id: "q006",
    category: "常識",
    prompt: "火災時濃煙很多，逃生時較建議怎麼移動？",
    options: ["貼近地面前進", "跳到桌上等待", "打開所有門窗慢慢看", "用塑膠袋套頭"],
    correctIndex: 0
  },
  {
    id: "q007",
    category: "歷史",
    prompt: "指南針、造紙術、印刷術、火藥常被合稱為哪個文明的四大發明？",
    options: ["古埃及", "古希臘", "中國古代", "古印度"],
    correctIndex: 2
  },
  {
    id: "q008",
    category: "藝術",
    prompt: "畫作《蒙娜麗莎》的作者是誰？",
    options: ["達文西", "梵谷", "莫內", "畢卡索"],
    correctIndex: 0
  },
  {
    id: "q009",
    category: "生活",
    prompt: "切洋蔥容易流淚，哪個做法最可能減少刺激？",
    options: ["先冷藏洋蔥再切", "切前灑糖", "用熱水泡整顆洋蔥一小時", "邊切邊加醬油"],
    correctIndex: 0
  },
  {
    id: "q010",
    category: "地理",
    prompt: "日本的首都是哪一座城市？",
    options: ["大阪", "京都", "東京", "札幌"],
    correctIndex: 2
  },
  {
    id: "q011",
    category: "科學",
    prompt: "水在標準大氣壓下通常幾度攝氏會沸騰？",
    options: ["0 度", "50 度", "100 度", "200 度"],
    correctIndex: 2
  },
  {
    id: "q012",
    category: "文學",
    prompt: "成語「畫蛇添足」主要是在形容什麼？",
    options: ["做事太慢", "多此一舉", "非常勇敢", "善於觀察"],
    correctIndex: 1
  },
  {
    id: "q013",
    category: "生物",
    prompt: "植物行光合作用時，主要吸收空氣中的哪種氣體？",
    options: ["氧氣", "二氧化碳", "氦氣", "氮氣"],
    correctIndex: 1
  },
  {
    id: "q014",
    category: "生活",
    prompt: "衣服沾到油漬後，清洗前通常可以先做什麼？",
    options: ["先用洗碗精局部處理", "先用吹風機加熱", "先用蠟筆塗滿", "直接用墨水覆蓋"],
    correctIndex: 0
  },
  {
    id: "q015",
    category: "常識",
    prompt: "看到有人觸電倒地，第一步較安全的做法是什麼？",
    options: ["徒手拉開對方", "先切斷電源或用絕緣物隔離", "往身上潑水", "立刻餵對方喝水"],
    correctIndex: 1
  },
  {
    id: "q016",
    category: "藝術",
    prompt: "音樂中的「節拍器」主要用來幫助掌握什麼？",
    options: ["音色", "速度與節奏", "歌詞意思", "樂器重量"],
    correctIndex: 1
  },
  {
    id: "q017",
    category: "地理",
    prompt: "埃及著名的尼羅河大致流經哪一洲？",
    options: ["非洲", "歐洲", "南美洲", "大洋洲"],
    correctIndex: 0
  },
  {
    id: "q018",
    category: "科學",
    prompt: "地球繞太陽公轉一圈大約需要多久？",
    options: ["一天", "一個月", "一年", "十年"],
    correctIndex: 2
  },
  {
    id: "q019",
    category: "生物",
    prompt: "人類呼吸時，肺部主要負責哪件事？",
    options: ["消化澱粉", "交換氧氣與二氧化碳", "製造骨頭", "儲存膽汁"],
    correctIndex: 1
  },
  {
    id: "q020",
    category: "歷史",
    prompt: "工業革命最早大規模發展的國家通常認為是哪一個？",
    options: ["英國", "巴西", "泰國", "紐西蘭"],
    correctIndex: 0
  },
  {
    id: "q021",
    category: "生活",
    prompt: "手機掉水後第一時間比較適合怎麼做？",
    options: ["立刻充電測試", "關機並擦乾外部", "用微波爐加熱", "用力甩到完全沒聲音"],
    correctIndex: 1
  },
  {
    id: "q022",
    category: "文學",
    prompt: "「床前明月光」出自哪位詩人的作品？",
    options: ["李白", "杜甫", "白居易", "王維"],
    correctIndex: 0
  },
  {
    id: "q023",
    category: "地理",
    prompt: "澳洲最大的內陸城市，同時也是首都的是哪一座？",
    options: ["雪梨", "墨爾本", "坎培拉", "布里斯本"],
    correctIndex: 2
  },
  {
    id: "q024",
    category: "科學",
    prompt: "磁鐵同極相靠近時通常會發生什麼？",
    options: ["互相吸引", "互相排斥", "變成液體", "立刻消失"],
    correctIndex: 1
  },
  {
    id: "q025",
    category: "生物",
    prompt: "蜜蜂傳粉對植物最直接的幫助是什麼？",
    options: ["讓植物發光", "幫助繁殖結果", "讓葉子變硬", "讓根部移動"],
    correctIndex: 1
  },
  {
    id: "q026",
    category: "生活",
    prompt: "冰箱要維持冷藏效率，哪個習慣較好？",
    options: ["熱湯直接整鍋放入", "門長時間開著整理", "食物放涼後再冷藏", "把出風口全部塞滿"],
    correctIndex: 2
  },
  {
    id: "q027",
    category: "常識",
    prompt: "在戶外聽到雷聲時，較安全的做法是什麼？",
    options: ["站到最高的樹下", "離開空曠高處並尋找安全室內空間", "舉金屬傘拍照", "躺在水邊休息"],
    correctIndex: 1
  },
  {
    id: "q028",
    category: "藝術",
    prompt: "芭蕾舞常見的足尖鞋主要服務於哪種表演需求？",
    options: ["製造足尖站立效果", "增加跑步速度", "避免聽到音樂", "讓舞者變高很多"],
    correctIndex: 0
  },
  {
    id: "q029",
    category: "歷史",
    prompt: "古埃及文明最著名的大型陵墓建築是什麼？",
    options: ["金字塔", "長城", "鬥獸場", "巨石陣"],
    correctIndex: 0
  },
  {
    id: "q030",
    category: "文學",
    prompt: "小說通常用來推動情節發展、呈現人物互動的是哪個元素？",
    options: ["角色與事件", "只列菜單", "只寫數學公式", "只畫空白頁"],
    correctIndex: 0
  },
  {
    id: "q031",
    category: "科學",
    prompt: "聲音在真空中無法傳播，主要是因為缺少什麼？",
    options: ["傳遞振動的介質", "顏色", "磁鐵", "重力"],
    correctIndex: 0
  },
  {
    id: "q032",
    category: "生物",
    prompt: "人體最大的器官通常被認為是什麼？",
    options: ["心臟", "皮膚", "眼睛", "胃"],
    correctIndex: 1
  },
  {
    id: "q033",
    category: "生活",
    prompt: "哪種做法比較能避免延長線過熱？",
    options: ["串接多條延長線", "同時插滿高功率電器", "選用合格延長線並避免超載", "用布蓋住插座保暖"],
    correctIndex: 2
  },
  {
    id: "q034",
    category: "地理",
    prompt: "世界最高峰聖母峰位於哪一條山脈？",
    options: ["安地斯山脈", "喜馬拉雅山脈", "阿爾卑斯山脈", "洛磯山脈"],
    correctIndex: 1
  },
  {
    id: "q035",
    category: "常識",
    prompt: "搭乘電梯遇到地震時，較合理的做法是什麼？",
    options: ["按最近樓層離開電梯", "在電梯裡跳躍", "強行打開門縫", "按住關門鍵不放"],
    correctIndex: 0
  },
  {
    id: "q036",
    category: "藝術",
    prompt: "三原色概念常用於色彩學，以下哪一組屬於光的三原色？",
    options: ["紅綠藍", "黑白灰", "金銀銅", "紫橙棕"],
    correctIndex: 0
  },
  {
    id: "q037",
    category: "文學",
    prompt: "「比喻」這種修辭主要是利用什麼來表達？",
    options: ["用相似事物作比較", "只重複同一個字", "完全不使用語言", "只列日期"],
    correctIndex: 0
  },
  {
    id: "q038",
    category: "生活",
    prompt: "砧板處理生肉後，較安全的做法是什麼？",
    options: ["直接切水果", "只用乾布擦一下", "清洗消毒後再使用", "放到沙發上風乾"],
    correctIndex: 2
  },
  {
    id: "q039",
    category: "科學",
    prompt: "鐵生鏽通常和空氣中的氧氣以及什麼有關？",
    options: ["水分", "糖粉", "音樂", "陽光顏色"],
    correctIndex: 0
  },
  {
    id: "q040",
    category: "生物",
    prompt: "魚類大多用什麼器官在水中呼吸？",
    options: ["鰓", "翅膀", "花瓣", "觸角"],
    correctIndex: 0
  },
  {
    id: "q041",
    category: "歷史",
    prompt: "文藝復興運動最常和哪一洲的文化史連結？",
    options: ["歐洲", "南極洲", "大洋洲", "北極圈"],
    correctIndex: 0
  },
  {
    id: "q042",
    category: "地理",
    prompt: "台灣中央山脈大致呈現什麼走向？",
    options: ["南北向", "東西向", "環形", "完全直角"],
    correctIndex: 0
  },
  {
    id: "q043",
    category: "常識",
    prompt: "食品包裝上的保存期限主要提醒消費者什麼？",
    options: ["建議食用期限與安全風險", "包裝顏色流行度", "店員姓名", "食物重量會變兩倍"],
    correctIndex: 0
  },
  {
    id: "q044",
    category: "藝術",
    prompt: "電影中的配樂最常用來加強什麼？",
    options: ["情緒與氣氛", "螢幕重量", "觀眾身高", "字幕字數"],
    correctIndex: 0
  },
  {
    id: "q045",
    category: "生活",
    prompt: "洗衣時深色衣物第一次清洗，較建議怎麼處理？",
    options: ["和白衣一起高溫洗", "分開清洗避免染色", "加入漂白水固定顏色", "洗完直接曝曬三天"],
    correctIndex: 1
  },
  {
    id: "q046",
    category: "文學",
    prompt: "寓言故事通常常見的特色是什麼？",
    options: ["帶有明確寓意或教訓", "完全沒有角色", "只記錄溫度", "不能有情節"],
    correctIndex: 0
  },
  {
    id: "q047",
    category: "科學",
    prompt: "月亮本身不會發光，我們看到月光主要是因為它反射了什麼？",
    options: ["太陽光", "手機光", "海水光", "火山光"],
    correctIndex: 0
  },
  {
    id: "q048",
    category: "生物",
    prompt: "仙人掌葉片退化成刺，主要有助於什麼？",
    options: ["減少水分散失", "增加游泳速度", "發出音樂", "吸收金屬"],
    correctIndex: 0
  },
  {
    id: "q049",
    category: "地理",
    prompt: "亞馬遜雨林主要位於哪一洲？",
    options: ["南美洲", "歐洲", "非洲", "亞洲"],
    correctIndex: 0
  },
  {
    id: "q050",
    category: "歷史",
    prompt: "羅馬競技場是古代哪個文明的重要建築？",
    options: ["古羅馬", "古瑪雅", "古日本", "古波斯"],
    correctIndex: 0
  },
  {
    id: "q051",
    category: "生活",
    prompt: "玻璃杯倒入熱水前先用溫水預熱，主要是為了降低什麼風險？",
    options: ["顏色變深", "熱脹冷縮造成破裂", "水變甜", "杯子變重"],
    correctIndex: 1
  },
  {
    id: "q052",
    category: "常識",
    prompt: "在公共場所撿到他人錢包，較適合的做法是什麼？",
    options: ["交給服務台或警方", "立刻丟掉", "自己留下", "把證件撕掉"],
    correctIndex: 0
  },
  {
    id: "q053",
    category: "科學",
    prompt: "電池的正負極接反，某些裝置可能會怎樣？",
    options: ["無法正常運作", "自動變大", "變成食物", "一定更省電"],
    correctIndex: 0
  },
  {
    id: "q054",
    category: "文學",
    prompt: "「井底之蛙」通常用來形容什麼人？",
    options: ["見識狹窄", "跑得很快", "擅長游泳", "非常節儉"],
    correctIndex: 0
  },
  {
    id: "q055",
    category: "生物",
    prompt: "企鵝雖然是鳥類，但最不擅長的是什麼？",
    options: ["飛行", "游泳", "保暖", "集體生活"],
    correctIndex: 0
  },
  {
    id: "q056",
    category: "藝術",
    prompt: "雕塑和繪畫相比，通常更強調哪種空間特性？",
    options: ["立體感", "只有聲音", "只能閱讀", "不能觀看"],
    correctIndex: 0
  },
  {
    id: "q057",
    category: "生活",
    prompt: "以下哪一種保存方式較能減少茶葉受潮？",
    options: ["密封並放在乾燥陰涼處", "打開袋口放流理台", "每天噴水保持香氣", "靠近熱水壺蒸氣"],
    correctIndex: 0
  },
  {
    id: "q058",
    category: "地理",
    prompt: "赤道附近地區通常氣候較炎熱，主要和什麼有關？",
    options: ["太陽照射角度較直接", "離月球最近", "地面都是鐵", "沒有空氣"],
    correctIndex: 0
  },
  {
    id: "q059",
    category: "歷史",
    prompt: "紙本書籍大量普及和哪項技術發展關係密切？",
    options: ["印刷術", "潛水艇", "電梯", "照相濾鏡"],
    correctIndex: 0
  },
  {
    id: "q060",
    category: "常識",
    prompt: "網路密碼較安全的做法是什麼？",
    options: ["使用較長且混合字母數字符號的密碼", "所有網站都用 123456", "把密碼貼在公開留言", "只用自己的生日"],
    correctIndex: 0
  },
  {
    id: "q061",
    category: "文學",
    prompt: "《紅樓夢》又常被稱為哪一類中國古典小說？",
    options: ["章回小說", "科學論文", "旅遊手冊", "食譜"],
    correctIndex: 0
  },
  {
    id: "q062",
    category: "地理",
    prompt: "法國的首都是哪一座城市？",
    options: ["巴黎", "柏林", "馬德里", "羅馬"],
    correctIndex: 0
  },
  {
    id: "q063",
    category: "生活",
    prompt: "清洗蔬果時，較基本且安全的做法是什麼？",
    options: ["用流動清水充分沖洗", "只用香水噴一噴", "泡汽油去味", "直接用油漆刷洗"],
    correctIndex: 0
  },
  {
    id: "q064",
    category: "科學",
    prompt: "冰塊放在室溫下融化，主要是因為吸收了什麼？",
    options: ["熱量", "鹽巴", "聲音", "磁力"],
    correctIndex: 0
  },
  {
    id: "q065",
    category: "生物",
    prompt: "鳥類身上的羽毛最常見的功能之一是什麼？",
    options: ["保溫與飛行輔助", "製造電池", "消化石頭", "吸收金屬"],
    correctIndex: 0
  },
  {
    id: "q066",
    category: "歷史",
    prompt: "台灣早期常見的「荷西時期」指荷蘭與哪個歐洲國家曾在台灣活動？",
    options: ["西班牙", "瑞典", "挪威", "希臘"],
    correctIndex: 0
  },
  {
    id: "q067",
    category: "藝術",
    prompt: "水彩畫常利用水分多寡影響什麼效果？",
    options: ["透明度與暈染", "螢幕亮度", "紙張重量必定變十倍", "聲音高低"],
    correctIndex: 0
  },
  {
    id: "q068",
    category: "常識",
    prompt: "使用 ATM 時，輸入密碼較安全的習慣是什麼？",
    options: ["遮住鍵盤避免旁人看到", "大聲念出密碼", "請陌生人代按", "把卡片借給路人"],
    correctIndex: 0
  },
  {
    id: "q069",
    category: "文學",
    prompt: "「詩」和「散文」相比，通常更重視哪種語言特性？",
    options: ["節奏與意象", "只能使用數字", "不能表達情感", "必須沒有標點"],
    correctIndex: 0
  },
  {
    id: "q070",
    category: "地理",
    prompt: "義大利因國土形狀常被形容像什麼？",
    options: ["靴子", "圓球", "方塊", "雨傘"],
    correctIndex: 0
  },
  {
    id: "q071",
    category: "生活",
    prompt: "煎魚時想降低魚皮破裂，較常見的做法是什麼？",
    options: ["鍋熱油足再下鍋，先不要急著翻", "不停加冰塊", "用大火燒到冒黑煙", "把魚泡在糖水裡"],
    correctIndex: 0
  },
  {
    id: "q072",
    category: "科學",
    prompt: "彩虹形成通常和陽光經過水滴時的折射及什麼有關？",
    options: ["色散", "發酵", "燃燒", "結冰成鹽"],
    correctIndex: 0
  },
  {
    id: "q073",
    category: "生物",
    prompt: "人體胃部主要參與哪個過程？",
    options: ["消化食物", "產生陽光", "製造羽毛", "控制地球公轉"],
    correctIndex: 0
  },
  {
    id: "q074",
    category: "歷史",
    prompt: "鄭成功在台灣歷史中最常被連結到哪個事件？",
    options: ["驅逐荷蘭勢力", "發明電燈", "建造艾菲爾鐵塔", "發現南極"],
    correctIndex: 0
  },
  {
    id: "q075",
    category: "藝術",
    prompt: "攝影中的「構圖」主要是在安排什麼？",
    options: ["畫面元素的位置與比例", "相機的重量", "電池品牌", "照片的氣味"],
    correctIndex: 0
  },
  {
    id: "q076",
    category: "常識",
    prompt: "遇到陌生連結要求登入帳號，較安全的做法是什麼？",
    options: ["先確認來源與網址真實性", "立刻輸入所有密碼", "轉給更多朋友試試", "關掉防毒軟體"],
    correctIndex: 0
  },
  {
    id: "q077",
    category: "文學",
    prompt: "「擬人法」是把非人的事物寫得像什麼？",
    options: ["像人一樣有行為或情感", "像數學符號", "像空白紙", "像無法描述的聲音"],
    correctIndex: 0
  },
  {
    id: "q078",
    category: "地理",
    prompt: "撒哈拉沙漠主要位於哪一洲？",
    options: ["非洲", "亞洲", "歐洲", "南美洲"],
    correctIndex: 0
  },
  {
    id: "q079",
    category: "生活",
    prompt: "熬湯時浮在表面的泡沫通常可以怎麼處理？",
    options: ["用湯勺撈除讓湯更清", "加入墨水染色", "放進電腦裡", "用膠水固定"],
    correctIndex: 0
  },
  {
    id: "q080",
    category: "科學",
    prompt: "金屬鍋柄容易燙手，主要因為金屬通常具有良好的什麼性？",
    options: ["導熱性", "甜味", "透明性", "發光性"],
    correctIndex: 0
  },
  {
    id: "q081",
    category: "生物",
    prompt: "人類耳朵主要負責聽覺，也和哪個功能有關？",
    options: ["平衡感", "消化脂肪", "製造血液", "儲存澱粉"],
    correctIndex: 0
  },
  {
    id: "q082",
    category: "歷史",
    prompt: "長城最主要的歷史用途之一是什麼？",
    options: ["防禦與邊防", "種植珊瑚", "製造玻璃", "停放飛機"],
    correctIndex: 0
  },
  {
    id: "q083",
    category: "藝術",
    prompt: "漫畫中的分鏡主要用來安排什麼？",
    options: ["畫面順序與故事節奏", "紙張是否能吃", "墨水溫度", "角色真實身高"],
    correctIndex: 0
  },
  {
    id: "q084",
    category: "常識",
    prompt: "搭乘機車時戴合格安全帽主要是為了保護哪個部位？",
    options: ["頭部", "鞋底", "手錶", "背包"],
    correctIndex: 0
  },
  {
    id: "q085",
    category: "文學",
    prompt: "「主角」在故事中通常指什麼？",
    options: ["最核心的人物或角色", "頁碼數字", "出版日期", "書本重量"],
    correctIndex: 0
  },
  {
    id: "q086",
    category: "地理",
    prompt: "加拿大的官方語言主要包括英語和哪一種語言？",
    options: ["法語", "日語", "阿拉伯語", "韓語"],
    correctIndex: 0
  },
  {
    id: "q087",
    category: "生活",
    prompt: "保存剩菜時，較好的做法是什麼？",
    options: ["盡快冷卻並密封冷藏", "放在陽台曬一整天", "混入生肉汁增加味道", "永遠不蓋蓋子"],
    correctIndex: 0
  },
  {
    id: "q088",
    category: "科學",
    prompt: "槓桿原理中，支點位置會影響什麼？",
    options: ["施力大小與效果", "食物甜度", "紙張顏色", "天氣季節"],
    correctIndex: 0
  },
  {
    id: "q089",
    category: "生物",
    prompt: "蝌蚪長大後通常會變成哪種動物？",
    options: ["青蛙", "蝴蝶", "鯨魚", "麻雀"],
    correctIndex: 0
  },
  {
    id: "q090",
    category: "歷史",
    prompt: "活字印刷相較手抄書，最大的優勢之一是什麼？",
    options: ["能更快複製書籍", "讓書變成石頭", "不能保存文字", "只能印一個字"],
    correctIndex: 0
  },
  {
    id: "q091",
    category: "藝術",
    prompt: "交響樂團通常由哪類表演者組成？",
    options: ["多種樂器演奏者", "只靠觀眾拍手", "全部是廚師", "全部是裁判"],
    correctIndex: 0
  },
  {
    id: "q092",
    category: "常識",
    prompt: "過馬路時較安全的行為是什麼？",
    options: ["看號誌並注意來車", "低頭衝過去", "閉眼聽音樂", "在車道中間停留聊天"],
    correctIndex: 0
  },
  {
    id: "q093",
    category: "文學",
    prompt: "「押韻」常見於詩歌，是指哪些字音產生呼應？",
    options: ["句末或特定位置的音", "所有標點符號", "頁碼", "書皮顏色"],
    correctIndex: 0
  },
  {
    id: "q094",
    category: "地理",
    prompt: "冰島位於哪一個大洋附近？",
    options: ["北大西洋", "印度洋", "南太平洋", "加勒比海"],
    correctIndex: 0
  },
  {
    id: "q095",
    category: "生活",
    prompt: "使用菜刀時，較安全的切菜習慣是什麼？",
    options: ["手指內縮成貓爪狀扶食材", "邊看手機邊切", "刀口對著自己揮動", "把砧板放在腿上"],
    correctIndex: 0
  },
  {
    id: "q096",
    category: "科學",
    prompt: "空氣中的氧氣約占多少比例？",
    options: ["約 21%", "約 1%", "約 80%", "約 100%"],
    correctIndex: 0
  },
  {
    id: "q097",
    category: "生物",
    prompt: "植物的根主要負責吸收水分和什麼？",
    options: ["礦物質", "文字", "聲音", "玻璃"],
    correctIndex: 0
  },
  {
    id: "q098",
    category: "歷史",
    prompt: "農業社會到工業社會的轉變，常伴隨哪種變化？",
    options: ["機械與工廠增加", "人類完全不用工具", "文字消失", "城市全部變成森林"],
    correctIndex: 0
  },
  {
    id: "q099",
    category: "藝術",
    prompt: "戲劇表演中，演員常透過台詞和什麼呈現角色？",
    options: ["肢體動作", "銀行帳號", "電池容量", "天氣預報"],
    correctIndex: 0
  },
  {
    id: "q100",
    category: "常識",
    prompt: "收到可疑包裹或陌生要求付款訊息時，較安全的做法是什麼？",
    options: ["向官方客服或平台查證", "立刻匯款", "公開身分證號碼", "刪掉所有證據再付款"],
    correctIndex: 0
  },
  {
    id: "q101",
    category: "文學",
    prompt: "「序言」通常放在書的哪個位置？",
    options: ["正文前面", "最後一頁背面隨機處", "封底外面", "完全看不見的地方"],
    correctIndex: 0
  },
  {
    id: "q102",
    category: "地理",
    prompt: "馬里亞納海溝以什麼聞名？",
    options: ["海洋深度很深", "是最高山峰", "位於沙漠中央", "完全沒有水"],
    correctIndex: 0
  },
  {
    id: "q103",
    category: "生活",
    prompt: "清理浴室水垢時，使用清潔劑較重要的安全觀念是什麼？",
    options: ["不要任意混合不同清潔劑", "越多種混在一起越好", "一定要密閉空間使用", "先喝一口確認味道"],
    correctIndex: 0
  },
  {
    id: "q104",
    category: "科學",
    prompt: "太陽系中最靠近太陽的行星是哪一顆？",
    options: ["水星", "地球", "木星", "海王星"],
    correctIndex: 0
  },
  {
    id: "q105",
    category: "生物",
    prompt: "蝴蝶的生命週期通常包含哪個階段？",
    options: ["蛹", "石頭", "金屬棒", "玻璃杯"],
    correctIndex: 0
  },
  {
    id: "q106",
    category: "歷史",
    prompt: "古代絲路主要促進了東西方之間的什麼交流？",
    options: ["商品與文化", "月球岩石開採", "海底隧道施工", "電視直播"],
    correctIndex: 0
  },
  {
    id: "q107",
    category: "藝術",
    prompt: "書法主要重視文字書寫中的線條、結構和什麼？",
    options: ["筆勢", "甜度", "重量", "溫度"],
    correctIndex: 0
  },
  {
    id: "q108",
    category: "常識",
    prompt: "使用瓦斯熱水器時，保持通風主要是為了避免什麼風險？",
    options: ["一氧化碳中毒", "螢幕太亮", "水變成冰", "手機沒電"],
    correctIndex: 0
  },
  {
    id: "q109",
    category: "文學",
    prompt: "童話故事常見的開頭「很久很久以前」主要營造什麼感覺？",
    options: ["故事性與時間距離", "精確科學報告", "銀行交易紀錄", "實驗數據表"],
    correctIndex: 0
  },
  {
    id: "q110",
    category: "地理",
    prompt: "地圖上的比例尺主要用來表示什麼？",
    options: ["地圖距離和實際距離的關係", "紙張味道", "城市人口一定值", "海水溫度"],
    correctIndex: 0
  },
  {
    id: "q111",
    category: "生活",
    prompt: "煮麵時水滾後再下麵，通常有助於什麼？",
    options: ["讓麵受熱較均勻", "讓鍋子變透明", "讓水停止導熱", "讓麵變成金屬"],
    correctIndex: 0
  },
  {
    id: "q112",
    category: "科學",
    prompt: "溫度計中的攝氏溫標，水的冰點通常標為幾度？",
    options: ["0 度", "10 度", "50 度", "100 度"],
    correctIndex: 0
  },
  {
    id: "q113",
    category: "生物",
    prompt: "人體心臟主要功能是什麼？",
    options: ["幫助血液循環", "消化纖維", "看見顏色", "儲存記憶卡"],
    correctIndex: 0
  },
  {
    id: "q114",
    category: "歷史",
    prompt: "考古學家研究古物和遺址，主要是為了了解什麼？",
    options: ["過去人類生活", "未來彩票號碼", "外太空天氣", "手機訊號強弱"],
    correctIndex: 0
  },
  {
    id: "q115",
    category: "藝術",
    prompt: "版畫作品常見的特色是什麼？",
    options: ["可透過版材重複印製", "只能用聲音保存", "不能有圖像", "一定是透明的"],
    correctIndex: 0
  },
  {
    id: "q116",
    category: "常識",
    prompt: "家中藥品較適合怎麼保存？",
    options: ["依標示放在兒童不易取得處", "全部混在飲料瓶裡", "放在太陽下曝曬", "去掉標籤方便美觀"],
    correctIndex: 0
  },
  {
    id: "q117",
    category: "文學",
    prompt: "「對話」在小說中常用來呈現角色的什麼？",
    options: ["個性與關係", "鞋子尺寸", "紙張材質", "電腦容量"],
    correctIndex: 0
  },
  {
    id: "q118",
    category: "地理",
    prompt: "季風氣候常受什麼季節性變化影響？",
    options: ["風向", "月亮形狀固定不變", "地圖顏色", "岩石名字"],
    correctIndex: 0
  },
  {
    id: "q119",
    category: "生活",
    prompt: "使用不沾鍋時，較不容易刮傷塗層的工具是什麼？",
    options: ["木鏟或矽膠鏟", "尖銳鐵刷", "美工刀", "釘子"],
    correctIndex: 0
  },
  {
    id: "q120",
    category: "科學",
    prompt: "植物蒸散作用主要和水分從哪裡散失有關？",
    options: ["葉片", "石頭", "玻璃", "金屬"],
    correctIndex: 0
  }
];

const PROMPT_VARIANTS = [
  "",
  "快速判斷：",
  "朋友對戰題：",
  "常識挑戰：",
  "換個角度想：",
  "限時問答：",
  "聚會搶分題：",
  "觀念確認：",
  "知識暖身：",
  "直覺題："
];

export const QUESTION_BANK: Question[] = SEED_QUESTIONS.flatMap((question) =>
  PROMPT_VARIANTS.map((prefix, variantIndex) => {
    const shift = variantIndex % question.options.length;
    return {
      ...question,
      id: variantIndex === 0 ? question.id : `${question.id}-v${variantIndex + 1}`,
      prompt: `${prefix}${question.prompt}`,
      options: rotateOptions(question.options, shift),
      correctIndex: (question.correctIndex - shift + question.options.length) % question.options.length
    };
  })
);

function rotateOptions(options: Question["options"], shift: number): Question["options"] {
  return [
    options[shift % 4],
    options[(shift + 1) % 4],
    options[(shift + 2) % 4],
    options[(shift + 3) % 4]
  ];
}

export function toPublicQuestion(question: Question) {
  return {
    id: question.id,
    category: question.category,
    prompt: question.prompt,
    options: question.options
  };
}

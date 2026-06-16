import type { Question } from "./types.js";

export const QUESTION_BANK: Question[] = [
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
  }
];

export function toPublicQuestion(question: Question) {
  return {
    id: question.id,
    category: question.category,
    prompt: question.prompt,
    options: question.options
  };
}

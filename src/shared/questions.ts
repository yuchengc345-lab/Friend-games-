import type { Question } from "./types.js";

type SeedQuestionData = Omit<Question, "id">;

const SEED_QUESTION_DATA: SeedQuestionData[] = [
  {
    category: "文學",
    prompt: "閱讀現代詩時，若作者反覆使用海潮意象，最可能是在強化哪種文本效果？",
    options: ["營造情緒與主題呼應", "標示精確地理座標", "證明敘事完全客觀", "取消讀者詮釋空間"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "小說採用第一人稱敘事時，讀者最需要注意哪一種理解限制？",
    options: ["敘事者視角可能主觀", "所有事件必定按年代排列", "角色心理不能被呈現", "故事必定沒有衝突"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "「象徵」和一般描述相比，最主要的差異是什麼？",
    options: ["具體事物承載抽象意義", "只能使用白話口語", "必須避免任何意象", "一定等同作者生平"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "判斷一篇議論文論證是否有力，最應先檢查哪個面向？",
    options: ["論點、證據與推論是否相扣", "段落字數是否完全相同", "標點符號是否越多越好", "作者是否只使用成語"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "若古典詩句以秋景襯托離別，這常屬於哪種表現手法？",
    options: ["借景抒情", "倒敘插敘", "科學分類", "條列說明"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "魔幻寫實作品常把不可思議事件放入日常背景，主要產生什麼閱讀效果？",
    options: ["模糊現實與想像界線", "排除社會批判可能", "讓情節必定沒有因果", "只服務自然科學解釋"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "比較兩篇文章的主旨時，最可靠的方法通常是哪一個？",
    options: ["分析核心問題與作者立場", "只比較標題字數", "只看是否使用押韻", "以出版年份直接決定"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "閱讀小說或散文時，「反諷」在文本中常見的特徵是什麼？",
    options: ["表面語意和真正態度有落差", "所有句子都必須押韻", "只能出現在詩歌標題", "完全不需要語境判斷"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "若小說安排伏筆，最主要是為了達成哪種敘事功能？",
    options: ["讓後續情節發展更合理", "使角色名字變得更長", "避免讀者形成期待", "取消故事中的因果關係"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "新詩和近體詩相比，形式上最常見的差異是什麼？",
    options: ["新詩較不受格律限制", "新詩不能使用意象", "近體詩沒有音韻要求", "兩者都必須寫成小說"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "閱讀寓言時，除了情節本身，通常還要理解哪一層意義？",
    options: ["故事背後的寓意或價值判斷", "作者的精確身高", "每個字的筆畫總和", "紙張的製造成本"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "散文中的「白描」較接近哪一種寫作方式？",
    options: ["以簡潔語言直接描寫", "大量堆砌艱深術語", "完全省略具體細節", "只用數學符號推導"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "判斷角色是否為悲劇人物，較需要觀察哪個層面？",
    options: ["性格選擇與命運衝突", "角色服裝顏色固定", "對話是否全是疑問句", "故事場景是否在夏天"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "若文章使用大量排比句，通常會強化哪種語言效果？",
    options: ["節奏感與語勢", "地圖比例尺", "實驗控制變因", "化學反應速率"],
    correctIndex: 0
  },
  {
    category: "文學",
    prompt: "分析文本的時代背景時，最有助於理解哪一類內容？",
    options: ["作品中的價值觀與社會矛盾", "紙張是否容易折疊", "字體大小是否一致", "書名是否含有標點"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "同緯度地區若沿海較內陸溫差小，最主要與哪個地理因素有關？",
    options: ["海洋調節氣溫的能力", "經線一定改變降雨", "地球自轉速度不同", "月球引力只影響內陸"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "判斷一地是否適合發展水力發電，最需要同時考慮哪兩項條件？",
    options: ["河流流量與地形落差", "人口語言與宗教比例", "首都位置與國旗顏色", "港口名稱與街道寬度"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "都市熱島效應通常和哪種土地利用變化關係最密切？",
    options: ["建築與柏油面積增加", "森林覆蓋率大幅上升", "農田灌溉完全停止", "海拔突然變成負值"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "地圖比例尺 1:50000 表示地圖上 1 公分約代表實際多少距離？",
    options: ["500 公尺", "50 公尺", "5 公里", "50 公里"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "季風亞洲夏季常有大量降雨，主要和哪種季節性變化有關？",
    options: ["海陸受熱差異造成風向改變", "地球停止公轉", "洋流全部轉為南北向", "沙漠面積瞬間消失"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "板塊聚合邊界附近較常出現火山與地震，主要原因是什麼？",
    options: ["板塊擠壓或隱沒造成能量累積", "所有岩石都變成液態水", "大氣壓力完全消失", "緯度固定在赤道"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "人口金字塔底部明顯變窄，通常可能反映哪種人口現象？",
    options: ["出生率下降", "死亡率必定為零", "國土面積增加", "降雨量突然上升"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "若一地位於副熱帶高壓帶控制區，常見的氣候特色是什麼？",
    options: ["空氣下沉而較乾燥", "終年極地暴風雪", "每日固定午後結冰", "完全沒有日照"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "河川下游常形成三角洲，主要與哪個作用最有關？",
    options: ["流速變慢後沉積物堆積", "地球磁場排斥海水", "風向固定吹向山頂", "岩漿直接凝固成沙"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "全球化使跨國企業分散生產基地，最常利用哪種地理差異？",
    options: ["勞力、資源與市場區位", "星座與潮汐名稱", "國旗顏色與首都字數", "山脈高度與姓氏分布"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "判讀等高線地形圖時，等高線越密通常表示什麼？",
    options: ["坡度越陡", "氣溫越高", "人口越密集", "河水鹽度越低"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "寒暖流交會海域常成為重要漁場，主要原因是什麼？",
    options: ["營養鹽與浮游生物較豐富", "海水完全靜止不動", "魚類只受經度控制", "海底必定沒有地形"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "若城市向外擴張造成通勤距離增加，這通常屬於哪種都市問題？",
    options: ["都市蔓延", "冰川侵蝕", "火山噴發", "雨林演替"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "以經緯度定位時，緯度主要用來表示相對於哪條線的南北位置？",
    options: ["赤道", "本初子午線", "國際換日線", "北回歸線"],
    correctIndex: 0
  },
  {
    category: "地理",
    prompt: "乾燥地區日夜溫差大的常見原因是什麼？",
    options: ["水氣少，保溫能力弱", "海拔必定低於海平面", "太陽只在夜間照射", "地表完全由冰覆蓋"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "使用信用卡分期時，判斷是否划算最應比較哪個因素？",
    options: ["總付款與利息成本", "卡片顏色是否好看", "帳單紙張厚度", "商店音樂速度"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "網路新聞標題情緒強烈時，較理性的第一步是什麼？",
    options: ["查核來源與多方證據", "立刻轉傳到所有群組", "只看留言數決定真偽", "用字體大小判斷可信度"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "冷氣設定溫度過低會增加耗電，主要牽涉哪個物理概念？",
    options: ["維持較大溫差需要更多能量", "電流會變成聲波", "濕度一定降到零", "空氣分子停止運動"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "保存熟食時先分裝成小份再冷藏，較能降低哪種風險？",
    options: ["中心溫度下降太慢導致細菌繁殖", "食物重量永久增加", "冰箱內壓力變成真空", "食物分子失去元素"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "挑選網購商品時，哪種資訊最能降低被誤導的機率？",
    options: ["規格、退貨條件與多則可信評價", "廣告標語越誇張越可靠", "只看最低價格不看店家", "圖片越亮代表品質越高"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "運動後補充水分時，若大量流汗，除了水也可能需要注意什麼？",
    options: ["電解質平衡", "紙張纖維方向", "螢幕刷新率", "鞋帶顏色深淺"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "家庭用電若同一插座接太多高功率電器，主要風險是什麼？",
    options: ["電流過大造成過熱", "電壓自動變成零", "燈泡全部變藍", "插頭重量改變電費"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "閱讀食品營養標示時，想比較含糖量最應先確認哪個基準？",
    options: ["每份或每 100 公克的單位", "包裝圖案是否可愛", "條碼最後一位數", "品牌名稱筆畫"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "若想改善房間濕氣過重，最合理的判斷是先了解哪個因素？",
    options: ["通風、溫差與水氣來源", "牆壁顏色是否一致", "家具高度是否相同", "門把形狀是否圓形"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "遇到投資訊息保證高報酬且低風險，最應警覺哪個問題？",
    options: ["報酬與風險描述不合理", "訊息文字太短", "圖片沒有使用紅色", "傳送時間不是整點"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "選擇交通方式時，若要估算碳排放，最相關的因素是哪一組？",
    options: ["距離、載具能源與乘載人數", "座椅顏色與車窗大小", "司機姓名與站牌字體", "乘客生日與票價尾數"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "家用清潔劑標示不可混用，常是因為混合後可能產生什麼？",
    options: ["有害氣體或劇烈反應", "永久低溫環境", "可飲用糖水", "無限再生清潔劑"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "安排考前複習時，間隔練習比一次死背更有效，主要因為什麼？",
    options: ["有助長期記憶鞏固", "會讓題目自動變少", "能取消睡眠需求", "可以避免任何錯誤"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "看民調結果時，除了百分比，還應注意哪個統計資訊？",
    options: ["樣本數與抽樣方式", "問卷紙張材質", "圖表使用幾種顏色", "發布者的星座"],
    correctIndex: 0
  },
  {
    category: "生活",
    prompt: "使用公共 Wi-Fi 登入重要帳號時，較安全的習慣是什麼？",
    options: ["確認連線安全並避免輸入敏感資料", "關閉所有驗證方式", "把密碼傳給店員備份", "只看網路名稱是否有趣"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "高山上水的沸點低於 100°C，最主要原因是什麼？",
    options: ["大氣壓力較低", "水分子質量變小", "重力方向改變", "氧氣比例必定為零"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "設計實驗時只改變一個變因，主要是為了判斷什麼？",
    options: ["該變因與結果的因果關係", "實驗器材是否昂貴", "紀錄表格是否漂亮", "研究者是否能背公式"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "物體作等速直線運動時，若合力為零，符合哪個物理觀念？",
    options: ["慣性與牛頓第一定律", "酸鹼中和反應", "遺傳分離律", "人口轉型模型"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "酸鹼中和反應中，酸與鹼反應後通常會形成水和哪類物質？",
    options: ["鹽類", "蛋白質", "星雲", "染色體"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "光從空氣斜射入水中會改變方向，主要是因為哪種現象？",
    options: ["折射", "發酵", "氧化還原", "板塊隱沒"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "密閉容器中氣體溫度升高時，分子平均動能通常如何變化？",
    options: ["增加", "完全不變", "變成負值", "只和容器顏色有關"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "化學反應速率受溫度影響，較高溫通常會造成什麼結果？",
    options: ["粒子有效碰撞機率增加", "原子序必定改變", "元素種類自動增加", "反應物全部消失為真空"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "在封閉系統中討論能量守恆定律時，核心意思是什麼？",
    options: ["能量可轉換但總量守恆", "能量只能由金屬產生", "能量會在夜晚消失", "能量只存在生物體內"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "地震波中的 P 波和 S 波到達時間差，可用來推估什麼？",
    options: ["震央距離", "雲層高度", "海水鹽度", "植物年齡"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "金屬導電性佳，主要和金屬內部哪種粒子較容易移動有關？",
    options: ["自由電子", "中子星碎片", "葉綠體", "水蒸氣泡"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "若聲音頻率增加，人耳通常會感覺哪個特性提高？",
    options: ["音高", "音量必定降低", "音色必定消失", "傳播介質變成真空"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "氧化還原反應中，失去電子的物質稱為發生了什麼？",
    options: ["氧化", "凝結", "沉積", "演替"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "同質量物體從同高度落下，忽略空氣阻力時到地速度主要取決於什麼？",
    options: ["重力加速度與高度", "物體顏色", "物體名稱筆畫", "觀察者語言"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "溫室氣體吸收地表長波輻射，主要會加強哪種效應？",
    options: ["溫室效應", "光合作用", "潮汐鎖定", "火成岩結晶"],
    correctIndex: 0
  },
  {
    category: "科學",
    prompt: "溶液濃度相同時，加入催化劑最主要改變的是什麼？",
    options: ["降低反應活化能", "改變元素原子序", "增加反應物總質量", "使產物必定不可逆"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "孟德爾遺傳中，等位基因分離主要發生在形成哪種細胞的過程？",
    options: ["配子", "紅血球", "神經膠細胞", "表皮角質層"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "自然選擇使某性狀在族群中增加，前提通常是什麼？",
    options: ["該性狀可遺傳且影響適應", "個體主動決定基因序列", "所有突變都必定有利", "環境永遠完全不變"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "粒線體常被稱為細胞能量工廠，主要因為它參與哪個過程？",
    options: ["細胞呼吸產生 ATP", "儲存遺傳密碼於細胞壁", "製造所有抗體", "控制光的折射"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "疫苗能降低感染後重症風險，主要是因為它促進哪種生理反應？",
    options: ["免疫系統形成記憶", "紅血球變成白血球", "骨骼立即增長", "胃酸完全中和病毒"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "在分析生態系能量流動時，生產者最主要的角色是什麼？",
    options: ["將無機物與能量轉為有機物", "分解所有岩石", "只捕食頂級掠食者", "使能量在食物鏈中循環不散失"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "DNA 複製需要互補配對，A 在 DNA 中通常會和哪個鹼基配對？",
    options: ["胸腺嘧啶 T", "尿嘧啶 U", "鳥嘌呤 G", "胞嘧啶 C"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "植物氣孔開閉會直接影響蒸散作用與哪種氣體交換？",
    options: ["二氧化碳進入葉片", "氮氣轉為葡萄糖", "氧氣變成礦物質", "水分直接變成蛋白質"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "人體血糖過高時，胰島素的主要作用是什麼？",
    options: ["促進細胞吸收或儲存葡萄糖", "提高血液含氧量", "分解骨骼中的鈣", "讓神經衝動停止傳遞"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "族群瓶頸效應通常會造成哪種遺傳結果？",
    options: ["遺傳多樣性下降", "所有個體基因完全相同且完美", "突變率永久為零", "食物網層級增加"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "酵素具有專一性，主要和哪個結構特徵有關？",
    options: ["活性部位形狀與受質匹配", "細胞核數量越多越好", "染色體必須是圓形", "酵素只能在真空中作用"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "抗生素不適合用來治療一般病毒感染，主要原因是什麼？",
    options: ["抗生素多針對細菌結構或代謝", "病毒沒有任何遺傳物質", "抗生素只影響植物", "病毒一定比細菌大很多"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "若某湖泊優養化，最可能先出現哪種生態變化？",
    options: ["藻類大量繁殖並耗氧", "水中氧氣永久增加", "所有魚類立刻演化成兩棲類", "沉積物完全消失"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "神經元傳遞訊息時，突觸間常利用哪類物質傳遞訊號？",
    options: ["神經傳導物質", "葉綠素", "纖維素", "血紅素晶體"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "光合作用的光反應主要發生在葉綠體中的哪個構造？",
    options: ["類囊體膜", "細胞壁外側", "粒線體基質", "細胞核仁"],
    correctIndex: 0
  },
  {
    category: "生物",
    prompt: "同源器官可作為演化證據，主要因為它們顯示什麼？",
    options: ["可能來自共同祖先", "功能必定完全相同", "所有物種沒有差異", "生物不會適應環境"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "工業革命早期在英國發展，與哪組條件最有關？",
    options: ["資本、煤鐵資源與市場", "熱帶雨林與極夜現象", "游牧制度與冰河覆蓋", "完全沒有海外貿易"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "法國大革命提出自由、平等、博愛，主要挑戰了哪種政治秩序？",
    options: ["君主專制與等級特權", "現代民主普選制度", "工廠流水線制度", "冷戰兩極格局"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "羅馬法對後世歐洲影響深遠，主要體現在什麼層面？",
    options: ["法律制度與私法觀念", "紙幣防偽技術", "蒸汽機效率", "網際網路協定"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "大航海時代促成全球貿易網絡形成，也帶來哪種重大影響？",
    options: ["殖民擴張與物種交流", "所有帝國立即瓦解", "農業完全消失", "城市人口全部遷往南極"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "從政治與社會流動角度看，中國科舉制度的長期影響之一是什麼？",
    options: ["提供以考試選拔官員的途徑", "取消文字書寫需求", "使商業貿易完全停止", "讓所有人世襲官職"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "明治維新推動日本近代化，常見措施包括哪一項？",
    options: ["引進西式制度與工業技術", "完全恢復封建鎖國", "廢除所有學校", "禁止鐵路與工廠"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "冷戰期間美蘇對立被稱為冷戰，主要因為什麼？",
    options: ["雙方未直接爆發全面熱戰", "地球平均氣溫下降", "戰爭只在南極進行", "軍事科技完全停止"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "農業革命使人類社會產生定居聚落，最直接的原因是什麼？",
    options: ["食物生產較穩定", "所有野生動物消失", "語言完全統一", "海平面永遠不變"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "宗教改革對歐洲社會的影響之一，是促使哪個領域出現變化？",
    options: ["教會權威與政治關係", "板塊邊界位置", "植物光合作用", "化學元素週期表"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "第一次世界大戰後成立國際聯盟，主要目標是什麼？",
    options: ["維持和平與集體安全", "推動所有國家取消文字", "統一全球貨幣與語言", "專門管理火山噴發"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "絲路的歷史意義不只在貿易，還包括哪一項？",
    options: ["宗教、技術與文化交流", "全球網路即時直播", "南極資源開採", "所有民族停止遷徙"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "啟蒙運動強調理性與權利，對近代政治思想有何影響？",
    options: ["推動憲政與人民主權觀念", "恢復神權絕對統治", "否定所有教育制度", "消除社會改革需求"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "二戰後去殖民化浪潮興起，主要與哪種歷史背景有關？",
    options: ["殖民帝國衰弱與民族自決", "全球人口完全停止成長", "工業化在歐洲消失", "海上交通無法運作"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "文藝復興時期重視人文主義，較強調哪種觀念？",
    options: ["人的價值與現世生活", "所有知識只能靠占卜", "完全否定古典文化", "禁止藝術與科學研究"],
    correctIndex: 0
  },
  {
    category: "歷史",
    prompt: "台灣日治時期現代化建設常被討論，較典型的項目是什麼？",
    options: ["鐵路、衛生與教育制度", "火星殖民與太空港", "封閉所有港口貿易", "取消近代行政制度"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "印象派繪畫重視光影瞬間變化，常使用哪種視覺策略？",
    options: ["鬆散筆觸與色彩並置", "完全不用顏色", "只畫精確工程剖面", "禁止戶外觀察"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "文藝復興繪畫發展線性透視，主要是為了表現什麼？",
    options: ["空間深度與比例", "音樂節拍速度", "紙張酸鹼值", "演員台詞長度"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "巴洛克藝術常給人強烈戲劇感，通常和哪種特色有關？",
    options: ["動態構圖與明暗對比", "完全平面且無光影", "只使用單一符號", "排除宗教與政治題材"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "音樂中的和聲進行主要影響聽者對哪個層面的感受？",
    options: ["張力、穩定與情緒走向", "畫布纖維粗細", "建築樓層高度", "鏡頭焦距長短"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "電影剪接中的蒙太奇常用來達成哪種效果？",
    options: ["透過影像組合創造意義", "使鏡頭永遠不切換", "取消觀眾推論能力", "只顯示演員姓名"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "平面設計中的留白通常不是空洞，而是用來強化什麼？",
    options: ["視覺焦點與閱讀層次", "印刷機重量", "紙張甜度", "顏料蒸發速度"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "現代舞相較古典芭蕾，常更強調哪種表演取向？",
    options: ["身體自由與個人表達", "完全固定足尖技巧", "只能重演宮廷禮儀", "禁止即興與地板動作"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "書法中的筆勢與結構，主要影響作品的哪種審美感受？",
    options: ["節奏、力量與空間平衡", "化學反應速率", "地震波速度", "血糖濃度"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "攝影使用淺景深時，最常見的視覺效果是什麼？",
    options: ["主體清楚而背景模糊", "所有距離都同樣銳利", "照片必定變成黑白", "快門速度固定為一秒"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "建築中的形式追隨功能，主要強調哪種設計觀念？",
    options: ["外觀應回應使用需求", "裝飾越多功能越強", "空間不能被人使用", "材料選擇與功能無關"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "版畫能重複印製多件作品，關鍵在於哪個製作程序？",
    options: ["先製作可轉印的版材", "每次都完全徒手重畫", "只依靠觀眾記憶", "用聲音代替圖像"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "在戲劇演出分析中，舞台調度主要安排什麼？",
    options: ["演員位置、移動與視覺焦點", "觀眾的身分證號碼", "票券紙張厚度", "劇場外的天氣"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "立體派繪畫打破單一視角，主要試圖呈現什麼？",
    options: ["多角度觀察的形體關係", "完全照相式再現", "只記錄自然光譜", "取消所有幾何形狀"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "音樂中的節奏切分常造成哪種聽覺感受？",
    options: ["重音位置產生變化與律動", "音高全部消失", "樂器無法合奏", "旋律必定變慢"],
    correctIndex: 0
  },
  {
    category: "藝術",
    prompt: "公共藝術設置在城市空間時，除了美感還常考慮什麼？",
    options: ["場所脈絡與公眾互動", "只服務私人收藏", "禁止任何社會意義", "必須完全看不見"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "若網路資料缺乏來源卻大量使用絕對語氣，最合理的判斷是什麼？",
    options: ["需要進一步查證可信度", "一定比學術資料可靠", "可直接作為唯一證據", "代表內容永遠不會錯"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "民主社會中媒體識讀能力重要，主要是因為公民需要做什麼？",
    options: ["分辨資訊品質並形成判斷", "只接收單一立場訊息", "避免理解公共議題", "以轉發速度取代理性"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "判斷一項政策是否有效，較合理的方式是比較什麼？",
    options: ["目標、成本、證據與副作用", "口號是否押韻", "發布者穿著顏色", "新聞標題長度"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "在討論公共議題時，區分事實與意見的主要目的為何？",
    options: ["避免把價值判斷誤當客觀證據", "讓所有人不能表達立場", "使資料永遠不需查證", "取消邏輯推理需求"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "若圖表只截取縱軸一小段，可能造成哪種判讀風險？",
    options: ["視覺上誇大差異", "資料自動變成偽造", "樣本數必定增加", "橫軸單位完全消失"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "面對看似相關的兩個現象，為什麼不能立刻判定因果？",
    options: ["可能存在第三變因或偶然相關", "相關係數永遠等於零", "所有統計都不需要樣本", "時間順序必定不存在"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "若一段論證攻擊發言者人格而非內容，通常屬於哪種問題？",
    options: ["人身攻擊謬誤", "有效控制變因", "嚴謹歸納推理", "中立資料視覺化"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "選擇資料來源時，哪一項最能提升可信度？",
    options: ["來源透明且可交叉驗證", "標題使用最多驚嘆號", "圖片解析度一定最高", "留言區最熱鬧"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "若研究只有極少樣本卻宣稱適用所有人，主要問題是什麼？",
    options: ["樣本代表性不足", "百分比不能計算", "研究必定沒有任何變因", "文字敘述太簡短"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "理解國際組織時，聯合國最核心的成立目的之一是什麼？",
    options: ["促進和平與國際合作", "管理所有私人企業", "決定每國日常菜單", "取消各國法律制度"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "若一則廣告只呈現成功案例而不提失敗案例，可能有哪種偏誤？",
    options: ["倖存者偏差", "完全隨機抽樣", "控制組設計完善", "雙盲實驗完成"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "判斷網路帳號是否可能是假帳號，可觀察哪種線索？",
    options: ["發布模式、互動品質與來源一致性", "頭像是否使用藍色", "帳號名稱是否押韻", "留言字數是否固定"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "若一個選擇有機會成本，代表做出選擇時放棄了什麼？",
    options: ["下一個最佳替代方案的價值", "所有未來選項的存在", "貨幣的基本功能", "資料驗證的必要性"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "在團隊討論中避免從眾偏誤，較有效的做法是什麼？",
    options: ["鼓勵先獨立思考再交換理由", "讓最先發言者決定全部答案", "禁止提出反例", "只統計聲音最大的人"],
    correctIndex: 0
  },
  {
    category: "常識",
    prompt: "當資料呈現百分比成長時，還需要知道原始基數，主要因為什麼？",
    options: ["小基數可能讓成長率看似驚人", "百分比不能描述變化", "基數越小資料越完整", "所有百分比都代表因果"],
    correctIndex: 0
  }
];

const SEED_QUESTIONS: Question[] = SEED_QUESTION_DATA.map((question, index) => ({
  id: `q${String(index + 1).padStart(3, "0")}`,
  ...question
}));

const PROMPT_VARIANTS = [
  "",
  "概念判斷：",
  "高中挑戰：",
  "跨科思考：",
  "限時推理：",
  "觀念比較：",
  "知識競賽題：",
  "情境分析：",
  "快速判讀：",
  "素養問答："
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

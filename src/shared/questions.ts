import type { Question } from "./types.js";

export const QUESTION_BANK: Question[] = [
  {
    id: "q001",
    prompt: "煮飯時如果米飯太硬，最合理的補救方式是什麼？",
    options: ["直接加冷油拌勻", "加少量熱水再悶一下", "馬上放進冰箱", "撒鹽再大火炒"],
    correctIndex: 1
  },
  {
    id: "q002",
    prompt: "切洋蔥容易流淚，哪個做法最可能減少刺激？",
    options: ["先冷藏洋蔥再切", "切前灑糖", "用熱水泡整顆洋蔥一小時", "邊切邊加醬油"],
    correctIndex: 0
  },
  {
    id: "q003",
    prompt: "衣服沾到油漬後，清洗前通常可以先做什麼？",
    options: ["先用洗碗精局部處理", "先用吹風機加熱", "先用蠟筆塗滿", "直接用墨水覆蓋"],
    correctIndex: 0
  },
  {
    id: "q004",
    prompt: "手機掉水後第一時間比較適合怎麼做？",
    options: ["立刻充電測試", "關機並擦乾外部", "用微波爐加熱", "用力甩到完全沒聲音"],
    correctIndex: 1
  },
  {
    id: "q005",
    prompt: "冰箱要維持冷藏效率，哪個習慣較好？",
    options: ["熱湯直接整鍋放入", "門長時間開著整理", "食物放涼後再冷藏", "把出風口全部塞滿"],
    correctIndex: 2
  },
  {
    id: "q006",
    prompt: "白醋常被用於居家清潔，主要是因為它偏什麼性質？",
    options: ["酸性", "強鹼性", "金屬性", "磁性"],
    correctIndex: 0
  },
  {
    id: "q007",
    prompt: "哪種做法比較能避免延長線過熱？",
    options: ["串接多條延長線", "同時插滿高功率電器", "選用合格延長線並避免超載", "用布蓋住插座保暖"],
    correctIndex: 2
  },
  {
    id: "q008",
    prompt: "煎蛋時想降低沾鍋機率，通常應該先確認什麼？",
    options: ["鍋子夠熱且有適量油", "蛋殼顏色夠深", "瓦斯開到最大直到冒黑煙", "蛋液加大量冰塊"],
    correctIndex: 0
  },
  {
    id: "q009",
    prompt: "洗衣時深色衣物第一次清洗，較建議怎麼處理？",
    options: ["和白衣一起高溫洗", "分開清洗避免染色", "加入漂白水固定顏色", "洗完直接曝曬三天"],
    correctIndex: 1
  },
  {
    id: "q010",
    prompt: "想讓香蕉放慢成熟速度，哪個方法較常見？",
    options: ["放在高溫車內", "和蘋果密封在一起", "分開保存並避免悶熱", "泡在鹽水裡"],
    correctIndex: 2
  },
  {
    id: "q011",
    prompt: "玻璃杯倒入熱水前先用溫水預熱，主要是為了降低什麼風險？",
    options: ["顏色變深", "熱脹冷縮造成破裂", "水變甜", "杯子變重"],
    correctIndex: 1
  },
  {
    id: "q012",
    prompt: "砧板處理生肉後，較安全的做法是什麼？",
    options: ["直接切水果", "只用乾布擦一下", "清洗消毒後再使用", "放到沙發上風乾"],
    correctIndex: 2
  },
  {
    id: "q013",
    prompt: "以下哪一種保存方式較能減少茶葉受潮？",
    options: ["密封並放在乾燥陰涼處", "打開袋口放流理台", "每天噴水保持香氣", "靠近熱水壺蒸氣"],
    correctIndex: 0
  },
  {
    id: "q014",
    prompt: "清理鍵盤灰塵時，較適合使用哪種方式？",
    options: ["倒水沖洗一般鍵盤", "使用吹球或軟刷清理", "用菜刀刮按鍵", "撒麵粉吸附"],
    correctIndex: 1
  },
  {
    id: "q015",
    prompt: "哪個做法比較能降低食物交叉污染？",
    options: ["生熟食分開處理", "同一把刀連切全部食材", "生肉汁倒回熟食", "手不洗直接備餐"],
    correctIndex: 0
  },
  {
    id: "q016",
    prompt: "外出前檢查瓦斯爐，最重要的是確認什麼？",
    options: ["爐台顏色", "旋鈕與火源都已關閉", "旁邊有沒有放裝飾品", "鍋蓋是否擺正"],
    correctIndex: 1
  }
];

export function toPublicQuestion(question: Question) {
  return {
    id: question.id,
    prompt: question.prompt,
    options: question.options
  };
}

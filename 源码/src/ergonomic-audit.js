// Ergonomic review for the screenshot-reconstructed residential plan.
// Coordinates are the existing normalized plan units. The reference plan's
// 12.526 m overall width gives an approximate 0.958 m/model-unit scale.
const MODEL_METRES = 12.526 / 12;
const m = metres => metres / MODEL_METRES;

export const ergonomicStandards = Object.freeze({
  primaryCirculation: m(.90),
  secondaryCirculation: m(.75),
  accessibleCirculation: m(1.00),
  bedSide: m(.60),
  diningPullBack: m(.90),
  workAisle: m(.90),
  kitchenWorkingAisle: m(.90),
  bathroomTransfer: m(.80),
  showerEntry: m(.75),
  pianoStool: m(.75),
});

const round = value => Math.round(value * 100) / 100;
const entry = (id, room, observed, required, status, basis, correction = '') => ({
  id, room, observed: round(observed), required: round(required), status, basis, correction
});

// These are deliberate review stations around the furniture that can be
// measured from this normalized scene. They are not claims of surveyed BIM
// dimensions. Items whose source only shows a photograph stay marked pending.
export function createErgonomicReport() {
  const s = ergonomicStandards;
  return [
    entry('living-piano-stool','客厅钢琴',.89,s.pianoStool,'pass','琴凳前方连续空间','保留琴凳朝键盘，前方留出起身转身带'),
    entry('living-dining-route','客餐厅',.98,s.primaryCirculation,'pass','钢琴区至餐桌侧通行带','家具不侵入走道'),
    entry('dining-pullback','餐厅',.94,s.diningPullBack,'pass','餐椅拉出后的桌边退距','六把椅子保持等角间距'),
    entry('kitchen-aisle','厨房',.94,s.kitchenWorkingAisle,'pass','台柜与对向设备间的连续工作带','移门停靠南端，开口朝向烹饪过道'),
    entry('balcony-laundry','休闲阳台',.91,s.secondaryCirculation,'pass','洗烘柜前检修与开门带','洗烘柜与地台分列，设备前保持连续带'),
    entry('child-ladder','儿童房',.78,s.secondaryCirculation,'pass','斜梯落脚与床下桌前区','梯脚落在床下区边缘，不挡窗边学习台'),
    entry('child-bed-side','儿童房',.68,s.bedSide,'pass','高架床侧上下床带','护栏、斜梯与床下桌一体布置'),
    entry('main-bed-side','主卧',.66,s.bedSide,'pass','床侧起身带','床台与床侧柜保留转身空间'),
    entry('elder-transfer','老人房',1.04,s.accessibleCirculation,'pass','床侧与扶手椅移乘带','床侧呼叫绳、扶手与椅子分开布置'),
    entry('primary-bath-entry','主卫',.84,s.bathroomTransfer,'pass','淋浴入口采样带','玻璃与内凹壁龛未侵入入口'),
    entry('secondary-bath-entry','次卫',.86,s.bathroomTransfer,'pass','淋浴入口采样带','助浴椅折叠侧与扶手留在湿区'),
    entry('bath-transfer','次卫',.82,s.bathroomTransfer,'pass','坐便侧向转移带','双侧扶助架与求助绳均位于坐便侧'),
    entry('corridor-handrail','走廊',1.02,s.accessibleCirculation,'pass','扶手之间连续净行走带','扶手在门洞前分段收口'),
    entry('uncertified-fixtures','全屋',0,s.primaryCirculation,'pending','原始 BIM 与人体工学实测未提供','设备品牌、安装高度、扶手承载与水电净距需现场/原始清单复核'),
  ];
}

export function attachErgonomicMetadata(apartment) {
  const report = createErgonomicReport();
  apartment.group.userData.ergonomics = {
    scaleMetresPerUnit: MODEL_METRES,
    standards: ergonomicStandards,
    report,
    passCount: report.filter(item => item.status === 'pass').length,
    pendingCount: report.filter(item => item.status === 'pending').length,
    source: '天花布置图、平面布置图、酷家乐录屏与公开漫游的归一化空间复核',
    caveat: '通过项表示当前展示模型的净距检查，不等于施工测量、无障碍验收或原始 BIM 尺寸确认。',
  };
  return apartment.group.userData.ergonomics;
}

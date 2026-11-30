const STORAGE_KEY = 'bloom-station-locale';
const SUPPORTED = ['zh-CN', 'ko', 'ja'];

const catalog = {
  'zh-CN': {
    localeLabel: '中文',
    wordmarkHome: '花间慢行首页',
    viewNav: '场景视角',
    overview: '全景', plan: '户型', ceiling: '天花', station: '车站', about: '设计说明',
    fullscreen: '进入全屏大屏', localeSwitch: '切换语言',
    experience: '樱花车站三维场景', sceneHost: '可旋转、平移和缩放的三维微缩场景', rooms: '住宅房间',
    title1: '樱花', title2: '树下', title3: '等一班车',
    poem1: '首尔的风，把春天吹到站前。', poem2: '愿你走过的每一步，都落在花', poem3: '开的回声里。',
    ticketClaim: '领取花季车票', loading: '一树花开，稍等片刻',
    captionOverview: '花间全景', modelNote: '住宅截图复原 · 顶面细化',
    lighting: '光照模式', day: '晴日', sunset: '晚霞', night: '花夜',
    music: '背景音乐', play: '播放', pause: '暂停', playMusic: '播放背景音乐', pauseMusic: '暂停背景音乐', musicSettings: '音乐设置', mute: '静音', unmute: '取消静音', volume: '音乐音量', musicNote: '缩放、落花与撕票，都会应拍轻响。',
    hint: '拖动旋转 · 点车或房间控制绕行 · 轻触树冠落花', tour: '环游', tourSpeed: '环游倍速', tourSpeedChoose: '环游倍速选择', reset: '重置', zoom: '缩放', zoomIn: '放大', zoomOut: '缩小', petals: '落花', petalsOn: '开启或暂停落花', help: '操作指南',
    posterClose: '收起海报并返回车站', posterView: '海报画面，放大后可滚动查看细节', posterImageAlt: '宫脇咲良樱色应援海报', posterExhibit: '候车亭 · 宫脇咲良应援展', posterZoom: '放大原图', posterFit: '适合屏幕', prevPoster: '上一张海报', nextPoster: '下一张海报', pagination: '海报翻页', readingPaused: '阅读时，海报轮播已暂停',
    aboutClose: '关闭设计说明',
    errorStart: '三维场景暂时未能启动', errorStartDetail: '请使用支持 WebGL 2 的 Chrome、Edge 或夸克浏览器，并开启图形加速。',
    statusDefault: '拖动旋转 · 滚轮缩放 · 轻触树冠落花', statusPlan: '户型查看 · 点击房间名称走近 · 可自由旋转', statusCeiling: '顶面细化 · 连续周边下吊与中间平顶 · 可拖动放大查看', statusStation: '车站近景 · 点击海报阅读 · 轻触花冠落花',
    tourPaused: '环游已暂停', tourSpeedValue: '环游速度 {speed}', tourStarted: '镜头开始环游 · {speed}', tourStopped: '已暂停环游', petalsPaused: '落花已暂停', petalsPlaying: '落花轻轻飘动',
    posterReading: '读一封花季来信', sculpture: '点亮应援雕塑', treeTouch: '轻触，让花瓣落下', busRunning: '观光巴士正在绕行', busStopped: '观光巴士停车，再点继续',
    importStatus: '正在本机解析模型…', importLoaded: '已载入 {name}。仅在本机读取，按场景范围等比适配。', importFailed: '导入未成功：{error}', restoreModel: '已恢复住宅顶面细化版。', poster1Title: '宫脇咲良 · 樱色来信', poster1Copy: '樱粉与浅蓝围成相框。沿着彩带与星贴，读这张为宫脇咲良准备的应援主视觉。', poster2Title: '花季应援现场', poster2Copy: '柔和的花色与轻盈排版，记录一场属于樱花季的应援片刻。', poster3Title: '樱花站手册', poster3Copy: '从站牌、花束到票券，沿着细节读出一站春日旅程。', poster4Title: '春日收藏', poster4Copy: '把喜欢的颜色和花瓣收进一张小小的纪念海报。', poster5Title: '应援清单', poster5Copy: '从甜点的插画往下读，小卡与手作纸品在方格里排开。', poster6Title: '一起走花路', poster6Copy: '在下一树花开时抵达，把每一步都留给温柔的春风。',
  },
  ko: {
    localeLabel: '한국어', wordmarkHome: '꽃 사이를 천천히, 홈', viewNav: '장면 보기', overview: '전체', plan: '평면', ceiling: '천장', station: '정류장', about: '디자인 설명', fullscreen: '전체 화면으로 보기', experience: '벚꽃 정류장 3D 장면', sceneHost: '회전·이동·확대할 수 있는 미니어처 3D 장면', rooms: '주거 공간',
    title1: '벚꽃', title2: '나무 아래', title3: '버스를 기다리며', poem1: '서울의 바람이 봄을 정류장 앞까지 데려와요.', poem2: '당신의 모든 걸음이 꽃길의', poem3: '잔향으로 남기를.', ticketClaim: '봄의 승차권 받기', loading: '한 그루의 꽃이 피는 동안 잠시만 기다려 주세요', captionOverview: '꽃 사이의 전경', modelNote: '주택 스크린샷 복원 · 천장 디테일', lighting: '조명 모드', day: '맑은 날', sunset: '노을', night: '벚꽃 밤', music: '배경 음악', play: '재생', pause: '일시정지', playMusic: '배경 음악 재생', pauseMusic: '배경 음악 일시정지', musicSettings: '음악 설정', mute: '음소거', unmute: '음소거 해제', volume: '음악 볼륨', musicNote: '확대, 꽃잎, 티켓 찢기가 박자에 맞춰 작은 소리를 냅니다.', hint: '드래그 회전 · 버스나 방을 눌러 순환 · 나무관을 살짝 눌러 꽃잎', tour: '순환', tourSpeed: '순환 속도', tourSpeedChoose: '순환 속도 선택', reset: '초기화', zoom: '확대', zoomIn: '확대하기', zoomOut: '축소하기', petals: '꽃잎', petalsOn: '꽃잎 켜기 또는 일시정지', help: '사용 안내', posterClose: '포스터를 닫고 정류장으로 돌아가기', posterView: '포스터 화면. 확대 후 세부를 스크롤할 수 있습니다.', posterImageAlt: '미야와키 사쿠라 벚꽃 응원 포스터', posterExhibit: '대기소 · 사쿠라 응원 전시', posterZoom: '원본 확대', posterFit: '화면에 맞추기', prevPoster: '이전 포스터', nextPoster: '다음 포스터', pagination: '포스터 넘기기', readingPaused: '읽는 동안 포스터 전환이 일시정지됩니다.', aboutClose: '디자인 설명 닫기', errorStart: '3D 장면을 시작하지 못했습니다', errorStartDetail: 'WebGL 2를 지원하는 Chrome, Edge 또는 Quark 브라우저에서 그래픽 가속을 켜 주세요.', statusDefault: '드래그 회전 · 휠 확대 · 나무관을 살짝 눌러 꽃잎', statusPlan: '평면 보기 · 방 이름을 눌러 가까이 보기 · 자유 회전', statusCeiling: '천장 디테일 · 연속 간접 천장과 중앙 평천장 · 드래그해 확대', statusStation: '정류장 근경 · 포스터를 눌러 읽기 · 꽃관을 살짝 눌러 꽃잎', tourPaused: '순환 일시정지', tourSpeedValue: '순환 속도 {speed}', tourStarted: '카메라 순환 시작 · {speed}', tourStopped: '순환 일시정지', petalsPaused: '꽃잎 일시정지', petalsPlaying: '꽃잎이 살며시 흩날립니다', posterReading: '봄의 편지를 읽기', sculpture: '응원 조형물 켜기', treeTouch: '살짝 눌러 꽃잎을 내려 보세요', busRunning: '관광버스가 순환 중입니다', busStopped: '관광버스가 정차했습니다. 다시 누르면 출발합니다', importStatus: '로컬에서 모델을 분석하는 중…', importLoaded: '{name}을(를) 불러왔습니다. 장면 범위에 맞춰 비율을 조정했습니다.', importFailed: '가져오기에 실패했습니다: {error}', restoreModel: '주택 천장 디테일 버전으로 복원했습니다.', localeSwitch: '언어 전환'
  },
  ja: {
    localeLabel: '日本語', wordmarkHome: '花間慢行 ホーム', viewNav: 'シーンビュー', overview: '全景', plan: '間取り', ceiling: '天井', station: '駅', about: 'デザイン説明', fullscreen: 'フルスクリーン表示', experience: '桜駅の3Dミニチュアシーン', sceneHost: '回転・移動・ズームできる3Dミニチュアシーン', rooms: '住宅の部屋',
    title1: '桜の', title2: '木の下で', title3: 'バスを待つ', poem1: 'ソウルの風が、春を駅前まで運んでくる。', poem2: 'あなたの歩いた一歩一歩が花の', poem3: '余韻になりますように。', ticketClaim: '花季のチケットを受け取る', loading: '一樹の花が咲くまで少しお待ちください', captionOverview: '花間の全景', modelNote: '住宅スクリーンショット復元 · 天井ディテール', lighting: '照明モード', day: '晴れの日', sunset: '夕暮れ', night: '桜夜', music: 'BGM', play: '再生', pause: '一時停止', playMusic: 'BGMを再生', pauseMusic: 'BGMを一時停止', musicSettings: '音楽設定', mute: 'ミュート', unmute: 'ミュート解除', volume: '音量', musicNote: 'ズーム、花びら、チケットの動きが拍に合わせて小さく響きます。', hint: 'ドラッグで回転 · 車や部屋を押して周回 · 樹冠に触れて花びら', tour: '周回', tourSpeed: '周回速度', tourSpeedChoose: '周回速度を選択', reset: 'リセット', zoom: 'ズーム', zoomIn: '拡大', zoomOut: '縮小', petals: '花びら', petalsOn: '花びらの再生または一時停止', help: '操作ガイド', posterClose: 'ポスターを閉じて駅へ戻る', posterView: 'ポスター画面。拡大後に細部をスクロールできます。', posterImageAlt: '宮脇咲良の桜色応援ポスター', posterExhibit: '待合所 · 宮脇咲良 応援展', posterZoom: '原寸で拡大', posterFit: '画面に合わせる', prevPoster: '前のポスター', nextPoster: '次のポスター', pagination: 'ポスターをめくる', readingPaused: '閲覧中はポスターの切り替えを停止します', aboutClose: 'デザイン説明を閉じる', errorStart: '3Dシーンを起動できませんでした', errorStartDetail: 'WebGL 2対応のChrome、Edge、またはQuarkブラウザでグラフィックアクセラレーションを有効にしてください。', statusDefault: 'ドラッグで回転 · ホイールでズーム · 樹冠に触れて花びら', statusPlan: '間取りビュー · 部屋名を押して近づく · 自由に回転', statusCeiling: '天井ディテール · 周囲の下がり天井と中央の平天井 · ドラッグで拡大', statusStation: '駅の近景 · ポスターを押して読む · 花冠に触れて花びら', tourPaused: '周回を一時停止', tourSpeedValue: '周回速度 {speed}', tourStarted: 'カメラの周回を開始 · {speed}', tourStopped: '周回を一時停止', petalsPaused: '花びらを一時停止', petalsPlaying: '花びらが静かに舞います', posterReading: '花季の手紙を読む', sculpture: '応援オブジェを点灯', treeTouch: '触れて、花びらを舞わせる', busRunning: '観光バスが周回しています', busStopped: '観光バスが停車しました。もう一度押すと走り出します', importStatus: 'ローカルでモデルを解析中…', importLoaded: '{name}を読み込みました。シーンに合わせて等倍調整しました。', importFailed: '読み込みに失敗しました。{error}', restoreModel: '住宅の天井ディテール版に戻しました。', localeSwitch: '言語を切り替える'
  }
};

const ticketCatalog = {
  'zh-CN': {ticketClose:'关闭花季车票',ticketTitle:'一封寄自樱花站的信',ticketIntro:'把一瓣春光收进信里，沿着首尔的花路，和你一起出发。',envelopeLabel:'樱花站 · 写给候车的你',ticketOpen:'打开花信',ticketTear:'撕下副券',ticketReattach:'重新接回副券',ticketReset:'重新收信',ticketReturn:'返回花间',ticketStatusIdle:'轻启信封，收下一张通往花季的车票。',ticketStatusOpen:'花信已展开，车票正带着花瓣慢慢抵达。',ticketStatusReady:'向右轻拉副券，看纸桥逐段撕开；松手后可接着撕。',ticketStatusDetached:'副券已撕下。愿你每一次出发，都有花开作伴。',ticketNote:'一张纪念花票 · 无需预约，不设终点',ticketCredit:'撕票交互参考',ticketJourney1:'从樱花站出发',ticketJourney2:'在下一树花开时抵达',ticketFooter:'꽃길만 걷자 · 一起走花路',ticketSubtitle:'首尔花路纪念车票',stubDrag:'向右轻拉',stubDetached:'花香随行'},
  ko: {ticketClose:'봄 승차권 닫기',ticketTitle:'벚꽃역에서 온 편지',ticketIntro:'한 조각의 봄빛을 편지에 담아 서울의 꽃길을 따라 함께 출발해요.',envelopeLabel:'벚꽃역 · 기다리는 당신에게',ticketOpen:'편지 열기',ticketTear:'반권 찢기',ticketReattach:'반권 다시 잇기',ticketReset:'편지 다시 받기',ticketReturn:'꽃 사이로 돌아가기',ticketStatusIdle:'봉투를 열고 봄의 승차권을 받아 보세요.',ticketStatusOpen:'편지가 펼쳐지고 꽃잎을 머금은 티켓이 다가옵니다.',ticketStatusReady:'반권을 오른쪽으로 천천히 당겨 종이 다리를 끊어 보세요.',ticketStatusDetached:'반권이 분리되었습니다. 매번의 출발에 꽃이 함께하길.',ticketNote:'기념 승차권 · 예약 불필요 · 종착역 없음',ticketCredit:'티켓 인터랙션 참고',ticketJourney1:'벚꽃역에서 출발',ticketJourney2:'다음 나무에 꽃이 필 때 도착',ticketFooter:'꽃길만 걷자 · 함께 꽃길을 걸어요',ticketSubtitle:'서울 꽃길 기념 승차권',stubDrag:'오른쪽으로 당기기',stubDetached:'꽃향기와 함께'},
  ja: {ticketClose:'花季チケットを閉じる',ticketTitle:'桜駅からの手紙',ticketIntro:'ひとひらの春を手紙にしまい、ソウルの花道をあなたと出発します。',envelopeLabel:'桜駅 · 待つあなたへ',ticketOpen:'花の便りを開く',ticketTear:'半券を切り離す',ticketReattach:'半券をつなぎ直す',ticketReset:'手紙を受け取り直す',ticketReturn:'花間へ戻る',ticketStatusIdle:'封筒を開いて、花季のチケットを受け取ってください。',ticketStatusOpen:'手紙が開き、花びらをまとったチケットが届きます。',ticketStatusReady:'半券を右へゆっくり引き、紙の橋を切り離します。',ticketStatusDetached:'半券が切り離されました。旅立ちに花が寄り添いますように。',ticketNote:'記念チケット · 予約不要 · 終点なし',ticketCredit:'チケットインタラクション参考',ticketJourney1:'桜駅から出発',ticketJourney2:'次の木に花が咲く頃に到着',ticketFooter:'꽃길만 걷자 · 一緒に花道を歩こう',ticketSubtitle:'ソウル花道記念チケット',stubDrag:'右へ引く',stubDetached:'花の香りとともに'}
};
Object.assign(ticketCatalog['zh-CN'], {ticketFooterKo:'꽃길만 걷자',ticketStubAria:'向右拖动撕下副券，也可用方向键逐步撕开或回车撕下',ticketStubLine1:'花季',ticketStubLine2:'副券',ticketStatusBridgeDone:'最后一处纸桥已断开。松开手，让副券轻轻落稳。',ticketStatusProgress:'已撕开 {percent}%。沿虚线慢慢拉开，纸桥正逐段断开。',ticketStatusFreeDragging:'副券已自由，可以拿在手中轻轻移动。',ticketStatusDragging:'轻轻向右拉，让纸张沿虚线慢慢展开……',ticketStatusProgressRemain:'已撕开 {percent}%，剩余纸桥仍相连。可以接着拉，或重新接回。',ticketStatusSpring:'纸张轻轻回弹了。向右拉远一点，即可开始撕开副券。',ticketStatusReattached:'副券已接回，纸桥恢复完整。可以再慢慢撕开一次。'});
Object.assign(ticketCatalog.ko, {ticketFooterKo:'꽃길만 걷자',ticketStubAria:'반권을 오른쪽으로 끌어 찢거나 방향키로 조금씩 열고 Enter로 찢을 수 있습니다.',ticketStubLine1:'봄',ticketStubLine2:'반권',ticketStatusBridgeDone:'마지막 종이 다리가 끊어졌습니다. 손을 놓고 반권이 가볍게 내려앉게 해 주세요.',ticketStatusProgress:'{percent}% 찢었습니다. 점선을 따라 종이 다리를 조금씩 끊어 보세요.',ticketStatusFreeDragging:'반권이 분리되었습니다. 손에 들고 가볍게 움직여 보세요.',ticketStatusDragging:'오른쪽으로 천천히 당겨 점선을 따라 펼쳐 보세요…',ticketStatusProgressRemain:'{percent}% 찢었습니다. 종이 다리가 아직 이어져 있습니다. 계속 당기거나 다시 이어 보세요.',ticketStatusSpring:'종이가 살짝 되돌아왔습니다. 오른쪽으로 조금 더 당겨 보세요.',ticketStatusReattached:'반권이 다시 이어졌습니다. 종이 다리가 완전히 복원되었습니다.'});
Object.assign(ticketCatalog.ja, {ticketFooterKo:'꽃길만 걷자',ticketStubAria:'半券を右へドラッグして切り離します。方向キーで少しずつ進め、Enterでも切り離せます。',ticketStubLine1:'花季',ticketStubLine2:'半券',ticketStatusBridgeDone:'最後の紙の橋が切れました。手を放し、半券をそっと落ち着かせてください。',ticketStatusProgress:'{percent}%切り離しました。点線に沿って紙の橋を少しずつ切ります。',ticketStatusFreeDragging:'半券が自由になりました。手の中でそっと動かせます。',ticketStatusDragging:'右へゆっくり引き、点線に沿って紙を開きます…',ticketStatusProgressRemain:'{percent}%切り離しました。紙の橋はまだつながっています。続けて引くか、つなぎ直してください。',ticketStatusSpring:'紙がそっと戻りました。もう少し右へ引くと切り離しが始まります。',ticketStatusReattached:'半券がつながり、紙の橋が元に戻りました。'});
ticketCatalog['zh-CN'].ticketFooter = '一起走花路';
ticketCatalog.ko.ticketFooter = '함께 꽃길을 걸어요';
ticketCatalog.ja.ticketFooter = '一緒に花道を歩こう';
const posterCatalog = {
  ko: {poster1Title:'미야와키 사쿠라 · 벚꽃 편지',poster1Copy:'벚꽃빛과 연한 파랑이 프레임을 이루는 응원 포스터입니다.',poster2Title:'봄 응원 현장',poster2Copy:'부드러운 색과 가벼운 구성으로 벚꽃 시즌의 한 장면을 기록합니다.',poster3Title:'벚꽃역 안내서',poster3Copy:'정류장 표지와 꽃다발, 승차권을 따라 봄날의 여정을 읽어 보세요.',poster4Title:'봄날의 컬렉션',poster4Copy:'좋아하는 색과 꽃잎을 작은 기념 포스터에 담았습니다.',poster5Title:'응원 리스트',poster5Copy:'달콤한 일러스트부터 카드와 종이 소품까지 차례로 펼쳐집니다.',poster6Title:'함께 꽃길을 걷자',poster6Copy:'다음 나무에 꽃이 필 때 도착하도록 모든 걸음을 봄바람에 맡깁니다.'},
  ja: {poster1Title:'宮脇咲良 · 桜色の手紙',poster1Copy:'桜色と淡い青がフレームをつくる、宮脇咲良への応援ビジュアルです。',poster2Title:'春の応援の景色',poster2Copy:'やわらかな色と軽やかな構成で、桜の季節の一瞬を記録します。',poster3Title:'桜駅ガイド',poster3Copy:'駅のサイン、花束、チケットをたどりながら春の旅を読み取ります。',poster4Title:'春の日のコレクション',poster4Copy:'好きな色と花びらを小さな記念ポスターに閉じ込めました。',poster5Title:'応援リスト',poster5Copy:'スイーツのイラストからカードや紙小物まで、方眼の中に並びます。',poster6Title:'一緒に花道を歩こう',poster6Copy:'次の木に花が咲く頃へ、歩いた一歩一歩を春の風に預けます。'}
};

Object.assign(catalog['zh-CN'], {sceneToolbar:'场景操作',cameraControls:'视角与动画',viewCeiling:'顶面细化 · 仰视',viewStation:'车站近景',ceilingToastImported:'已导入模型仰视 · 可继续自由旋转',ceilingToastDefault:'天花仰视 · 拖动看各室造型，滚轮放大看灯槽与风口',fullscreenFallback:'已切换沉浸大屏视图',sculpturePulse:'应援灯牌亮起 · 与花站同拍',importStatus:'正在本机解析模型…',importLoaded:'已载入 {name}。仅在本机读取，按场景范围等比适配。',importFailed:'导入未成功：{error}',restoreModel:'已恢复住宅顶面细化版。',modelImported:'已导入本地模型 · 展示比例适配',modelNote:'住宅截图复原 · 顶面细化',sourceImage:'用户提供的酷家乐住宅俯视截图',ceilingImage:'酷家乐原方案顶面视图，可与下方天花布置图对照'});
Object.assign(catalog.ko, {sceneToolbar:'장면 조작',cameraControls:'시점과 애니메이션',viewCeiling:'천장 디테일 · 올려 보기',viewStation:'정류장 근경',ceilingToastImported:'모델을 불러온 천장 보기 · 자유롭게 회전할 수 있습니다',ceilingToastDefault:'천장 올려 보기 · 드래그해 조형과 조명 홈을 확인하세요',fullscreenFallback:'몰입형 전체 화면 보기로 전환했습니다',sculpturePulse:'응원 조형물이 켜졌습니다 · 정류장과 함께 박자를 맞춥니다',modelImported:'로컬 모델을 불러옴 · 장면 비율에 맞춤',modelNote:'주택 스크린샷 복원 · 천장 디테일',sourceImage:'사용자가 제공한 쿠지알레 주택 평면 모델 스크린샷',ceilingImage:'쿠지알레 원안 천장 평면도'});
Object.assign(catalog.ja, {sceneToolbar:'シーン操作',cameraControls:'視点とアニメーション',viewCeiling:'天井ディテール · 見上げる',viewStation:'駅の近景',ceilingToastImported:'読み込んだモデルの天井ビュー · 自由に回転できます',ceilingToastDefault:'天井ビュー · ドラッグして造形と照明溝を確認できます',fullscreenFallback:'没入型の大画面表示に切り替えました',sculpturePulse:'応援オブジェが点灯しました · 駅と拍を合わせます',modelImported:'ローカルモデルを読み込み · シーン比率に適合',modelNote:'住宅スクリーンショット復元 · 天井ディテール',sourceImage:'ユーザー提供の酷家乐住宅俯瞰モデル画像',ceilingImage:'酷家乐原案の天井平面図'});

Object.assign(catalog['zh-CN'], {aboutTitle:'首尔樱花应援站',streetStoryTitle:'街角的应援快闪',treesTitle:'樱树的枝与隙',flowerRoadTitle:'把「走花路」留在脚下',inspirationSummary:'城市灵感来源',homeTitle:'暖栖吾境 · 三代同堂住宅',referenceCaption:'原始参考 · 酷家乐设计截图',ceilingSummary:'对照天花布置图与室内要素核对结论',saveDrawing:'保存高清布置图',roamSummary:'对照客餐厅漫游与住宅彩平图',openRoam:'进入酷家乐智能漫游 ↗',geometryTitle:'模型精度说明',importModel:'导入原始模型',sourceTitle:'模型来源',viewOriginal:'在酷家乐中查看原设计',helpTitle:'在花间，慢慢看',helpClose:'关闭操作指南'});
Object.assign(catalog.ko, {aboutTitle:'서울 벚꽃 응원역',streetStoryTitle:'거리의 응원 팝업',treesTitle:'벚나무의 가지와 틈',flowerRoadTitle:'발끝에 남겨 둔 꽃길',inspirationSummary:'도시 영감의 출처',homeTitle:'따뜻한 집 · 삼대가 함께 사는 주택',referenceCaption:'원본 참고 · 쿠지알레 디자인 스크린샷',ceilingSummary:'천장 평면도와 실내 요소 대조 결과',saveDrawing:'고해상도 평면도 저장',roamSummary:'거실·식당 로밍과 주택 평면도 대조',openRoam:'쿠지알레 스마트 로밍 열기 ↗',geometryTitle:'모델 정밀도 안내',importModel:'원본 모델 가져오기',sourceTitle:'모델 출처',viewOriginal:'쿠지알레에서 원안 보기',helpTitle:'꽃 사이를 천천히 보기',helpClose:'사용 안내 닫기'});
Object.assign(catalog.ja, {aboutTitle:'ソウル桜応援ステーション',streetStoryTitle:'街角の応援ポップアップ',treesTitle:'桜の枝と余白',flowerRoadTitle:'足元に残す花道',inspirationSummary:'都市のインスピレーション',homeTitle:'暖かな家 · 三世代住宅',referenceCaption:'原案参考 · 酷家乐デザイン画像',ceilingSummary:'天井平面図と室内要素の照合結果',saveDrawing:'高解像度図面を保存',roamSummary:'リビング・ダイニングのローミングと平面図',openRoam:'酷家乐スマートローミングを開く ↗',geometryTitle:'モデル精度について',importModel:'原案モデルを読み込む',sourceTitle:'モデルの出典',viewOriginal:'酷家乐で原案を見る',helpTitle:'花間をゆっくり見る',helpClose:'操作ガイドを閉じる'});
const panelCatalog = {
  'zh-CN': {
    aboutIntro1:'把宫脇咲良的六张应援海报，', aboutIntro2:'做成住宅门前的一站春日快闪展。',
    streetStoryCopy:'以首尔圣水洞的时尚快闪文化为灵感，把候车亭做成宫脇咲良的街头应援展。缎银窄框衬着六张粉蓝海报，米白檐口标出 벚꽃정류장 / BLOOM STATION。莓红的 S39 路线号与樱瓣星章延伸到巴士，车腰的石墨色 SAKURA 字标与冰蓝弧线在近处展开。路边的小型应援雕塑取 K-pop 手灯的心形光核为意象，按下时与车站灯光同拍闪烁。远处的南山塔和街区只留一重纸影。',
    paletteLabel:'外部空间主色与用途', paletteCream:'米白亭体', palettePink:'雾樱粉车身', paletteBlue:'冰蓝细线', paletteRed:'莓红标记',
    treesCopy:'五株树从地块后方与两端向中间伸展。顺着深色主干可以读到侧枝、细梢和末端五瓣花；花簇在枝弯处聚拢，在梢头渐疏。近枝横向掩映，中央树冠略高，空隙让天光和候车亭露出来。',
    flowerRoadCopy:'沿环路布置十二段长短不同的积瓣，几股较疏的花尾从弯道扫向路心。按俯视投影、重叠只计一次，花瓣约占主环路面积的 3.7%。大片灰紫沥青仍露在外面，车轮和标线都清楚。随着巴士转弯，粉白的花路断开又相连，像一句沿途送给偶像与歌迷的祝福。',
    paletteAria:'外部空间主色与用途', areaLabel:'套内使用面积', heightLabel:'层高', slabLabel:'楼板厚度', sourceNote1:'以上数值取自截图属性栏；并非通过本场景测量得出。', sourceNote2:'沿墙的连续边吊与整块顶板构成住宅天花的底层。进入「天花」可从下方观察各房间的造型线、嵌灯与风口，继续拖动或放大可查看收边。', sourceNote3:'平视时完整天花覆盖住宅。将镜头转到住宅上方俯瞰，天花会逐渐淡出；转回侧面，天花重新显现。',
    ceilingDrawingAlt:'毕业设计天花布置图，含各室饰面、灯具图例、设备及标高标注', ceilingCaption:'原天花布置图 · PLAN 1:100，标高沿用原图', ceilingDrawingCopy:'图纸的房间位置和造型用于校核本地展示。几何按已有住宅和灯位适配，图纸标高与本模型的展示坐标分别记录。', ceilingChecklist:'切换到「户型」可俯看十二分区。客厅东墙的钢琴和琴凳与西墙电视相对，阳台洗烘柜与电视墙相邻。儿童高架床下设学习区，老人房与次卫分别设求助拉绳。随作品附带的《天花与室内要素核对》含逐室近景、来源与待核项。',
    roamRoomAlt:'酷家乐漫游客餐厅视点，餐桌上方有多球吊灯，浅色天花沿边缘跌级并透出暖光', roamRoomCaption:'客餐厅 · 公开漫游实景', roamCopy:'从圆餐桌望向过道，浅色天花连续覆盖客餐厅。周边跌级和暖色灯带勾出轮廓，筒灯嵌入顶面，多球吊灯悬在桌面中央上方。', floorPlanAlt:'原始住宅彩平图，右侧为相连的客厅、餐厅和阳台，卧室与功能房分列左侧', floorPlanCaption:'暖栖吾境 · 原始住宅彩平图',
    geometryCopy1:'当前住宅为按截图进行的几何复原，家具细节、局部尺寸与材质包含推测，尚不能认定与原始模型精准一致。导入原始三维模型后，可进一步核对建筑造型与空间尺寸。', geometryCopy2:'使用贴图内嵌、未经 Draco / KTX2 压缩的 GLB 文件，或资源完全内嵌的 GLTF。模型仅在本机读取，等比适配到场景中，不修改酷家乐原设计。',
    helpRotate:'旋转', helpRotateDesc:'按住左键拖动 · 单指拖动', helpPan:'平移', helpPanDesc:'右键拖动 · 双指移动', helpZoom:'缩放', helpZoomDesc:'滚动滚轮 · 双指开合', helpPetals:'落花', helpPetalsDesc:'轻触樱花树冠', helpReading:'阅读', helpReadingDesc:'轻触候车亭应援海报', helpBusCopy:'双层观光巴士停在右侧站位。点巴士或房间可让它沿环路行驶，再点同一处暂停，再点恢复。户型中的房间标签也可以控制巴士。', helpKeyboardCopy:'键盘可使用 Tab 选择控件，Enter 确认；Esc 关闭弹窗。放大与缩小也可通过底部按钮操作。'
  },
  ko: {
    aboutIntro1:'미야와키 사쿠라의 응원 포스터 여섯 장을', aboutIntro2:'주택 앞 한 정거장의 봄 팝업 전시로 만들었습니다.', streetStoryCopy:'서울 성수동의 패션 팝업 문화에서 영감을 받아 대기소를 미야와키 사쿠라의 거리 응원 전시로 구성했습니다. 새틴 실버 프레임에 분홍과 파랑 포스터를 담고, 아이보리 처마에는 벚꽃정류장 / BLOOM STATION을 새겼습니다. 베리 레드 S39 노선 번호와 벚꽃 배지가 버스까지 이어지고, 차체의 흑연색 SAKURA 로고와 아이스 블루 라인이 가까이에서 펼쳐집니다. 길가의 응원 조형물은 K-pop 응원봉의 하트 코어를 닮아 눌렀을 때 정류장 조명과 함께 반짝입니다. 멀리 남산타워와 도시는 한 겹의 종이 풍경으로 남겼습니다.', paletteLabel:'외부 공간의 색과 쓰임', paletteCream:'아이보리 대기소', palettePink:'안개 벚꽃 핑크 버스', paletteBlue:'아이스 블루 라인', paletteRed:'베리 레드 표식', treesCopy:'다섯 그루의 나무가 대지 뒤와 양끝에서 중앙으로 뻗습니다. 짙은 줄기를 따라 옆가지와 잔가지, 끝의 다섯 잎 꽃을 읽을 수 있고 꽃송이는 굽은 가지에 모였다가 끝으로 갈수록 성깁니다. 중앙 수관은 조금 높고, 틈 사이로 하늘빛과 대기소가 드러납니다.', flowerRoadCopy:'순환로에는 길이가 다른 꽃잎 더미 열두 구간을 놓고, 굽은 길에서 중심으로 드문 꽃꼬리를 흘렸습니다. 위에서 겹치는 면적을 한 번만 세면 꽃잎은 약 3.7%입니다. 회색 보랏빛 아스팔트와 차선, 바퀴가 선명하게 남아 버스가 돌 때 꽃길이 끊겼다 이어집니다.', paletteAria:'외부 공간의 색과 쓰임', areaLabel:'전용 면적', heightLabel:'층고', slabLabel:'슬래브 두께', sourceNote1:'수치는 스크린샷 속 속성 패널에서 가져왔으며 장면에서 측정한 값이 아닙니다.', sourceNote2:'벽을 따라 이어지는 간접 천장과 한 장의 천장판이 주택 천장의 바탕을 이룹니다. 「천장」에서 각 실의 조형선, 매입등, 환기구와 마감선을 확인할 수 있습니다.', sourceNote3:'수평 시점에서는 천장이 주택을 완전히 덮습니다. 위에서 내려다보면 천장이 서서히 사라지고 측면으로 돌아오면 다시 나타납니다.', ceilingDrawingAlt:'각 실 마감, 조명 범례, 설비와 높이 표기가 있는 졸업설계 천장 평면도', ceilingCaption:'원 천장 평면도 · PLAN 1:100, 높이는 원안 기준', ceilingDrawingCopy:'도면의 방 위치와 조형을 로컬 전시 검토에 사용했습니다. 기존 주택과 조명 위치에 맞춰 기하를 적용하고 도면 높이와 장면 좌표는 따로 기록했습니다.', ceilingChecklist:'「평면」에서 열두 구역을 내려다볼 수 있습니다. 거실 동쪽 벽의 피아노와 의자는 서쪽 TV와 마주하고, 발코니 세탁·건조장은 TV 벽과 이웃합니다. 아이 방의 로프트 침대 아래에는 학습 공간을 두고, 노인 방과 욕실에는 호출 줄을 배치했습니다.', roamRoomAlt:'쿠지알레 거실·식당 로밍 시점. 원형 테이블 위 다구형 펜던트와 가장자리 간접 천장이 보입니다.', roamRoomCaption:'거실·식당 · 공개 로밍 장면', roamCopy:'원형 식탁에서 복도를 바라보면 밝은 천장이 거실과 식당을 이어 덮습니다. 주변 단차와 따뜻한 간접등이 윤곽을 그리고 매입등과 다구형 펜던트가 중앙을 밝힙니다.', floorPlanAlt:'원 주택 평면도. 오른쪽에 연결된 거실·식당·발코니, 왼쪽에 침실과 기능실이 배치되어 있습니다.', floorPlanCaption:'따뜻한 집 · 원 주택 평면도', geometryCopy1:'현재 주택은 스크린샷을 기준으로 복원한 기하이며 가구 디테일과 일부 치수, 재질에는 추정이 포함되어 원안과의 정밀 일치를 확정할 수 없습니다. 원본 3D 모델을 불러오면 건축 형태와 치수를 더 확인할 수 있습니다.', geometryCopy2:'텍스처를 내장한 GLB 또는 리소스를 모두 포함한 GLTF를 사용합니다. 모델은 로컬에서만 읽고 장면에 맞춰 비율을 조정하며 원안은 수정하지 않습니다.', helpRotate:'회전', helpRotateDesc:'왼쪽 버튼 드래그 · 한 손가락 드래그', helpPan:'이동', helpPanDesc:'오른쪽 버튼 드래그 · 두 손가락 이동', helpZoom:'확대', helpZoomDesc:'휠 스크롤 · 두 손가락 벌리기', helpPetals:'꽃잎', helpPetalsDesc:'벚나무 수관을 살짝 누르기', helpReading:'읽기', helpReadingDesc:'대기소 응원 포스터 누르기', helpBusCopy:'이층 관광버스가 오른쪽 정류장에 섭니다. 버스나 방을 누르면 순환하고 같은 곳을 다시 누르면 멈췄다가 다시 시작합니다. 평면의 방 라벨도 버스를 제어합니다.', helpKeyboardCopy:'Tab으로 컨트롤을 선택하고 Enter로 확인하세요. Esc로 팝업을 닫고 하단 버튼으로 확대와 축소를 할 수 있습니다.'
  },
  ja: {
    aboutIntro1:'宮脇咲良の応援ポスター6枚を', aboutIntro2:'住宅前の一駅にある春のポップアップ展示にしました。', streetStoryCopy:'ソウル・聖水洞のファッションポップアップ文化を着想に、待合所を宮脇咲良のストリート応援展示へ整えました。サテンシルバーの細いフレームにピンクとブルーのポスターを並べ、アイボリーの庇に 벚꽃정류장 / BLOOM STATION を記します。ベリーレッドのS39路線番号と桜のバッジがバスへつながり、車体のグラファイト色SAKURAロゴとアイスブルーの線が近景に広がります。道端の応援オブジェはK-popペンライトのハート光核を思わせ、押すと駅の照明と同じ拍で瞬きます。遠くの南山タワーと街は一枚の紙景に留めました。', paletteLabel:'外部空間の色と用途', paletteCream:'アイボリーの待合所', palettePink:'霞桜ピンクの車体', paletteBlue:'アイスブルーのライン', paletteRed:'ベリーレッドの標識', treesCopy:'五本の桜が敷地の奥と両端から中央へ伸びます。濃い幹に沿って側枝と細枝、先端の五弁花をたどることができ、花房は枝の曲がりに集まり先へ行くほど疎らになります。中央の樹冠を少し高くし、隙間から光と待合所が見えます。', flowerRoadCopy:'周回路には長さの異なる花びらの溜まりを12区間置き、カーブから中心へ疎らな花尾を流しました。上から重なりを一度だけ数えると花びらは主路面の約3.7%です。灰紫の舗装と車線、車輪が残り、バスが曲がるたび花道が途切れてまたつながります。', paletteAria:'外部空間の色と用途', areaLabel:'専有面積', heightLabel:'階高', slabLabel:'床板厚', sourceNote1:'数値はスクリーンショットの属性欄から取得し、このシーンで測定したものではありません。', sourceNote2:'壁沿いの連続した下がり天井と一枚の天井板が住宅天井の下地です。「天井」から各室の造形線、埋込灯、換気口、見切りを確認できます。', sourceNote3:'水平視点では天井が住宅を覆います。上から見下ろすと天井が徐々に消え、側面へ戻ると再び現れます。', ceilingDrawingAlt:'各室仕上げ、照明凡例、設備と高さ注記を含む卒業設計の天井平面図', ceilingCaption:'原天井平面図 · PLAN 1:100、高さは原図に準拠', ceilingDrawingCopy:'図面の部屋位置と造形をローカル展示の照合に使いました。既存住宅と照明位置に合わせて形状を適用し、図面の高さとシーン座標は別に記録しています。', ceilingChecklist:'「間取り」では12区画を見下ろせます。リビング東壁のピアノと椅子は西壁のテレビと向かい、バルコニーの洗濯乾燥収納はテレビ壁に隣接します。子ども部屋のロフトベッド下に学習スペースを置き、老人室と浴室には呼び出しコードを設けました。', roamRoomAlt:'酷家乐のリビング・ダイニングローミング視点。円卓上の多灯ペンダントと縁の下がり天井が見えます。', roamRoomCaption:'リビング・ダイニング · 公開ローミング', roamCopy:'円卓から廊下を見ると淡い天井がリビングとダイニングを連続して覆います。周囲の段差と暖色の間接照明が輪郭を描き、埋込灯と多灯ペンダントが中央を照らします。', floorPlanAlt:'原住宅平面図。右側に連続したリビング・ダイニング・バルコニー、左側に寝室と機能室があります。', floorPlanCaption:'暖かな家 · 原住宅平面図', geometryCopy1:'現在の住宅はスクリーンショットを基準に復元した形状で、家具の細部や一部寸法、材質には推定が含まれます。原案との精密な一致は確定できません。原本の3Dモデルを読み込むと建築形状と寸法をさらに確認できます。', geometryCopy2:'テクスチャを内蔵したGLB、またはリソースを完全に内蔵したGLTFを使用します。モデルはローカルで読み込み、シーンに合わせて等倍調整し、酷家乐の原案は変更しません。', helpRotate:'回転', helpRotateDesc:'左ボタンでドラッグ · 一本指でドラッグ', helpPan:'移動', helpPanDesc:'右ボタンでドラッグ · 二本指で移動', helpZoom:'ズーム', helpZoomDesc:'ホイール · 二本指で開閉', helpPetals:'花びら', helpPetalsDesc:'桜の樹冠に触れる', helpReading:'読む', helpReadingDesc:'待合所の応援ポスターに触れる', helpBusCopy:'二階建て観光バスは右側の停留所に停まります。バスや部屋を押すと周回し、同じ場所をもう一度押すと停止、再度押すと動きます。間取りの部屋ラベルからもバスを操作できます。', helpKeyboardCopy:'Tabでコントロールを選び、Enterで確定します。Escでポップアップを閉じ、下部のボタンでもズームできます。'
  }
};
for (const locale of SUPPORTED) Object.assign(catalog[locale], panelCatalog[locale]);
const ticketStateText = {
  'zh-CN': {ticketFooterKo:'꽃길만 걷자',ticketStubAria:'向右拖动撕下副券，也可用方向键逐步撕开或回车撕下',ticketStubLine1:'花季',ticketStubLine2:'副券',ticketStatusBridgeDone:'最后一处纸桥已断开。松开手，让副券轻轻落稳。',ticketStatusProgress:'已撕开 {percent}%。沿虚线慢慢拉开，纸桥正逐段断开。',ticketStatusDragging:'轻轻向右拉，让纸张沿虚线慢慢展开……',ticketStatusFreeDragging:'副券已自由，可以拿在手中轻轻移动。',ticketStatusProgressRemain:'已撕开 {percent}%，剩余纸桥仍相连。可以接着拉，或重新接回。',ticketStatusSpring:'纸张轻轻回弹了。向右拉远一点，即可开始撕开副券。',ticketStatusReattached:'副券已接回，纸桥恢复完整。可以再慢慢撕开一次。'},
  ko: {ticketFooterKo:'꽃길만 걷자',ticketStubAria:'반권을 오른쪽으로 끌어 찢거나 방향키와 Enter로 진행하세요',ticketStubLine1:'봄',ticketStubLine2:'반권',ticketStatusBridgeDone:'마지막 종이 다리가 끊어졌습니다. 반권을 가볍게 내려놓으세요.',ticketStatusProgress:'{percent}% 찢었습니다. 점선을 따라 천천히 당겨 보세요.',ticketStatusDragging:'오른쪽으로 부드럽게 당겨 종이를 펼쳐 보세요…',ticketStatusFreeDragging:'반권이 자유로워졌습니다. 손끝으로 가볍게 움직여 보세요.',ticketStatusProgressRemain:'{percent}% 찢었습니다. 종이 다리가 남아 있습니다.',ticketStatusSpring:'종이가 살짝 되돌아왔습니다. 조금 더 오른쪽으로 당겨 보세요.',ticketStatusReattached:'반권이 다시 이어졌습니다. 천천히 다시 찢어 보세요.'},
  ja: {ticketFooterKo:'꽃길만 걷자',ticketStubAria:'半券を右へドラッグするか、矢印キーとEnterで切り離します',ticketStubLine1:'花季',ticketStubLine2:'半券',ticketStatusBridgeDone:'最後の紙の橋が切れました。半券をそっと落ち着かせます。',ticketStatusProgress:'{percent}%切り離しました。点線に沿ってゆっくり引いてください。',ticketStatusDragging:'右へゆっくり引いて、紙を開いていきます…',ticketStatusFreeDragging:'半券が自由になりました。手の中で軽く動かせます。',ticketStatusProgressRemain:'{percent}%切り離しました。紙の橋はまだつながっています。',ticketStatusSpring:'紙が軽く戻りました。もう少し右へ引いてください。',ticketStatusReattached:'半券をつなぎ直しました。もう一度ゆっくり切り離せます。'}
};
for (const locale of SUPPORTED) Object.assign(ticketCatalog[locale], ticketStateText[locale]);

let current = SUPPORTED.includes(localStorage.getItem(STORAGE_KEY)) ? localStorage.getItem(STORAGE_KEY) : 'zh-CN';
const callbacks = new Set();

export function getLocale() { return current; }
export function t(key, params = {}) {
  const value = catalog[current]?.[key] ?? ticketCatalog[current]?.[key] ?? posterCatalog[current]?.[key] ?? catalog['zh-CN'][key] ?? ticketCatalog['zh-CN'][key] ?? key;
  return Object.entries(params).reduce((result, [name, replacement]) => result.replaceAll(`{${name}}`, String(replacement)), value);
}
export function posterText(index) {
  const number = Math.max(0, Math.min(5, Number(index) || 0)) + 1;
  return { title: t(`poster${number}Title`), copy: t(`poster${number}Copy`) };
}
export function setLocale(locale) {
  if (!SUPPORTED.includes(locale) || locale === current) return current;
  current = locale;
  localStorage.setItem(STORAGE_KEY, locale);
  refreshLocale();
  return current;
}
export function registerLocaleRefresh(callback) { callbacks.add(callback); return () => callbacks.delete(callback); }
export function refreshLocale(root = document) {
  document.documentElement.lang = current;
  document.title = current === 'zh-CN' ? '花间慢行 · 首尔樱花应援站' : current === 'ko' ? '꽃 사이를 천천히 · 서울 벚꽃 응원역' : '花間慢行 · ソウル桜応援駅';
  root.querySelectorAll('[data-i18n]').forEach(element => { element.textContent = t(element.dataset.i18n); });
  root.querySelectorAll('[data-i18n-attr]').forEach(element => {
    for (const pair of element.dataset.i18nAttr.split(';')) {
      const [attribute, key] = pair.split('|');
      if (attribute && key) element.setAttribute(attribute, t(key));
    }
  });
  root.querySelectorAll('[data-locale-label]').forEach(element => { element.textContent = t('localeLabel'); });
  callbacks.forEach(callback => callback(current));
}

export function mountLanguageSwitcher() {
  const header = document.querySelector('.site-header');
  if (!header || document.getElementById('locale-switcher')) return;
  const wrapper = document.createElement('div');
  wrapper.id = 'locale-switcher';
  wrapper.className = 'locale-switcher';
  wrapper.innerHTML = `<button type="button" class="locale-trigger" aria-haspopup="menu" aria-expanded="false" data-i18n-attr="aria-label|localeSwitch"><span data-locale-label>中文</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 10 4-4 4 4"/></svg></button><div class="locale-menu" role="menu" hidden><button type="button" class="locale-option" role="menuitemradio" data-locale="zh-CN" aria-checked="true">中文</button><button type="button" class="locale-option" role="menuitemradio" data-locale="ko" aria-checked="false">한국어</button><button type="button" class="locale-option" role="menuitemradio" data-locale="ja" aria-checked="false">日本語</button></div>`;
  header.insertBefore(wrapper, document.getElementById('fullscreen'));
  const trigger = wrapper.querySelector('.locale-trigger');
  const menu = wrapper.querySelector('.locale-menu');
  const options = [...menu.querySelectorAll('[data-locale]')];
  function close() { menu.hidden = true; trigger.setAttribute('aria-expanded', 'false'); }
  function open() { menu.hidden = false; trigger.setAttribute('aria-expanded', 'true'); options.find(option => option.dataset.locale === current)?.focus({ preventScroll: true }); }
  trigger.addEventListener('click', () => menu.hidden ? open() : close());
  options.forEach(option => option.addEventListener('click', () => { setLocale(option.dataset.locale); close(); trigger.focus({ preventScroll: true }); }));
  document.addEventListener('pointerdown', event => { if (!wrapper.contains(event.target)) close(); }, true);
  wrapper.addEventListener('keydown', event => {
    if (event.key === 'Escape') { close(); trigger.focus({ preventScroll: true }); return; }
    if (!menu.hidden && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) { event.preventDefault(); const index = options.indexOf(document.activeElement); options[(index + (event.key === 'ArrowDown' ? 1 : 2)) % 3].focus(); }
    if (!menu.hidden && event.key === 'Tab') close();
  });
  registerLocaleRefresh(() => options.forEach(option => option.setAttribute('aria-checked', String(option.dataset.locale === current))));
  refreshLocale();
}

export { catalog };

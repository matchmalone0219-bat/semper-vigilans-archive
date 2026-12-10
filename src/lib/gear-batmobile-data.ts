import regions from './gear-batmobile-regions.json';

export const BATMOBILE_VIEWS = [
  { id: 'front', src: '/media/gear-archive/batmobile/front.webp', color: '/media/gear-archive/batmobile/front-color.webp', name: { zh: '正面', en: 'Front' } },
  { id: 'front-left', src: '/media/gear-archive/batmobile/front-left.webp', color: '/media/gear-archive/batmobile/front-left-color.webp', name: { zh: '左前方', en: 'Front left' } },
  { id: 'left', src: '/media/gear-archive/batmobile/left.webp', color: '/media/gear-archive/batmobile/left-color.webp', name: { zh: '左侧', en: 'Left' } },
  { id: 'rear-left', src: '/media/gear-archive/batmobile/rear-left.webp', color: '/media/gear-archive/batmobile/rear-left-color.webp', name: { zh: '左后方', en: 'Rear left' } },
  { id: 'rear', src: '/media/gear-archive/batmobile/rear.webp', color: '/media/gear-archive/batmobile/rear-color.webp', name: { zh: '背面', en: 'Rear' } },
  { id: 'rear-right', src: '/media/gear-archive/batmobile/rear-right.webp', color: '/media/gear-archive/batmobile/rear-right-color.webp', name: { zh: '右后方', en: 'Rear right' } },
  { id: 'right', src: '/media/gear-archive/batmobile/right.webp', color: '/media/gear-archive/batmobile/right-color.webp', name: { zh: '右侧', en: 'Right' } },
  { id: 'front-right', src: '/media/gear-archive/batmobile/front-right.webp', color: '/media/gear-archive/batmobile/front-right-color.webp', name: { zh: '右前方', en: 'Front right' } },
] as const;

// Clickable parts follow the art book's own breakdown of the car; each opens its own dossier page.
export const BATMOBILE_PARTS = [
  { id: 'body', name: { zh: '车身', en: 'Bodywork' }, summary: { zh: '削去原车顶、重做车架的肌肉车车身，车尾拉长成尾鳍；从高处俯视能看出头罩轮廓。', en: 'A muscle-car body with the top cut off, the frame rebuilt and the tail drawn into fins; from above it reveals the cowl motif.' } },
  { id: 'frame', name: { zh: '防撞杠与钢梁', en: 'Bumper and steel spine' }, summary: { zh: '从前防撞杠贯穿到车尾的钢制骨架，撞击时由它吸收冲击。', en: 'The steel skeleton from the front bumper to the rear, taking the impact.' } },
  { id: 'cage', name: { zh: '防滚架', en: 'Roll cage' }, summary: { zh: '围住座舱、延伸到车尾的管状框架，草图批注要求“100% 耐用”。', en: 'The tubular frame around the cabin and on to the tail, noted to need “100% durability”.' } },
  { id: 'engine', name: { zh: '后置引擎', en: 'Rear engine' }, summary: { zh: '外露在车尾、压在后轮上方的引擎，特效团队让它喷出火焰。', en: 'The exposed engine over the rear wheels, rigged by the effects team to throw flame.' } },
  { id: 'wheels', name: { zh: '轮胎', en: 'Tyres' }, summary: { zh: '宽大的轮胎，胎面花纹画成展开翅膀的蝙蝠。', en: 'Wide tyres whose tread is drawn as a bat with spread wings.' } },
  { id: 'cockpit', name: { zh: '驾驶位', en: 'Cockpit' }, summary: { zh: '单人驾驶座、方向盘与带屏幕的仪表台，进入后可自由环视。', en: 'The driver\'s seat, wheel and screen-lined dashboard; step inside to look around.' } },
] as const;
export type BatmobilePartId = typeof BATMOBILE_PARTS[number]['id'];
export type BatmobileViewId = typeof BATMOBILE_VIEWS[number]['id'];
export type BatmobileRegion = { path: string; focus: [number, number]; bounds: [number, number, number, number] };
export const BATMOBILE_REGIONS = regions as Record<BatmobileViewId, Partial<Record<BatmobilePartId, BatmobileRegion>>>;
export const BATMOBILE_MEDIA = '/media/gear-archive/batmobile';

export const BATMOBILE_COPY = {
  title: { zh: '蝙蝠车', en: 'Batmobile' },
  reference: { zh: 'Ash Thorp / ALT Creative · 设计图', en: 'Ash Thorp / ALT Creative · Design illustration' },
  enter: { zh: '上车', en: 'Board' },
  exterior: { zh: '下车', en: 'Step out' },
  ignite: { zh: '按住点火', en: 'Hold to start' },
  igniteHint: { zh: '按住直到引擎着车', en: 'Hold until the engine catches' },
  throttle: { zh: '按住油门', en: 'Hold the throttle' },
  release: { zh: '松开', en: 'Release' },
  throttleHint: { zh: '按住油门，转速到红线后松开', en: 'Hold the throttle and release at the red line' },
  redlineHint: { zh: '已到红线 · 松开油门', en: 'Red line · release the throttle' },
  running: { zh: '引擎运转中', en: 'Engine running' },
  stop: { zh: '熄火', en: 'Switch off' },
  soundOn: { zh: '声音 · 开', en: 'Sound on' },
  soundOff: { zh: '声音 · 关', en: 'Sound off' },
  revs: { zh: '转速', en: 'Revs' },
  detail: { zh: '细节载入中…', en: 'Loading detail…' },
  clip: { zh: '引擎点火 · 片段', en: 'Engine ignition · film clip' },
  skip: { zh: '跳过', en: 'Skip' },
  xray: { zh: '透视', en: 'X-ray' },
  archive: { zh: '查看档案', en: 'View dossier' },
  rotate: { zh: '拖动或使用左右方向键切换视角，按住 X 透视车身', en: 'Drag or use left and right arrow keys to change view; hold X to see through the body' },
  loading: { zh: '正在载入驾驶位…', en: 'Loading cockpit…' },
  unavailable: { zh: '驾驶位暂时无法显示，可返回车外继续查看。', en: 'The cockpit is unavailable. Return outside to continue exploring.' },
  head: { zh: '拖动环视，滚轮或双指缩放，Home 回正', en: 'Drag to look around; scroll or pinch to zoom; Home resets the view' },
  reset: { zh: '回正', en: 'Reset view' },
  teardown: { zh: '拆开引擎', en: 'Open the engine' },
  backToCar: { zh: '返回车外', en: 'Back to the car' },
  teardownHint: { zh: '拖动旋转，滚轮或双指缩放；滑杆转动曲轴、打开外壳，点选气缸单独查看', en: 'Drag to turn; scroll or pinch to zoom. The sliders turn the crank and open the housing; pick a cylinder to follow it' },
} as const;

# Leaflet 暗色地图弱网降级与球面距离校验：三个容易被忽略的前端边界

**分类**：前端 ｜ **标签**：前端、JavaScript、Leaflet、地图
**摘要（≤100 字）**：从底图瓦片降级、球面距离校验到本地存储兜底，梳理地图类页面容易失效的三类边界与可直接复用的代码。
**插图**：文首 `home-desktop.png`；「瓦片失败」小节后 `detail-desktop.png`。上传前确认截图上不含网址水印。

（以下为发布参数，粘贴正文时整段删除）可用配图：promo/home-desktop.png、promo/detail-desktop.png、promo/species.png、promo/home-mobile.png、promo/og-cover.png

---

## 一、先看清三类边界

地图类页面通常假设三件事成立：瓦片服务可用、定位准确、本地存储能写。实际环境里三条都会失效：

- 第三方栅格瓦片在弱网、限流或 CORS 变更时连续报错，容器退化成灰色空白；
- 浏览器定位在高楼密集区有几十米误差，阈值判断容易出现「站在点位旁边却提示超范围」；
- 隐私模式下 `localStorage.setItem` 抛 `QuotaExceededError`，只读不写的代码会把状态悄悄丢在半路。

下面三节按这三条边界给可复用的处理方式。

## 二、瓦片失败：降级到示意底图，而不是白屏

### 1. 单个失败不能触发降级

Leaflet 每加载失败一个瓦片触发一次 `tileerror`，弱网下会连续触发。用计数加阈值，并保留恢复通道：

```js
let tileErrors = 0;
let degraded = false;

map.on('tileerror', () => {
  if (degraded) return;
  if (++tileErrors > 6) {
    degraded = true;
    map.getContainer().classList.add('map--fallback');
  }
});

map.on('tileload', () => {
  if (!degraded) return;
  tileErrors = 0;
  degraded = false;
  map.getContainer().classList.remove('map--fallback');
});
```

### 2. 兜底底图必须留在同一坐标系

降级不是换一张静态图，而是保持 `L.map` 实例不变，只把瓦片层隐藏，用 CSS 画示意底图，否则标记点会整体偏移：

```css
.map--fallback .leaflet-tile-pane { opacity: 0; }

.map--fallback .leaflet-container {
  background:
    repeating-linear-gradient(0deg,  rgba(159,205,218,.06) 0 1px, transparent 1px 48px),
    repeating-linear-gradient(90deg, rgba(159,205,218,.06) 0 1px, transparent 1px 48px),
    #07111f;
}
```

注意两点：瓦片层用 `opacity: 0` 而不是 `display: none`，否则会影响 Leaflet 的尺寸计算；标记与弹层挂在 overlay pane 上，与瓦片无关，降级后仍可交互。

### 3. 初始化顺序

容易忽略的是：如果标记渲染写在 `tileload` 回调里，瓦片全失败就永远不渲染。把数据加载与瓦片事件解耦，降级才不会连带废掉功能。

## 三、距离校验：把定位精度算进去

```js
const R = 6371000;
const rad = (d) => (d * Math.PI) / 180;

function distanceInMeters(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
```

城市尺度下 Haversine 足够，不需要换 Vincenty。真正的坑在阈值判断：

```js
function evaluate({ distance, accuracy, limit = 300 }) {
  const relaxed = distance - Math.min(accuracy, 100);
  if (distance <= limit) return { ok: true, distance };
  if (relaxed <= limit) return { ok: false, near: true, distance, accuracy };
  return { ok: false, near: false, distance, gap: distance - limit };
}
```

三个细节：返回结构里直接带 `distance`、`gap`、`accuracy`，文案在视图层拼装，避免组件重复计算；「还差多少米」比「不满足条件」有用；精度偶发异常大时要给放宽量设上限。

## 四、本地状态：版本号 + 写入失败兜底

```js
const KEY = 'demo-map:v1';
let memoryStore = null;

function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return { ok: true };
  } catch (err) {
    memoryStore = state;
    return { ok: false, reason: err.name };
  }
}

function load() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}
```

单键存整份状态，避免多键写入只成功一半；键名带版本号，字段变更时写迁移函数；读失败一律回落到空状态，不要抛异常阻断首屏。

## 五、小结

这类页面的工程量集中在异常路径：瓦片可能失败，定位可能不准，存储可能写不进去。把这三条处理完整，比多加一个动效更有价值。

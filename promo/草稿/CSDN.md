# Leaflet 暗色地图弱网降级与球面距离校验：三个容易被忽略的前端边界

> 适用场景：夜间地图、位置打卡、就近签到这类「地图是主角、但又不能保证瓦片一定加载成功」的页面。
> 本文只讲实现，不含任何产品推广与外部链接。

## 一、问题背景

地图类页面的默认假设往往是「瓦片服务可用、定位准确、localStorage 能写」，但真实环境里这三条都会失效：

- 瓦片来自第三方栅格服务，弱网、限流、CORS 配置变化都会让 `tileerror` 连续触发，页面变成一片空白灰底；
- 浏览器定位精度在城市高楼区常常有几十米误差，直接拿阈值卡死会出现「站在点位旁边却提示超出范围」；
- 隐私模式下 `localStorage.setItem` 会抛 `QuotaExceededError`，而很多代码只在启动时读一次，写入失败后状态悄悄不同步。

下面按这三条边界给出一套可以直接复用的处理方式。

## 二、瓦片失败：降级而不是白屏

### 2.1 触发特征

Leaflet 在单个瓦片加载失败时触发 `tileerror`，弱网下会连续触发多次，单个失败并不代表服务不可用，因此不能一失败就降级。

### 2.2 计数 + 阈值降级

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

// 瓦片恢复后允许退出降级，避免一次抖动就永久降级
map.on('tileload', () => {
  if (degraded) {
    tileErrors = 0;
    degraded = false;
    map.getContainer().classList.remove('map--fallback');
  }
});
```

### 2.3 兜底底图必须与瓦片坐标系一致

降级不是换一张静态图，而是在**同一套投影坐标系**上画示意底图，否则标记点会整体偏移。做法是保持 `L.map` 实例不变，仅用 CSS 覆盖瓦片图层区域：

```css
.map--fallback .leaflet-tile-pane {
  opacity: 0;
}

.map--fallback .leaflet-container {
  background:
    radial-gradient(circle at 30% 20%, rgba(47, 84, 120, .55), transparent 60%),
    repeating-linear-gradient(0deg, rgba(159, 205, 218, .06) 0 1px, transparent 1px 48px),
    repeating-linear-gradient(90deg, rgba(159, 205, 218, .06) 0 1px, transparent 1px 48px),
    #07111f;
}
```

要点：

- 瓦片层只做 `opacity: 0`，不要 `display: none`，否则 Leaflet 的尺寸计算会受影响；
- 网格线与标记点共用同一容器，缩放、平移后位置仍然对齐；
- 给容器加一个明显的状态类，方便在页面上提示「当前为基础示意底图」。

### 2.4 交互不能依赖瓦片

标记点、弹层、点击事件都挂在 overlay pane 上，与瓦片无关。真正需要检查的是：降级后是否还有代码在等待 `tileload` 才初始化交互。把标记渲染与瓦片事件解耦，降级才不会连带把功能一起废掉。

## 三、球面距离校验：阈值之外还要处理精度

### 3.1 Haversine 实现

```js
const R = 6371000;

const rad = (deg) => (deg * Math.PI) / 180;

function distanceInMeters(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
```

城市尺度（几百米到几公里）下，Haversine 的误差可以忽略，不需要换成 Vincenty。

### 3.2 把定位精度纳入判定

`Position.coords.accuracy` 表示定位结果的可信半径。如果用户精度是 80 米，站在 280 米处可能真实距离是 200 米，也可能 360 米。建议做成三段式：

```js
function evaluate({ distance, accuracy, limit = 300 }) {
  const effective = distance - Math.min(accuracy, 100); // 最多放宽 100 米
  if (distance <= limit) {
    return { ok: true, message: `已到达，距点位约 ${Math.round(distance)} 米` };
  }
  if (effective <= limit) {
    return {
      ok: false,
      near: true,
      message: `定位精度约 ${Math.round(accuracy)} 米，可能已在范围内，请靠近后再试`,
    };
  }
  return {
    ok: false,
    near: false,
    message: `还差约 ${Math.round(distance - limit)} 米才能到达`,
  };
}
```

三个细节：

- 返回值里带上 `distance`、`gap`、`accuracy`，前端文案直接取用，不要在组件里二次计算；
- 「差多少米」比「不在范围内」有用得多，这是定位失败时用户唯一能行动的信息；
- 精度值偶尔异常大（如 5000 米），放宽量要设上限，避免变成「哪里都算到达」。

### 3.3 边界值

- 正好等于阈值：判为通过，避免浮点比较导致临界点反复失败；
- 反向地理编码得到的片区名要兜底（城市名缺失时用坐标所在城市的默认值），否则会出现空白详情；
- 定位不可用、拒绝、超时三种错误要分开提示，超时通常值得重试，拒绝则不该反复弹窗。

## 四、本地状态：schema 版本化与写入失败

```js
const KEY = 'app-map:v1';

function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, savedAt: Date.now() }));
    return { ok: true };
  } catch (err) {
    // 隐私模式或配额不足：退回内存态，界面提示"本次记录仅当前页面有效"
    memoryStore = state;
    return { ok: false, reason: err.name };
  }
}

function load() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (data.version !== 1) return migrate(data);
    return data;
  } catch {
    return null; // 数据损坏时直接放弃，避免整个页面白屏
  }
}
```

要点：

- 键名带版本号，字段变更时写迁移函数，不要就地改结构；
- 用一个键存整份状态，避免多键写入只成功一半；
- 读取失败必须可恢复，宁可从空状态开始，也不要抛异常阻断渲染；
- 写入失败要有可见提示，否则用户会以为记录已保存。

## 五、合成提示音：注意自动播放策略

需要「点击才发声」的场景，用 Web Audio 现场合成比加载音频文件更省请求：

```js
let ctx;
function beep() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 880;
  osc.type = 'sine';
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.36);
}
```

注意三点：`AudioContext` 必须由用户手势创建或恢复；页面切到后台时 `suspend()`；合成失败要吞掉异常，不能让音效影响主流程。

## 六、踩坑清单

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 降级后标记整体偏移 | 换成了另一套底图/坐标系 | 保留同一 `L.map` 实例，只隐藏瓦片层 |
| 一次网络抖动就永久降级 | 阈值过低且无恢复逻辑 | 计数阈值 + `tileload` 复位 |
| 站在点位旁却提示超范围 | 忽略 `coords.accuracy` | 三段式判定，显示实际差值与精度 |
| 刷新后记录消失 | 写入抛异常未提示 | `try/catch` + 内存态兜底 + 明确提示 |
| 音效在 iOS 无声 | 未在用户手势中创建上下文 | 点击事件里初始化并 `resume()` |

## 七、小结

这类页面的工程量几乎都在异常路径上：瓦片可能失败，定位可能不准，存储可能写不进去。把降级、精度、写入失败三件事处理完整，比多做一个动效更有价值。上面几段代码可以直接搬到同类型地图页面里使用。

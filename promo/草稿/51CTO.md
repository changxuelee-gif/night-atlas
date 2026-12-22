# 前端地图页面的异常路径设计：分级降级、精度判定与持久化兜底

**分类**：前端开发 ｜ **标签**：前端工程、Leaflet、异常处理
**摘要**：以地图页面为例，讨论分级降级、阈值判定与持久化失败兜底的工程做法。
**插图**：文首 `home-desktop.png`；「踩坑清单」前 `detail-desktop.png`。

（以下为发布参数，粘贴正文时整段删除）可用配图：promo/home-desktop.png、promo/detail-desktop.png、promo/species.png、promo/home-mobile.png、promo/og-cover.png

---

## 一、从三个线上问题说起

做地图类页面时，最先暴露的往往不是功能，而是边界：

1. 弱网下底图整片空白，用户以为页面坏了；
2. 定位精度不足，阈值判断把已到场的人挡在门外；
3. 无痕模式下刷新后数据全丢，用户以为提交失败。

这三条都不是「交互打磨」，而是功能可用性问题。下面按问题给处理方式。

## 二、底图空白：分级降级

先区分两种失败：单点失败与服务不可用。做法是计数加阈值，并允许恢复：

```js
const state = { errors: 0, degraded: false };

function onTileError(map) {
  if (state.degraded || ++state.errors <= 6) return;
  state.degraded = true;
  map.getContainer().classList.add('is-offline');
}

function onTileLoad(map) {
  if (!state.degraded) return;
  state.errors = 0;
  state.degraded = false;
  map.getContainer().classList.remove('is-offline');
}
```

降级后的底图用 CSS 渐变加网格绘制，关键是**不替换地图实例**：瓦片层只做透明处理，标记、弹层、事件仍挂在原容器上，缩放平移后位置依旧正确。

```css
.is-offline .leaflet-tile-pane { opacity: 0; }
.is-offline .leaflet-container {
  background-image:
    linear-gradient(rgba(159,205,218,.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(159,205,218,.06) 1px, transparent 1px);
  background-size: 48px 48px;
  background-color: #07111f;
}
```

## 三、定位不准：三段式判定

球面距离本身不难，LBS 场景都用 Haversine：

```js
function distanceInMeters(a, b) {
  const R = 6371000, rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
```

真正的问题是 `coords.accuracy` 被忽略。建议判定分三段：范围内直接通过；距离超阈值但精度可能造成误判时提示「请靠近后重试」；确定超出时给出还差多少米。

```js
const verdict = (() => {
  const relaxed = distance - Math.min(accuracy, 100);
  if (distance <= 300) return 'pass';
  if (relaxed <= 300) return 'uncertain';
  return 'out';
})();
```

精度放宽量必须封顶（例如 100 米），否则定位漂移到几公里时会变成「到处都算到达」。

## 四、数据丢失：写入失败要说出来

```js
function persist(state) {
  try {
    localStorage.setItem('demo-map:v1', JSON.stringify(state));
    return true;
  } catch (e) {
    // 内存态兜底，并把失败暴露给 UI
    window.__memoryState = state;
    return false;
  }
}
```

写入失败要显式提示「本次数据仅在当前页面有效」，否则用户以为保存成功。读取侧用 `try/catch` 包住 `JSON.parse`，数据损坏时回到空状态。

## 五、踩坑清单

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 降级后标记整体偏移 | 换了另一套底图或坐标系 | 保留原 map 实例，只隐藏瓦片层 |
| 一次抖动就永久降级 | 阈值过低，无复位逻辑 | 计数阈值 + `tileload` 复位 |
| 站在点位旁却提示超范围 | 忽略 `coords.accuracy` | 三段式判定 + 放宽量封顶 |
| 刷新后数据消失 | 写入抛错未提示 | `try/catch` + 内存态 + 明确提示 |
| 底图恢复后仍显示兜底 | 未移除状态类 | 在 `tileload` 中统一复位 |

## 六、结论

地图类页面的工程重点在异常路径。降级、精度、持久化三件事做完整，比视觉打磨更能决定可用性。以上代码可直接用于同类型页面。

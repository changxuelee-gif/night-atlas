# 每天一种发光生物，走到 300 米内才能留一句话：夜归地图原型的三个技术点

> 平台：CSDN
> **分类**：前端 ｜ **标签**：前端、Leaflet、TypeScript、Web Audio、localStorage
**摘要（≤100 字）**：不规划路线的夜归地图原型，讲清 Leaflet 暗色瓦片失败降级、Haversine 距离校验、localStorage 单键 schema 与 Web Audio 合成音效的实现取舍。
**插图位置**：文首放 `home-desktop.png`；「技术点二」下方放 `detail-desktop.png`；文末放 `og-cover.png`。
> 可用配图（位于项目 promo/ 目录）：promo/home-desktop.png、promo/detail-desktop.png、promo/species.png、promo/home-mobile.png、promo/og-cover.png

---

## 为什么做这个

夜里下班，地铁口出来那十分钟：回家太早，不回家又没地方去。我想做个小工具，不解决信息问题，只解决动力问题——每天一种发光或发声生物，地图上几个示意点位，走够近，写一句话。

线上原型：https://night-atlas.traesite.cn （点位与物种为虚构演示数据，不构成生态观测结论）

## 规则先说完

1. 每天一种物种，按本地日期决定，不能补昨天；
2. 地图只有示意点位，不提供路线规划；
3. 300 米内才能提交「位置 + 2–60 字」，匿名公开。

## 技术点一：Leaflet 暗色瓦片失败降级

瓦片来自公开栅格源，离线或限流时 tileerror 会持续触发。处理方式：错误计数超过阈值后给地图容器加 fallback 类，用 CSS 渐变 + SVG 网格画出示意底图，点位仍在同一坐标系渲染，交互不中断。

```js
map.on('tileerror', () => {
  if (++errors > 6) map.getContainer().classList.add('map--fallback');
});
```

## 技术点二：Haversine 距离校验

定位成功后用球面距离算与点位的距离，超过 300 米直接返回实际距离和差值文案，草稿保留。

```js
const R = 6371000;
const dist = (a, b) => {
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLng = (b.lng - a.lng) * Math.PI / 180;
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
```

## 技术点三：localStorage 单键 schema

所有状态压在一个键 `night-atlas:v1` 里：records、litSpecies、soundEnabled、selectedCity、draft、demoDate。写入用 try/catch，配额或隐私模式失败时降级为内存态并提示用户。

```json
{
  "records": [],
  "litSpecies": { "2026-12-22": "firefly" },
  "soundEnabled": false,
  "selectedCity": "hangzhou",
  "draft": { "siteId": "hz-1", "content": "..." },
  "demoDate": null
}
```

## 音效与隐私

音效是 Web Audio 振荡器加包络现场合成，默认静音，点击才播放，不依赖外部音频服务。公开内容只有四样：匿名昵称、那句话、城市片区、相对时间；精确坐标只参与一次距离计算，不写进记录，也不存轨迹。

## 局限

纯前端无后端，换设备即丢数据；瓦片依赖外部服务；点位与物种是演示数据，不是真实分布。源码：https://github.com/changxuelee-gif/night-atlas

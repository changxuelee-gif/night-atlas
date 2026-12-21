import { Compass, EyeOff, Info, ShieldCheck } from 'lucide-react';
import { usePageMeta } from '../hooks/useHashRoute';
import { PageFooter } from '../components/PageFooter';

const FAQS = [
  {
    q: '夜航生灵提供导航路线吗？',
    a: '不提供路线规划，只展示夜间观测点和公开匿名记录。',
  },
  {
    q: '每晚可以记录几种生物？',
    a: '每个本地日期发布一种当日物种，同一设备对该物种点亮一次。',
  },
  {
    q: '必须到达观测点才能点亮吗？',
    a: '原型默认距离不超过 300 米，评审时可使用模拟到达。',
  },
  {
    q: '我的精确位置会公开吗？',
    a: '不会，公开内容仅含匿名昵称、一句话、城市片区与时间。',
  },
  {
    q: '地图上的物种和观测点是真实的吗？',
    a: '当前为单城市可交互原型，内置示例数据，不构成生态分布结论。',
  },
];

const STEPS = [
  { title: '看今晚是谁', text: '进入地图先看今日物种卡：名称、学名、发光或发声标签，以及示例音效。' },
  { title: '挑一处微光', text: '在杭州、北京、上海、广州、深圳之间切换，每城提供 3 个示意观测点。' },
  { title: '完成位置校验', text: '获取真实位置并计算球面距离；300 米内可点亮，超出范围会显示差距。' },
  { title: '留下一句话', text: '2–60 字，自动生成匿名昵称，确认后公开在点位、城市动态与地图微光层。' },
];

export function AboutPage() {
  usePageMeta(
    '夜行手册｜夜航生灵',
    '夜航生灵怎么玩、如何处理位置与隐私、示例数据的边界，以及常见问题说明。',
  );

  return (
    <div className="page">
      <div className="page__inner">
        <nav className="breadcrumb" aria-label="面包屑">
          <a href="#/">夜航地图</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">夜行手册</span>
        </nav>

        <header className="page-head">
          <p className="eyebrow">Field Notes</p>
          <h1>夜行手册</h1>
          <p className="page-lead">
            夜航生灵是一款面向城市夜归人的匿名夜行记录地图，每天发布一种发光或发声生物，
            用户靠近示意观测点后，可用位置校验和一句话完成点亮。
          </p>
        </header>

        <section className="card prose" aria-labelledby="how-heading">
          <h2 id="how-heading">
            <Compass size={18} aria-hidden="true" /> 玩法
          </h2>
          <ol className="steps">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <span className="steps__index">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="card prose" aria-labelledby="privacy-heading">
          <h2 id="privacy-heading">
            <ShieldCheck size={18} aria-hidden="true" /> 位置与隐私
          </h2>
          <ul className="bullet-list">
            <li>定位仅用于计算你与观测点的距离，结果只保存在浏览器本地，不写入轨迹。</li>
            <li>公开记录只显示匿名昵称、一句话、城市与片区、相对时间，不展示精确坐标。</li>
            <li>匿名昵称由随机词与四位数字组成，不含设备标识、账号信息或你输入的内容。</li>
            <li>本原型没有登录与后端服务，所有记录只存在于当前浏览器。</li>
          </ul>
        </section>

        <section className="card prose" aria-labelledby="data-heading">
          <h2 id="data-heading">
            <Info size={18} aria-hidden="true" /> 示例数据声明
          </h2>
          <ul className="bullet-list">
            <li>内置五座城市，每城 3 个示意观测点，坐标与片区名称用于交互演示。</li>
            <li>物种说明与匿名记录由产品示例编辑整理，不代表真实观测覆盖或科学监测数据。</li>
            <li>「300 米」是原型演示阈值；每日一物种由本地日期确定，演示日期切换只影响本机。</li>
            <li>声音为 Web Audio 实时合成示意，不请求外部音频服务，也不还原真实声纹。</li>
          </ul>
          <p className="muted small">
            可引用事实：五城、每城至少三个示意点、300 米演示阈值、每日一物种、浏览器本地存储。
          </p>
        </section>

        <section className="card prose" aria-labelledby="faq-heading">
          <h2 id="faq-heading">
            <EyeOff size={18} aria-hidden="true" /> 常见问题
          </h2>
          <div className="faq">
            {FAQS.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="card prose">
          <h2>技术与版本</h2>
          <p>
            本页自述：纯前端高保真原型，Vite + React 18 + TypeScript，地图使用 Leaflet 与公开深色栅格底图，
            瓦片失败时自动降级为示意地图，点位交互不中断。
          </p>
          <p className="muted small">
            版本 v1.0.0 · 最近更新 2026-12-21 · 原型演示，数据非真实生态观测。
          </p>
          <div className="inline-row">
            <a className="button button--ghost button--sm" href="#/species">
              去物种图鉴
            </a>
            <a className="button button--primary button--sm" href="#/">
              回到夜航地图
            </a>
          </div>
        </section>

        <PageFooter />
      </div>
    </div>
  );
}

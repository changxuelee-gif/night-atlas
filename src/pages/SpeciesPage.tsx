import { ArrowUpRight, BookOpen, MapPin, Moon } from 'lucide-react';
import { SPECIES, SPECIES_TYPE_LABEL, activeMonthsLabel } from '../data/species';
import { CITIES, getCity } from '../data/cities';
import { getSitesBySpecies } from '../data/sites';
import { useNightAtlas } from '../hooks/useAppStore';
import { usePageMeta } from '../hooks/useHashRoute';
import { formatDateCN } from '../utils/date';
import { PageFooter } from '../components/PageFooter';

export function SpeciesPage() {
  const { state } = useNightAtlas();
  usePageMeta(
    '物种图鉴｜夜航生灵',
    '夜航生灵已发布物种的示例说明：黄缘萤、纺织娘、领角鸮、绿尾大蚕蛾与饰纹姬蛙，含发光发声特征与夜行提示。',
  );

  return (
    <div className="page">
      <div className="page__inner">
        <header className="page-head">
          <p className="eyebrow">Species Atlas</p>
          <h1>物种图鉴</h1>
          <p className="page-lead">
            这里只收录已经发布过的示例物种，说明来自产品编辑整理，不构成生态分布结论，也不伪造未解锁内容。
          </p>
          <p className="muted small">
            当前生效日期 {formatDateCN(state.dateKey)} · 今晚发布：
            {SPECIES.find((item) => item.id === state.speciesId)?.name}
          </p>
        </header>

        <div className="species-grid">
          {SPECIES.map((species) => {
            const isToday = species.id === state.speciesId;
            return (
              <article key={species.id} className={`card species-tile${isToday ? ' is-today' : ''}`}>
                <header className="card-head">
                  <div>
                    {isToday && <p className="eyebrow">今晚发布</p>}
                    <h2 className="species-name">{species.name}</h2>
                    <p className="latin">{species.latinName}</p>
                  </div>
                  <span className={`tag tag--${species.type}`}>{SPECIES_TYPE_LABEL[species.type]}</span>
                </header>
                <p className="species-desc">{species.description}</p>
                <p className="species-fact">{species.fact}</p>
                <p className="muted small">
                  活动时段：{activeMonthsLabel(species)} · 观测点场景：{species.siteTheme}
                </p>
                <a className="link-more" href={`#/species/${species.id}`}>
                  查看物种详情 <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </article>
            );
          })}
        </div>

        <section className="card prose">
          <h2>关于「已发布」</h2>
          <p>
            原型内置 5 个物种，按本地日期轮换发布；每个本地日期只发布一种。图鉴只展示这些已经出现过的内容，
            不会提前渲染尚未出现的物种卡片。
          </p>
          <a className="link-more" href="#/about">
            阅读夜行手册 <BookOpen size={14} aria-hidden="true" />
          </a>
        </section>

        <PageFooter />
      </div>
    </div>
  );
}

export function SpeciesDetailPage({ speciesId }: { speciesId: string }) {
  const { state, dispatch } = useNightAtlas();
  const species = SPECIES.find((item) => item.id === speciesId) ?? SPECIES[0];
  usePageMeta(
    `${species.name}｜夜航生灵`,
    `${species.name}（${species.latinName}）：${species.description} 夜航生灵示例物种说明。`,
  );

  const sites = getSitesBySpecies(species.id);
  const cityGroups = CITIES.map((city) => ({
    city,
    sites: sites.filter((site) => site.cityId === city.id),
  })).filter((group) => group.sites.length > 0);

  return (
    <div className="page">
      <div className="page__inner">
        <nav className="breadcrumb" aria-label="面包屑">
          <a href="#/">夜航地图</a>
          <span aria-hidden="true">/</span>
          <a href="#/species">物种图鉴</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{species.name}</span>
        </nav>

        <header className="page-head">
          <p className="eyebrow">
            {species.id === state.speciesId ? '今晚发布' : '已发布物种'} · {SPECIES_TYPE_LABEL[species.type]}
          </p>
          <h1>{species.name}</h1>
          <p className="latin latin--large">{species.latinName}</p>
          <p className="page-lead">{species.description}</p>
        </header>

        <section className="card prose">
          <h2>一行特征</h2>
          <p>{species.fact}</p>
          <dl className="species-meta">
            <div>
              <dt>活动时段</dt>
              <dd>{activeMonthsLabel(species)} · 日落后至凌晨</dd>
            </div>
            <div>
              <dt>观测提示</dt>
              <dd>{species.hint}</dd>
            </div>
            <div>
              <dt>示例音效</dt>
              <dd>Web Audio 实时合成，仅示意节奏与音色</dd>
            </div>
          </dl>
        </section>

        <section className="card">
          <header className="card-head card-head--tight">
            <h2 className="section-title">
              <MapPin size={15} aria-hidden="true" /> 各城示意观测点
            </h2>
            <span className="count-badge">{sites.length} 处</span>
          </header>
          <ul className="city-site-groups">
            {cityGroups.map(({ city, sites: citySites }) => (
              <li key={city.id}>
                <p className="city-site-groups__city">{getCity(city.id).name}</p>
                <ul>
                  {citySites.map((site) => (
                    <li key={site.id}>
                      <button
                        type="button"
                        className="button button--quiet button--sm"
                        onClick={() => {
                          dispatch({ type: 'set-city', cityId: city.id });
                          dispatch({ type: 'select-site', siteId: site.id });
                          window.location.hash = '/';
                        }}
                      >
                        {site.name} · {site.district}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="muted small">
            点位为虚构演示坐标，只用于取景与 300 米距离校验，不代表真实物种分布。
          </p>
        </section>

        <section className="card prose">
          <h2>今晚点亮它</h2>
          <p>
            回到地图，选择一处观测点，用「获取位置并点亮」或「模拟到达此处」完成位置校验，再写下一句话。
          </p>
          <a className="button button--primary button--sm" href="#/">
            <Moon size={15} aria-hidden="true" /> 回到夜航地图
          </a>
        </section>

        <PageFooter />
      </div>
    </div>
  );
}

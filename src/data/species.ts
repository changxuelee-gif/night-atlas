import type { Species } from '../types';

/**
 * 物种库为产品示例编辑内容，用于演示「每晚一种生灵」的发布规则，
 * 不作为任何生态观测或科学分布结论。
 */
export const SPECIES: Species[] = [
  {
    id: 'firefly',
    name: '黄缘萤',
    latinName: 'Luciola substriata',
    type: 'both',
    description: '翅端发光器在水岸草丛间脉冲闪亮，用一明一暗的节奏回应同伴。',
    fact: '它的闪光频率会随气温升高而加快，闷热的夜里更容易看到连续的绿色微光。',
    soundType: 'firefly',
    activeMonths: [4, 9],
    siteTheme: '芦苇栈道',
    hint: '沿水岸草尖缓慢扫视，留意间隔约一秒的单点闪光。',
  },
  {
    id: 'katydid',
    name: '纺织娘',
    latinName: 'Mecopoda elongata',
    type: 'sound',
    description: '雄虫把前翅举成角度摩擦发声，声音像老式织机，节奏稳定。',
    fact: '鸣声在 25℃ 左右最密集，气温下降后节奏会明显拉长。',
    soundType: 'katydid',
    activeMonths: [6, 10],
    siteTheme: '林间木栈',
    hint: '停在灌木外侧，先听连续三四声的「织布」节奏再定位。',
  },
  {
    id: 'owl',
    name: '领角鸮',
    latinName: 'Otus lettia',
    type: 'sound',
    description: '小型猫头鹰，黄昏后从树冠发出间隔数秒的低沉单音。',
    fact: '它并不迁徙，城市公园里的老树与密竹是白天的主要休息地。',
    soundType: 'owl',
    activeMonths: [1, 12],
    siteTheme: '老树昏光',
    hint: '抬头看老树中层的横枝，声音位置通常比视线更高。',
  },
  {
    id: 'moth',
    name: '绿尾大蚕蛾',
    latinName: 'Actias ningpoana',
    type: 'glow',
    description: '大型蛾类，翅面在路灯下泛出淡绿反光，尾突随风轻摆。',
    fact: '成虫口器退化不再进食，只在数个夜晚内完成交配与产卵。',
    soundType: 'moth',
    activeMonths: [4, 8],
    siteTheme: '灯下白墙',
    hint: '路灯下的白墙与叶背最容易看到翅面反光。',
  },
  {
    id: 'frog',
    name: '饰纹姬蛙',
    latinName: 'Microhyla fissipes',
    type: 'sound',
    description: '体长只有两三厘米，雨后在水塘边缘连成一片短促鸣叫。',
    fact: '鸣叫与降雨高度相关，雨停后的两三个小时最容易听到。',
    soundType: 'frog',
    activeMonths: [5, 9],
    siteTheme: '湿塘浅滩',
    hint: '靠近水塘边缘的浅草区，蹲低一点再听。',
  },
];

export const DEFAULT_SPECIES_ID = SPECIES[0].id;

export function getSpecies(speciesId: string): Species {
  return SPECIES.find((species) => species.id === speciesId) ?? SPECIES[0];
}

export const SPECIES_TYPE_LABEL: Record<Species['type'], string> = {
  glow: '发光',
  sound: '发声',
  both: '发光 · 发声',
};

export function activeMonthsLabel(species: Species): string {
  const [start, end] = species.activeMonths;
  return start === 1 && end === 12 ? '全年可闻' : `${start}–${end} 月`;
}

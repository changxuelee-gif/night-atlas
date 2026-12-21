import type { RecordItem } from '../types';
import { CITIES } from './cities';
import { SPECIES } from './species';
import { getSitesByCity, getTodaySites } from './sites';
import { hashString } from '../utils/hash';
import { minutesAgoIso, speciesIndexForDate } from '../utils/date';
import { generateAnonymousName } from '../utils/nickname';

/** 示例一句话文案池：口语、短、无身份信息 */
const SEED_CONTENTS = [
  '加完班走到水边，风是暖的，先不急着回家。',
  '关掉耳机才听见，原来这段路一直在响。',
  '今天没赶上晚霞，但赶上了这一点光。',
  '在这里站了三分钟，什么都没有说。',
  '第一次觉得，绕远路也不算什么损失。',
  '把手机放进口袋，声音就变得很大。',
  '想给谁发条消息，最后还是只留在这里。',
  '白天说不出口的话，交给了这段夜路。',
  '车灯很远，虫声很近。',
  '通知明天再说，今晚先听一会儿。',
  '路灯下的叶子在动，像是有人经过。',
  '心情一般，但夜色算是给足了。',
  '陪着声音走完这段路，就到小区门口了。',
  '不为什么，只是想让今晚留个记号。',
  '在城里也能听见这样的声音，有点意外。',
  '明天还要上班，先在这里停五分钟。',
];

/**
 * 示例匿名记录：随当前演示日期重新生成，时间相对此刻，
 * 只保存在内存中（不以本人记录身份写入 localStorage）。
 */
export function buildSeedRecords(dateKey: string, now: number = Date.now()): RecordItem[] {
  const records: RecordItem[] = [];
  const todayIndex = speciesIndexForDate(dateKey, SPECIES.length);
  const todaySpecies = SPECIES[todayIndex];

  CITIES.forEach((city, cityIndex) => {
    for (let slot = 0; slot < 3; slot += 1) {
      // 每城前两条属于当日物种，第三条来自物种库的另一个物种
      const species =
        slot < 2 ? todaySpecies : SPECIES[(todayIndex + slot + cityIndex) % SPECIES.length];
      const sites = getTodaySites(city.id, species.id);
      const fallback = getSitesByCity(city.id);
      const pool = sites.length > 0 ? sites : fallback;
      const site = pool[(slot + cityIndex) % pool.length];
      if (!site) continue;

      const seed = `${dateKey}-${city.id}-${slot}-${species.id}`;
      const minutes = [38, 187, 1_460][slot] + (hashString(seed) % 90) + cityIndex * 7;
      records.push({
        id: `seed-${seed}`,
        siteId: site.id,
        speciesId: species.id,
        anonymousName: generateAnonymousName(seed),
        content: SEED_CONTENTS[hashString(`${seed}:content`) % SEED_CONTENTS.length],
        createdAt: minutesAgoIso(minutes, now),
        distanceMeters: 40 + (hashString(`${seed}:distance`) % 240),
        isMine: false,
      });
    }
  });

  return records;
}

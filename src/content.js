export const THEMES = [
  {
    id: "acid-rain",
    title: "산성비와 숲 파괴",
    short: "산성비",
    summary: "산성화로 인한 숲과 생물 피해를 취재합니다.",
    prompt: "산성비가 숲, 토양, 호수에 주는 피해와 줄일 수 있는 행동을 써 보세요.",
    preset: "forest",
    color: "green"
  },
  {
    id: "ocean-acid",
    title: "지구 온난화와 바다 산성화",
    short: "바다 산성화",
    summary: "바다 생물과 산호가 겪는 변화를 뉴스로 전합니다.",
    prompt: "이산화탄소 증가, 바다 산성화, 해양 생태계 피해를 연결해 보세요.",
    preset: "ocean",
    color: "cyan"
  },
  {
    id: "climate-rain",
    title: "기후변화와 폭우",
    short: "폭우",
    summary: "기후변화로 심해지는 자연재해와 대비 행동을 다룹니다.",
    prompt: "폭우 피해와 안전한 마을을 위한 약속을 기사에 담아 보세요.",
    preset: "rain",
    color: "blue"
  },
  {
    id: "daily-action",
    title: "생활 속 기후 행동",
    short: "기후 행동",
    summary: "우리 반이 바로 실천할 수 있는 행동을 제안합니다.",
    prompt: "에너지 절약, 대중교통, 분리배출, 알리기 활동을 기사로 소개해 보세요.",
    preset: "action",
    color: "amber"
  }
];

export const IMAGE_PRESETS = {
  forest: {
    label: "산성비와 숲",
    caption: "산성비로 약해진 숲을 살펴보는 현장 그림",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760"><defs><linearGradient id="forest-sky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#dff6ea"/><stop offset="1" stop-color="#f7fbf3"/></linearGradient><linearGradient id="forest-hill" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#7ccf92"/><stop offset="1" stop-color="#1f7a43"/></linearGradient></defs><rect width="1200" height="760" fill="url(#forest-sky)"/><path d="M0 520C190 420 310 475 445 405c175-91 341 15 755-105v460H0Z" fill="#bbebc9"/><path d="M0 575c210-75 366-7 542-105 218-120 390 14 658-55v345H0Z" fill="url(#forest-hill)"/><g opacity=".9"><path d="m210 620 40-300 40 300Z" fill="#715936"/><path d="M250 250c-110 100-125 200 0 180 110 16 130-94 0-180Z" fill="#1f7a43"/><path d="m475 638 37-296 38 296Z" fill="#715936"/><path d="M515 290c-110 100-110 200-1 180 111 15 141-84 1-180Z" fill="#2f9657"/><path d="m765 630 41-300 40 300Z" fill="#715936"/><path d="M806 255c-121 110-114 215 4 193 115 20 130-88-4-193Z" fill="#17683c"/></g><g stroke="#4a5f4d" stroke-linecap="round" stroke-width="10" opacity=".38"><path d="M610 120c-12 58-28 88-58 128"/><path d="M690 90c-14 62-38 98-70 142"/><path d="M780 138c-22 44-54 92-76 140"/></g></svg>`
  },
  ocean: {
    label: "바다 산성화",
    caption: "산성화가 바다 생태계에 미치는 영향을 보여 주는 그림",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760"><defs><linearGradient id="ocean-sea" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#d8fbff"/><stop offset=".62" stop-color="#37abc5"/><stop offset="1" stop-color="#155e75"/></linearGradient></defs><rect width="1200" height="760" fill="url(#ocean-sea)"/><path d="M0 245c160-40 270 37 420-7 165-48 290 32 440-8 150-40 240 0 340-25v555H0Z" fill="#0e7490" opacity=".55"/><g fill="none" stroke="#e0fbff" stroke-linecap="round" stroke-width="8" opacity=".65"><path d="M90 360c100-50 180 50 280 0s180-50 280 0 180 50 280 0 250-45 340 0"/><path d="M0 495c95-35 170 45 265 5s165-42 255 5 185 40 280-8 175-42 285 3"/></g><g transform="translate(215 360)"><path d="M0 140c110-102 210-124 330-65-90 25-98 145-20 217-120 48-252-22-310-152Z" fill="#fef3c7" opacity=".86"/><path d="M74 132c61-52 131-58 192-27" fill="none" stroke="#b7822f" stroke-linecap="round" stroke-width="12"/></g><g transform="translate(720 420)" fill="#f8fafc" opacity=".88"><circle r="22"/><circle cx="42" cy="-44" r="15"/><circle cx="92" cy="-12" r="28"/><circle cx="140" cy="-74" r="12"/></g></svg>`
  },
  rain: {
    label: "기후변화와 폭우",
    caption: "기후변화로 강해진 폭우와 마을의 대비를 보여 주는 그림",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760"><defs><linearGradient id="rain-storm" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#dbeafe"/><stop offset=".48" stop-color="#93c5fd"/><stop offset="1" stop-color="#d9f99d"/></linearGradient></defs><rect width="1200" height="760" fill="url(#rain-storm)"/><path d="M0 565c190-55 335 45 510-30 210-90 370 0 690-63v288H0Z" fill="#65a30d" opacity=".66"/><path d="M0 618c170-28 290 27 430-11 190-52 410 21 770-37v190H0Z" fill="#0369a1" opacity=".42"/><g fill="#475569" opacity=".52"><ellipse cx="210" cy="170" rx="150" ry="60"/><ellipse cx="385" cy="155" rx="210" ry="75"/><ellipse cx="620" cy="170" rx="165" ry="60"/><ellipse cx="870" cy="135" rx="195" ry="72"/></g><g stroke="#f8fafc" stroke-linecap="round" stroke-width="12" opacity=".86"><path d="m215 260-40 88"/><path d="m350 245-50 125"/><path d="m520 255-52 125"/><path d="m730 238-40 117"/><path d="m905 230-45 130"/><path d="m1040 260-45 120"/></g><g transform="translate(235 452)"><path d="m0 130 120-95 125 95Z" fill="#92400e"/><rect x="38" y="130" width="170" height="115" fill="#fef3c7"/><rect x="90" y="170" width="52" height="75" fill="#60a5fa"/></g></svg>`
  },
  action: {
    label: "기후 행동",
    caption: "함께 실천하는 에너지 절약과 생활 속 기후 행동 그림",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760"><defs><linearGradient id="action-morning" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#ecfccb"/><stop offset=".54" stop-color="#dcfce7"/><stop offset="1" stop-color="#bae6fd"/></linearGradient></defs><rect width="1200" height="760" fill="url(#action-morning)"/><circle cx="995" cy="145" r="88" fill="#fde68a" opacity=".9"/><path d="M0 560c190-62 330 20 510-50 210-82 382 18 690-55v305H0Z" fill="#86efac"/><path d="M0 630c230-55 410 18 635-55 190-60 365 15 565-35v220H0Z" fill="#22c55e" opacity=".72"/><g transform="translate(285 305)" fill="none" stroke="#116433" stroke-linecap="round" stroke-linejoin="round" stroke-width="18"><path d="M178 228c-73-14-123-70-123-138 0-40 33-66 73-66s76 28 76 71-36 77-78 77"/><path d="M230 230c74-12 126-68 126-136 0-41-33-70-73-70s-76 28-76 71 36 77 78 77"/><path d="M205 176v129"/></g><g transform="translate(760 415)"><rect y="90" width="220" height="54" rx="18" fill="#14532d"/><circle cx="55" cy="156" r="28" fill="#0f172a"/><circle cx="165" cy="156" r="28" fill="#0f172a"/><path d="m30 90 58-66h66l51 66" fill="#bbf7d0"/></g></svg>`
  }
};

export const DEFAULT_COPY = {
  headline: "숲이 보내는 긴급 구조 요청",
  reporter: "6번 초록 기자",
  fact: "산성비는 나무와 호수 생물에게 피해를 줄 수 있습니다.",
  evidence: "관찰 자료에서 잎의 상태와 호수 생물의 변화를 확인했습니다.",
  importance: "환경이 계속 변하면 사람과 생물이 안전하게 살아가기 어려워집니다.",
  action: "가까운 거리는 걷고, 에너지를 아끼며, 환경 문제를 주변에 알리겠습니다.",
  source: "수업에서 제공한 환경 관찰 자료",
  imageCaption: "현장에서 살펴본 환경 피해 모습"
};

export function svgToDataUri(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
}

export function getPresetUrl(key) {
  return svgToDataUri(IMAGE_PRESETS[key]?.svg || IMAGE_PRESETS.forest.svg);
}

export function getTheme(id) {
  return THEMES.find((theme) => theme.id === id) || THEMES[0];
}

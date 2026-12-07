(() => {
  'use strict';

  /* ==================== CONSTANTS ==================== */
  const GAME_DURATION = 60.0;
  const CANDLE_INTERVAL = 0.4; // 0.4초마다 새 캔들 생성
  const INITIAL_CASH = 10_000_000;
  const INITIAL_PRICE = 100_000;
  const MIN_PRICE = 10_000;
  const MAX_HISTORY = 300;
  const STORAGE_KEY = 'chartSurfer60s_bestReturn_v1';
  const CHAR_STORAGE_KEY = 'chartSurfer60s_selectedChar_v1';

  const CHARACTERS = [
    {
      id: 'jensen',
      name: '젠슨 황',
      title: '가죽자켓 AI 황제',
      bgNeutral: '#17252A',
      bgHappy: '#3B181E',
      bgSad: '#132038',
      skin: '#F3C7A3',
      skinShadow: '#DFAC85',
      buyLines: ['GPU 풀가동 진입!', 'AI 웨이브 탑승!', '더 살수록 더 번다!'],
      happyLines: ['가죽자켓 불탄다! 🔥', '완벽한 어닝 서프라이즈!', '엔비디아급 수익!'],
      sadLines: ['칩 수율이 왜 이래... 😭', '잠깐 조정일 뿐이야...', '가죽자켓 젖는다...'],
    },
    {
      id: 'buffett',
      name: '워런 버핏',
      title: '오마하의 현인',
      bgNeutral: '#1E2430',
      bgHappy: '#3A1D1B',
      bgSad: '#152238',
      skin: '#F7D2BA',
      skinShadow: '#E3B79B',
      buyLines: ['공포에 매수한다.', '안전마진 확보!', '가치 투자 진입!'],
      happyLines: ['복리의 마법이지! ☕', '훌륭한 매매였어!', '코카콜라 한 잔!'],
      sadLines: ['원칙 1번을 어겼군... 😭', '시장이 비이성적이야...', '손절은 쓰구만...'],
    },
    {
      id: 'musk',
      name: '일론 머스크',
      title: '화성 갈끄니까',
      bgNeutral: '#191D2A',
      bgHappy: '#3B1822',
      bgSad: '#121E36',
      skin: '#F8D4BC',
      skinShadow: '#E2B89C',
      buyLines: ['화성 갈끄니까! 🚀', '로켓 엔진 점화!', '도지 파워 풀매수!'],
      happyLines: ['투 더 문!! 🚀✨', '트윗 한 줄의 위력!', '스페이스X급 상승!'],
      sadLines: ['로켓이 터졌어... 😭', '화성은 다음 기회에...', '아 내 시드머니...'],
    },
    {
      id: 'trump',
      name: '트럼프',
      title: '딜의 제왕',
      bgNeutral: '#1B2234',
      bgHappy: '#3E1C1A',
      bgSad: '#121F3A',
      skin: '#F4B684',
      skinShadow: '#DD9A67',
      buyLines: ['최고의 딜을 시작하지!', '강력 매수! HUGE!', '차트를 다시 위대하게!'],
      happyLines: ['엄청난 수익! TREMENDOUS!', '내가 말했지? 최고의 딜!', '역대급 승리야!'],
      sadLines: ['이건 가짜 차트야! 😭', '조작된 시장이야!', '유어 파이어드...'],
    },
  ];

  const COLORS = {
    bg: '#0D1117',
    panel: '#161B22',
    grid: 'rgba(48, 54, 61, 0.55)',
    gridText: '#8B949E',
    up: '#FF4D4F',
    down: '#3B82F6',
    gold: '#F0B90B',
    white: '#E6EDF3',
    axisBorder: '#30363D',
  };

  const NEWS_EVENTS = [
    // 호재 5종
    {
      type: 'good',
      badge: '속보 · 호재',
      headline: '연준 깜짝 50bp 금리 인하 단행… 위험자산 랠리 점화',
    },
    {
      type: 'good',
      badge: '속보 · 호재',
      headline: 'AI 반도체 분기 어닝 서프라이즈! 시장 예상치 대폭 상회',
    },
    {
      type: 'good',
      badge: '속보 · 호재',
      headline: '글로벌 빅테크 대규모 전략적 지분 투자 공식 발표',
    },
    {
      type: 'good',
      badge: '속보 · 호재',
      headline: '정부 증시 밸류업 파격 세제 혜택 확정, 외국인 순매수 폭증',
    },
    {
      type: 'good',
      badge: '속보 · 호재',
      headline: '차세대 전고체 배터리 핵심 원천 특허 세계 최초 승인',
    },
    // 악재 5종
    {
      type: 'bad',
      badge: '속보 · 악재',
      headline: '예상치 웃돈 미국 CPI 쇼크… 긴축 장기화 우려 확산',
    },
    {
      type: 'bad',
      badge: '속보 · 악재',
      headline: '외국인·기관 대규모 차익실현 매물 출회, 투심 급랭',
    },
    {
      type: 'bad',
      badge: '속보 · 악재',
      headline: '핵심 공급망 차질 및 주력 생산라인 일시 가동 중단 보도',
    },
    {
      type: 'bad',
      badge: '속보 · 악재',
      headline: '주요국 중앙은행 매파적 긴급 발언… 국채 금리 급등',
    },
    {
      type: 'bad',
      badge: '속보 · 악재',
      headline: '대형 헤지펀드 마진콜 및 연쇄 반대매매 우려 부각',
    },
  ];

  const INVESTOR_TIERS = [
    {
      minReturn: 30,
      name: '워런 버핏급 전설',
      comment: '시장을 읽는 눈이 신의 경지에 도달했습니다. 월스트리트가 주목합니다!',
    },
    {
      minReturn: 15,
      name: '피터 린치급 텐배거 헌터',
      comment: '추세의 파도를 완벽하게 타는 프로 트레이더의 감각입니다!',
    },
    {
      minReturn: 5,
      name: '하워드 막스급 리스크 마스터',
      comment: '날카로운 진입과 깔끔한 익절로 안정적인 수익을 챙겼습니다.',
    },
    {
      minReturn: 0,
      name: '인덱스 수호자',
      comment: '변동성 장세에서 원금을 지켜낸 것만으로도 상위권의 자질입니다.',
    },
    {
      minReturn: -10,
      name: '야수의 심장',
      comment: '공포에 매수했지만 타이밍이 살짝 일렀습니다. 다음 파도를 노려보세요!',
    },
    {
      minReturn: -Infinity,
      name: '한강 물온도 체크단',
      comment: '거친 변동성의 파도에 휩쓸렸습니다. 빠른 손절도 실력입니다!',
    },
  ];

  /* ==================== WEB AUDIO SYNTHESIZER ==================== */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    playTone({ type = 'sine', freqStart, freqEnd = null, duration = 0.1, gain = 0.14, delay = 0 }) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const amp = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }

      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain, now + 0.01);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(amp);
      amp.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playBuy() {
      // 경쾌한 매수 체결 클릭음
      this.playTone({ type: 'triangle', freqStart: 520, freqEnd: 820, duration: 0.065, gain: 0.15 });
      this.playTone({ type: 'sine', freqStart: 1040, duration: 0.05, gain: 0.08, delay: 0.02 });
    }

    playProfit() {
      // 익절: 경쾌한 상승 메이저 화음 (C5 - E5 - G5 - C6)
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        this.playTone({
          type: 'triangle',
          freqStart: freq,
          duration: 0.18,
          gain: 0.13,
          delay: idx * 0.045,
        });
      });
    }

    playLoss() {
      // 손절: 짧고 묵직한 저음 하강
      this.playTone({ type: 'sawtooth', freqStart: 220, freqEnd: 130, duration: 0.16, gain: 0.1 });
      this.playTone({ type: 'triangle', freqStart: 165, freqEnd: 110, duration: 0.2, gain: 0.12, delay: 0.05 });
    }

    playNews(isGood) {
      // 속보 등장 긴박한 방송 알림음
      const f1 = isGood ? 987.77 : 783.99;
      const f2 = isGood ? 1318.5 : 587.33;
      this.playTone({ type: 'square', freqStart: f1, duration: 0.075, gain: 0.07, delay: 0 });
      this.playTone({ type: 'square', freqStart: f2, duration: 0.075, gain: 0.07, delay: 0.095 });
      this.playTone({ type: 'square', freqStart: f1, duration: 0.075, gain: 0.07, delay: 0.19 });
      this.playTone({ type: 'square', freqStart: f2, duration: 0.12, gain: 0.08, delay: 0.285 });
    }

    playCountdownTick() {
      // 종료 5초 전 카운트다운 틱 소리
      this.playTone({ type: 'sine', freqStart: 920, freqEnd: 680, duration: 0.055, gain: 0.14 });
    }

    playFinish() {
      // 60초 장 마감 벨
      this.playTone({ type: 'triangle', freqStart: 659.25, duration: 0.22, gain: 0.14, delay: 0 });
      this.playTone({ type: 'triangle', freqStart: 880.0, duration: 0.35, gain: 0.14, delay: 0.12 });
    }
  }

  /* ==================== HELPERS ==================== */
  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function randNormal() {
    let u = 0;
    let v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  function formatKRW(value) {
    return `${Math.round(value).toLocaleString('ko-KR')}원`;
  }

  function formatSignedKRW(value) {
    const rounded = Math.round(value);
    const sign = rounded > 0 ? '+' : rounded < 0 ? '-' : '';
    return `${sign}${Math.abs(rounded).toLocaleString('ko-KR')}원`;
  }

  function formatPercent(value) {
    if (Math.abs(value) < 0.005) return '+0.00%';
    const sign = value > 0 ? '+' : '-';
    return `${sign}${Math.abs(value).toFixed(2)}%`;
  }

  function loadBestReturn() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        const parsed = parseFloat(raw);
        if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
          return parsed;
        }
      }
    } catch (_) {
      // ignore storage errors
    }
    return null;
  }

  function saveBestReturn(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value.toFixed(4));
    } catch (_) {
      // ignore storage errors
    }
  }

  function loadSelectedCharId() {
    try {
      const saved = localStorage.getItem(CHAR_STORAGE_KEY);
      if (saved && CHARACTERS.some((c) => c.id === saved)) {
        return saved;
      }
    } catch (_) {
      // ignore
    }
    return CHARACTERS[0].id;
  }

  function saveSelectedCharId(charId) {
    try {
      localStorage.setItem(CHAR_STORAGE_KEY, charId);
    } catch (_) {
      // ignore
    }
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /* ==================== WEBTOON SVG CHARACTER RENDERER ==================== */
  function renderCharacterSVG(charId, mood = 'neutral') {
    const ch = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
    const bg = mood === 'happy' ? ch.bgHappy : mood === 'sad' ? ch.bgSad : ch.bgNeutral;

    // Background comic effect
    let bgEffect = '';
    if (mood === 'happy') {
      bgEffect = `
        <circle cx="60" cy="62" r="50" fill="rgba(255, 77, 79, 0.2)" />
        <circle cx="60" cy="62" r="36" fill="rgba(240, 185, 11, 0.22)" />
        <g class="wt-sparkle" fill="#F0B90B" stroke="#111827" stroke-width="1.4">
          <path d="M18 22 L21 15 L24 22 L31 25 L24 28 L21 35 L18 28 L11 25 Z" />
          <path d="M97 26 L99 20 L101 26 L107 28 L101 30 L99 36 L97 30 L91 28 Z" />
          <circle cx="102" cy="54" r="3.2" fill="#FFE066" />
          <circle cx="16" cy="56" r="2.8" fill="#FF7875" />
        </g>
      `;
    } else if (mood === 'sad') {
      bgEffect = `
        <g stroke="#60A5FA" stroke-width="2" stroke-linecap="round" opacity="0.55">
          <line x1="16" y1="10" x2="16" y2="28" />
          <line x1="23" y1="14" x2="23" y2="34" />
          <line x1="97" y1="12" x2="97" y2="30" />
          <line x1="104" y1="16" x2="104" y2="36" />
        </g>
      `;
    } else if (mood === 'buy') {
      bgEffect = `
        <circle cx="60" cy="62" r="46" fill="rgba(240, 185, 11, 0.14)" />
      `;
    }

    // Outfit per character
    let outfit = '';
    if (charId === 'jensen') {
      // Iconic Black Leather Jacket
      outfit = `
        <path d="M18 122 C20 96 36 88 60 88 C84 88 100 96 102 122 Z" fill="#1F242D" stroke="#0D1117" stroke-width="3" />
        <path d="M46 89 L60 116 L74 89 Z" fill="#11151C" stroke="#0D1117" stroke-width="2" />
        <path d="M35 90 L52 108 L44 114 L29 98 Z" fill="#2E3643" stroke="#0D1117" stroke-width="2" />
        <path d="M85 90 L68 108 L76 114 L91 98 Z" fill="#2E3643" stroke="#0D1117" stroke-width="2" />
        <line x1="60" y1="104" x2="60" y2="122" stroke="#9CA3AF" stroke-width="2.2" stroke-dasharray="3 2" />
      `;
    } else if (charId === 'buffett') {
      // Classic Suit & Crimson Tie
      outfit = `
        <path d="M18 122 C20 96 36 88 60 88 C84 88 100 96 102 122 Z" fill="#374151" stroke="#0D1117" stroke-width="3" />
        <path d="M46 88 L60 118 L74 88 Z" fill="#F8FAFC" stroke="#0D1117" stroke-width="2" />
        <path d="M56 94 L64 94 L66 122 L54 122 Z" fill="#DC2626" stroke="#0D1117" stroke-width="2" />
        <polygon points="55,91 65,91 62,98 58,98" fill="#B91C1C" stroke="#0D1117" stroke-width="1.8" />
      `;
    } else if (charId === 'musk') {
      // Tech Dark Blazer & X Tee
      outfit = `
        <path d="M18 122 C20 96 36 88 60 88 C84 88 100 96 102 122 Z" fill="#1E293B" stroke="#0D1117" stroke-width="3" />
        <path d="M45 89 L60 120 L75 89 Z" fill="#0F172A" stroke="#0D1117" stroke-width="2" />
        <path d="M55 103 L65 113 M65 103 L55 113" stroke="#E2E8F0" stroke-width="2.5" stroke-linecap="round" />
      `;
    } else {
      // Trump Navy Suit & Bold Red Tie
      outfit = `
        <path d="M16 122 C18 95 36 88 60 88 C84 88 102 95 104 122 Z" fill="#1E3A8A" stroke="#0D1117" stroke-width="3" />
        <path d="M46 88 L60 119 L74 88 Z" fill="#FFFFFF" stroke="#0D1117" stroke-width="2" />
        <path d="M55 94 L65 94 L68 122 L52 122 Z" fill="#EF4444" stroke="#0D1117" stroke-width="2" />
        <polygon points="54,90 66,90 63,97 57,97" fill="#DC2626" stroke="#0D1117" stroke-width="1.8" />
      `;
    }

    // Hair per character (back + front)
    let hairBack = '';
    let hairFront = '';
    if (charId === 'jensen') {
      // Swept-back silver-grey hair
      hairBack = `<path d="M29 56 C27 30 40 20 60 20 C80 20 93 30 91 56 Z" fill="#9CA3AF" stroke="#0D1117" stroke-width="3" />`;
      hairFront = `
        <path d="M31 48 C32 27 46 19 62 20 C78 21 89 31 89 48 C83 37 73 34 60 34 C46 34 37 38 31 48 Z" fill="#D1D5DB" stroke="#0D1117" stroke-width="2.8" />
        <path d="M44 26 C52 24 64 24 73 27" stroke="#F9FAFB" stroke-width="2.5" stroke-linecap="round" fill="none" />
      `;
    } else if (charId === 'buffett') {
      // Fluffy white side hair
      hairBack = `
        <path d="M25 56 C22 40 30 27 42 25 C46 29 42 40 34 54 Z" fill="#F1F5F9" stroke="#0D1117" stroke-width="2.6" />
        <path d="M95 56 C98 40 90 27 78 25 C74 29 78 40 86 54 Z" fill="#F1F5F9" stroke="#0D1117" stroke-width="2.6" />
      `;
      hairFront = `
        <path d="M30 46 C27 36 33 27 44 27 C42 33 38 38 34 45 Z" fill="#FFFFFF" stroke="#0D1117" stroke-width="2.4" />
        <path d="M90 46 C93 36 87 27 76 27 C78 33 82 38 86 45 Z" fill="#FFFFFF" stroke="#0D1117" stroke-width="2.4" />
        <path d="M48 25 C55 21 65 21 72 25" stroke="#CBD5E1" stroke-width="2.4" stroke-linecap="round" fill="none" />
      `;
    } else if (charId === 'musk') {
      // Sculpted dark brown hair
      hairBack = `<path d="M29 55 C28 29 41 19 60 19 C79 19 92 29 91 55 Z" fill="#3B2F2F" stroke="#0D1117" stroke-width="3" />`;
      hairFront = `
        <path d="M30 49 C31 28 45 19 64 20 C81 21 90 32 89 49 C84 39 74 34 61 35 C49 36 39 39 30 49 Z" fill="#4A3B38" stroke="#0D1117" stroke-width="2.8" />
        <path d="M46 27 C55 24 67 25 75 29" stroke="#78635E" stroke-width="2.4" stroke-linecap="round" fill="none" />
      `;
    } else {
      // Iconic golden swoop hair
      hairBack = `<path d="M27 54 C25 27 40 16 62 16 C83 16 95 29 91 54 Z" fill="#EAB308" stroke="#0D1117" stroke-width="3" />`;
      hairFront = `
        <path d="M27 47 C26 24 44 13 68 15 C84 17 95 27 92 43 C85 33 74 32 58 35 C44 38 35 41 27 47 Z" fill="#FACC15" stroke="#0D1117" stroke-width="2.8" />
        <path d="M37 28 C52 20 71 20 84 26" stroke="#FEF08A" stroke-width="3" stroke-linecap="round" fill="none" />
      `;
    }

    // Facial expressions (eyes, brows, mouth, blush/tears)
    let faceExpr = '';
    const browColor = charId === 'trump' ? '#CA8A04' : charId === 'buffett' ? '#94A3B8' : '#1F2937';

    if (mood === 'happy') {
      // Big joyful webtoon laughing expression (^ ^ eyes, rosy cheeks, wide grin)
      faceExpr = `
        <ellipse cx="41" cy="65" rx="6.5" ry="3.8" fill="#FF7875" opacity="0.55" />
        <ellipse cx="79" cy="65" rx="6.5" ry="3.8" fill="#FF7875" opacity="0.55" />
        <path d="M39 50 Q46 44 53 49" stroke="${browColor}" stroke-width="2.6" stroke-linecap="round" fill="none" />
        <path d="M67 49 Q74 44 81 50" stroke="${browColor}" stroke-width="2.6" stroke-linecap="round" fill="none" />
        <path d="M40 59 Q46 51 52 59" stroke="#111827" stroke-width="3" stroke-linecap="round" fill="none" />
        <path d="M68 59 Q74 51 80 59" stroke="#111827" stroke-width="3" stroke-linecap="round" fill="none" />
        <path d="M48 70 Q60 85 72 70 Z" fill="#991B1B" stroke="#111827" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M51 71 L69 71 L67 74 L53 74 Z" fill="#FFFFFF" />
        <path d="M54 78 Q60 74 66 78 Q60 82 54 78 Z" fill="#FB7185" />
      `;
    } else if (mood === 'sad') {
      // Dramatic webtoon crying expression (gloom forehead, weeping eyes + animated tears, quivering mouth)
      faceExpr = `
        <path d="M33 44 C38 30 82 30 87 44 L87 54 L33 54 Z" fill="rgba(30, 64, 175, 0.22)" />
        <path d="M39 51 Q46 49 52 46" stroke="${browColor}" stroke-width="2.6" stroke-linecap="round" fill="none" />
        <path d="M68 46 Q74 49 81 51" stroke="${browColor}" stroke-width="2.6" stroke-linecap="round" fill="none" />
        <g class="wt-tear">
          <path d="M42 61 L42 82" stroke="#60A5FA" stroke-width="4.5" stroke-linecap="round" opacity="0.88" />
          <path d="M78 61 L78 82" stroke="#60A5FA" stroke-width="4.5" stroke-linecap="round" opacity="0.88" />
          <circle cx="42" cy="86" r="2.6" fill="#93C5FD" />
          <circle cx="78" cy="86" r="2.6" fill="#93C5FD" />
        </g>
        <path d="M39 57 L53 57 M46 57 L46 62" stroke="#111827" stroke-width="2.8" stroke-linecap="round" fill="none" />
        <path d="M67 57 L81 57 M74 57 L74 62" stroke="#111827" stroke-width="2.8" stroke-linecap="round" fill="none" />
        <ellipse cx="46" cy="61" rx="5.5" ry="2.4" fill="#93C5FD" opacity="0.85" />
        <ellipse cx="74" cy="61" rx="5.5" ry="2.4" fill="#93C5FD" opacity="0.85" />
        <path d="M51 77 Q55 71 60 74 Q65 71 69 77" stroke="#111827" stroke-width="2.6" stroke-linecap="round" fill="none" />
      `;
    } else if (mood === 'buy') {
      // Focused / determined entry expression
      faceExpr = `
        <path d="M39 48 L53 52" stroke="${browColor}" stroke-width="2.8" stroke-linecap="round" />
        <path d="M81 48 L67 52" stroke="${browColor}" stroke-width="2.8" stroke-linecap="round" />
        <circle cx="46" cy="58" r="3.6" fill="#111827" />
        <circle cx="74" cy="58" r="3.6" fill="#111827" />
        <circle cx="47.2" cy="56.8" r="1.3" fill="#FFFFFF" />
        <circle cx="75.2" cy="56.8" r="1.3" fill="#FFFFFF" />
        <path d="M52 74 Q60 77 69 72" stroke="#111827" stroke-width="2.6" stroke-linecap="round" fill="none" />
      `;
    } else {
      // Neutral confident webtoon expression
      faceExpr = `
        <path d="M39 50 Q46 47 53 50" stroke="${browColor}" stroke-width="2.6" stroke-linecap="round" fill="none" />
        <path d="M67 50 Q74 47 81 50" stroke="${browColor}" stroke-width="2.6" stroke-linecap="round" fill="none" />
        <circle cx="46" cy="58" r="3.4" fill="#111827" />
        <circle cx="74" cy="58" r="3.4" fill="#111827" />
        <circle cx="47.2" cy="56.8" r="1.2" fill="#FFFFFF" />
        <circle cx="75.2" cy="56.8" r="1.2" fill="#FFFFFF" />
        <path d="M51 73 Q60 79 69 73" stroke="#111827" stroke-width="2.5" stroke-linecap="round" fill="none" />
      `;
    }

    // Glasses for Jensen & Buffett
    let glasses = '';
    if (charId === 'jensen') {
      glasses = `
        <g fill="rgba(255,255,255,0.12)" stroke="#111827" stroke-width="2.2">
          <rect x="36" y="52" width="19" height="12" rx="4" />
          <rect x="65" y="52" width="19" height="12" rx="4" />
          <line x1="55" y1="57" x2="65" y2="57" />
        </g>
      `;
    } else if (charId === 'buffett') {
      glasses = `
        <g fill="rgba(255,255,255,0.14)" stroke="#475569" stroke-width="2.2">
          <circle cx="46" cy="58" r="9.5" />
          <circle cx="74" cy="58" r="9.5" />
          <line x1="55.5" y1="58" x2="64.5" y2="58" />
        </g>
      `;
    }

    return `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="120" height="120" fill="${bg}" />
        ${bgEffect}
        ${outfit}
        <!-- Neck -->
        <rect x="51" y="78" width="18" height="16" rx="6" fill="${ch.skinShadow}" stroke="#0D1117" stroke-width="2.6" />
        ${hairBack}
        <!-- Ears -->
        <circle cx="31" cy="60" r="6" fill="${ch.skin}" stroke="#0D1117" stroke-width="2.6" />
        <circle cx="89" cy="60" r="6" fill="${ch.skin}" stroke="#0D1117" stroke-width="2.6" />
        <!-- Head -->
        <rect x="32" y="29" width="56" height="58" rx="26" fill="${ch.skin}" stroke="#0D1117" stroke-width="3" />
        <!-- Subtle cel-shade chin shadow -->
        <path d="M40 80 Q60 89 80 80 Q72 86 60 86 Q48 86 40 80 Z" fill="${ch.skinShadow}" opacity="0.65" />
        <!-- Nose -->
        <path d="M60 60 L58 66 L62 66" stroke="#8C5A3C" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.7" />
        ${faceExpr}
        ${glasses}
        ${hairFront}
      </svg>
    `;
  }

  /* ==================== DOM ELEMENTS ==================== */
  const el = {
    liveDot: document.getElementById('liveDot'),
    timerCard: document.getElementById('timerCard'),
    timerValue: document.getElementById('timerValue'),
    equityValue: document.getElementById('equityValue'),
    returnValue: document.getElementById('returnValue'),
    bestValue: document.getElementById('bestValue'),
    restartHudBtn: document.getElementById('restartHudBtn'),
    muteBtn: document.getElementById('muteBtn'),
    muteIcon: document.getElementById('muteIcon'),
    muteText: document.getElementById('muteText'),

    newsBanner: document.getElementById('newsBanner'),
    newsBadge: document.getElementById('newsBadge'),
    newsText: document.getElementById('newsText'),
    newsProgressBar: document.getElementById('newsProgressBar'),

    chartStage: document.getElementById('chartStage'),
    canvas: document.getElementById('chartCanvas'),
    positionChip: document.getElementById('positionChip'),
    chipTag: document.getElementById('chipTag'),
    chipEntryPrice: document.getElementById('chipEntryPrice'),
    chipUnrealized: document.getElementById('chipUnrealized'),

    startOverlay: document.getElementById('startOverlay'),
    startOverlayBtn: document.getElementById('startOverlayBtn'),
    charSelectGrid: document.getElementById('charSelectGrid'),

    charCam: document.getElementById('charCam'),
    charFrame: document.getElementById('charFrame'),
    charAvatar: document.getElementById('charAvatar'),
    charCamName: document.getElementById('charCamName'),
    charMoodTag: document.getElementById('charMoodTag'),
    charBubble: document.getElementById('charBubble'),

    leverageToggle: document.getElementById('leverageToggle'),
    lev1Btn: document.getElementById('lev1Btn'),
    lev2Btn: document.getElementById('lev2Btn'),
    actionBtn: document.getElementById('actionBtn'),
    actionMainText: document.getElementById('actionMainText'),
    actionSubText: document.getElementById('actionSubText'),
    miniStats: document.getElementById('miniStats'),

    resultModal: document.getElementById('resultModal'),
    newRecordBadge: document.getElementById('newRecordBadge'),
    modalCharAvatar: document.getElementById('modalCharAvatar'),
    tierBadge: document.getElementById('tierBadge'),
    tierComment: document.getElementById('tierComment'),
    resFinalEquity: document.getElementById('resFinalEquity'),
    resTotalReturn: document.getElementById('resTotalReturn'),
    resTradeCount: document.getElementById('resTradeCount'),
    resWinRate: document.getElementById('resWinRate'),
    reviewChartCanvas: document.getElementById('reviewChartCanvas'),
    shareResultBtn: document.getElementById('shareResultBtn'),
    shareBtnText: document.getElementById('shareBtnText'),
    saveImageBtn: document.getElementById('saveImageBtn'),
    shareToast: document.getElementById('shareToast'),
    changeCharBtn: document.getElementById('changeCharBtn'),
    retryBtn: document.getElementById('retryBtn'),
  };

  const ctx = el.canvas.getContext('2d');
  const sound = new SoundEngine();

  /* ==================== GAME STATE ==================== */
  const state = {
    phase: 'READY', // 'READY' | 'PLAYING' | 'ENDED'
    timeLeft: GAME_DURATION,
    elapsed: 0,
    lastCountdownSec: 6,

    cash: INITIAL_CASH,
    leverage: 1, // 1: 현물, 2: 레버리지
    position: null, // { entryPrice, principal, leverage, buyCandleId }
    tradeCount: 0,
    winCount: 0,
    trades: [], // { buyCandleId, buyPrice, sellCandleId, sellPrice, returnPct, leverage }
    bestReturn: loadBestReturn(),

    selectedCharId: loadSelectedCharId(),
    charMood: 'neutral',
    charMoodTimer: 0,

    candles: [],
    sessionStartCandleId: 1,
    nextCandleId: 1,
    candleTimer: 0,
    currentPrice: INITIAL_PRICE,
    momentum: 0,

    markers: [], // { type: 'B' | 'S', candleId, price, returnPct? }
    floatingTexts: [], // { candleId, price, returnPct, profitKrw, age, maxAge }

    activeNews: null, // { type, badge, headline, duration, remaining }
    nextNewsAt: 11,
    lastNewsIndex: -1,

    viewMin: INITIAL_PRICE * 0.95,
    viewMax: INITIAL_PRICE * 1.05,
    canvasWidth: 800,
    canvasHeight: 400,
    lastFrameTime: 0,
    lastReport: null,
  };

  /* ==================== MARKET SIMULATION ==================== */
  function seedInitialCandles() {
    state.candles = [];
    state.markers = [];
    state.floatingTexts = [];
    state.nextCandleId = 1;
    state.candleTimer = 0;
    state.momentum = 0;

    let price = INITIAL_PRICE;
    let mom = 0;
    const seedCount = 42;

    for (let i = 0; i < seedCount; i++) {
      const open = price;
      let high = open;
      let low = open;
      let close = open;

      // 4 sub-steps per historical candle for natural wicks
      for (let s = 0; s < 4; s++) {
        mom = mom * 0.86 + randNormal() * 0.0022;
        const pctChange = mom + randNormal() * 0.0038;
        close = Math.max(MIN_PRICE, close * (1 + pctChange));
        if (close > high) high = close;
        if (close < low) low = close;
      }

      const rangePct = (high - low) / open;
      const volume = Math.round(120 + rangePct * 18000 + Math.random() * 140);

      state.candles.push({
        id: state.nextCandleId++,
        open,
        high,
        low,
        close,
        volume,
      });

      price = close;
    }

    state.currentPrice = price;
    state.momentum = mom;
    snapPriceViewport();
  }

  function snapPriceViewport() {
    const { minP, maxP } = getVisiblePriceBounds();
    state.viewMin = minP;
    state.viewMax = maxP;
  }

  function getVisibleSlotCount() {
    const isCompact = state.canvasWidth < 520;
    const axisW = isCompact ? 66 : 88;
    const plotWidth = Math.max(150, state.canvasWidth - axisW);
    const pxPerSlot = isCompact ? 11.5 : 15;
    return Math.max(20, Math.min(56, Math.floor(plotWidth / pxPerSlot)));
  }

  function getVisiblePriceBounds() {
    const slots = getVisibleSlotCount();
    const slice = state.candles.slice(-Math.min(state.candles.length, slots + 2));

    let minP = Infinity;
    let maxP = -Infinity;
    for (const c of slice) {
      if (c.low < minP) minP = c.low;
      if (c.high > maxP) maxP = c.high;
    }

    if (state.position) {
      if (state.position.entryPrice < minP) minP = state.position.entryPrice;
      if (state.position.entryPrice > maxP) maxP = state.position.entryPrice;
    }

    if (!Number.isFinite(minP) || !Number.isFinite(maxP)) {
      minP = INITIAL_PRICE * 0.96;
      maxP = INITIAL_PRICE * 1.04;
    }

    const span = Math.max(maxP - minP, state.currentPrice * 0.025);
    const pad = span * 0.16;
    return { minP: minP - pad, maxP: maxP + pad };
  }

  function stepMarket(dt) {
    const activeCandle = state.candles[state.candles.length - 1];
    if (!activeCandle) return;

    // 1. 뉴스 이벤트 업데이트
    if (state.activeNews) {
      state.activeNews.remaining -= dt;
      if (state.activeNews.remaining <= 0) {
        clearNewsBanner();
      } else {
        const pct = Math.max(0, (state.activeNews.remaining / state.activeNews.duration) * 100);
        el.newsProgressBar.style.width = `${pct.toFixed(1)}%`;
      }
    } else if (state.elapsed >= state.nextNewsAt && state.timeLeft > 2.5) {
      triggerBreakingNews();
    }

    // 2. 가격 랜덤 워크 + 모멘텀 + 뉴스 추세 계산
    const newsDir = state.activeNews ? (state.activeNews.type === 'good' ? 1 : -1) : 0;
    const volMult = state.activeNews ? 2.15 : 1.0;

    // 모멘텀 업데이트 (OU 프로세스 + 간헐적 파동)
    const decay = Math.exp(-1.7 * dt);
    state.momentum = state.momentum * decay + randNormal() * 0.016 * Math.sqrt(dt);

    // 평상시에도 가끔 자연스러운 파동 전환
    if (!state.activeNews && Math.random() < 0.35 * dt) {
      state.momentum += randNormal() * 0.014;
    }

    // 과도한 모멘텀 클램핑
    state.momentum = Math.max(-0.045, Math.min(0.045, state.momentum));

    // 약한 평균 회귀 (가격이 너무 극단으로 치우치지 않게)
    const logDev = Math.log(state.currentPrice / INITIAL_PRICE);
    const meanRevert = -logDev * 0.012;

    const newsDrift = newsDir * 0.029;
    const baseVolatility = 0.0145 * volMult;

    const pctStep = (state.momentum + newsDrift + meanRevert) * dt + randNormal() * baseVolatility * Math.sqrt(dt);
    state.currentPrice = Math.max(MIN_PRICE, state.currentPrice * (1 + pctStep));

    // 현재 캔들 갱신
    activeCandle.close = state.currentPrice;
    if (state.currentPrice > activeCandle.high) activeCandle.high = state.currentPrice;
    if (state.currentPrice < activeCandle.low) activeCandle.low = state.currentPrice;
    activeCandle.volume += Math.abs(pctStep) * 16000 + dt * 45 * volMult;

    // 3. 0.4초마다 새 캔들 생성
    state.candleTimer += dt;
    while (state.candleTimer >= CANDLE_INTERVAL) {
      state.candleTimer -= CANDLE_INTERVAL;
      const open = state.currentPrice;
      state.candles.push({
        id: state.nextCandleId++,
        open,
        high: open,
        low: open,
        close: open,
        volume: 60 + Math.random() * 80,
      });

      if (state.candles.length > MAX_HISTORY) {
        const removed = state.candles.shift();
        const minId = removed ? removed.id : 0;
        state.markers = state.markers.filter((m) => m.candleId > minId);
      }
    }
  }

  /* ==================== BREAKING NEWS ==================== */
  function triggerBreakingNews() {
    let idx = Math.floor(Math.random() * NEWS_EVENTS.length);
    if (idx === state.lastNewsIndex) {
      idx = (idx + 1 + Math.floor(Math.random() * (NEWS_EVENTS.length - 1))) % NEWS_EVENTS.length;
    }
    state.lastNewsIndex = idx;

    const item = NEWS_EVENTS[idx];
    const duration = randRange(4.0, 5.0);
    state.activeNews = {
      ...item,
      duration,
      remaining: duration,
    };

    // 다음 속보는 현재 시점 기준 10~15초 후
    state.nextNewsAt = state.elapsed + randRange(10.0, 15.0);

    // 배너 UI 및 깜빡임 애니메이션 재실행
    el.newsBanner.classList.remove('breaking-good', 'breaking-bad');
    void el.newsBanner.offsetWidth; // reflow to restart CSS flash animation
    el.newsBanner.classList.add(item.type === 'good' ? 'breaking-good' : 'breaking-bad');
    el.newsBadge.textContent = item.badge;
    el.newsText.textContent = item.headline;
    el.newsProgressBar.style.width = '100%';

    sound.playNews(item.type === 'good');
  }

  function clearNewsBanner(idleMessage) {
    state.activeNews = null;
    el.newsBanner.classList.remove('breaking-good', 'breaking-bad');
    el.newsBadge.textContent = 'LIVE';
    el.newsText.textContent =
      idleMessage || '실시간 호가 수신 중 · 돌발 뉴스와 추세 전환을 주시하세요.';
    el.newsProgressBar.style.width = '0%';
  }

  /* ==================== CHARACTER SELECTION & REACTIONS ==================== */
  function getSelectedCharacter() {
    return CHARACTERS.find((c) => c.id === state.selectedCharId) || CHARACTERS[0];
  }

  function renderCharacterSelector() {
    el.charSelectGrid.innerHTML = '';
    CHARACTERS.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `char-card${ch.id === state.selectedCharId ? ' selected' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', ch.id === state.selectedCharId ? 'true' : 'false');
      btn.dataset.charId = ch.id;
      btn.innerHTML = `
        <span class="char-card-key">${idx + 1}</span>
        <div class="char-card-svg">${renderCharacterSVG(ch.id, 'neutral')}</div>
        <span class="char-card-name">${ch.name}</span>
        <span class="char-card-title">${ch.title}</span>
      `;
      btn.addEventListener('click', () => {
        btn.blur();
        selectCharacter(ch.id);
      });
      el.charSelectGrid.appendChild(btn);
    });
  }

  function selectCharacter(charId) {
    if (!CHARACTERS.some((c) => c.id === charId)) return;
    state.selectedCharId = charId;
    saveSelectedCharId(charId);

    const cards = el.charSelectGrid.querySelectorAll('.char-card');
    cards.forEach((card) => {
      const isSelected = card.dataset.charId === charId;
      card.classList.toggle('selected', isSelected);
      card.setAttribute('aria-checked', isSelected ? 'true' : 'false');
    });

    sound.playBuy();
    syncCharacterCam('neutral', '관망 중', null, 0);
  }

  function syncCharacterCam(mood, moodLabel, bubbleText = null, duration = 0) {
    const ch = getSelectedCharacter();
    state.charMood = mood;
    state.charMoodTimer = duration;

    el.charCamName.textContent = ch.name;
    el.charMoodTag.textContent = moodLabel;
    el.charAvatar.innerHTML = renderCharacterSVG(ch.id, mood);

    // Re-trigger frame animation cleanly
    el.charFrame.classList.remove('mood-happy', 'mood-sad', 'mood-buy');
    void el.charFrame.offsetWidth;
    if (mood === 'happy') el.charFrame.classList.add('mood-happy');
    else if (mood === 'sad') el.charFrame.classList.add('mood-sad');
    else if (mood === 'buy') el.charFrame.classList.add('mood-buy');

    if (bubbleText) {
      el.charBubble.textContent = bubbleText;
      el.charBubble.className = `char-bubble${
        mood === 'happy' ? ' bubble-happy' : mood === 'sad' ? ' bubble-sad' : ''
      }`;
      void el.charBubble.offsetWidth;
    } else {
      el.charBubble.className = 'char-bubble hidden';
    }
  }

  function triggerBuyReaction() {
    const ch = getSelectedCharacter();
    syncCharacterCam('buy', '포지션 진입', pickRandom(ch.buyLines), 1.6);
  }

  function triggerSellReaction(returnPct) {
    const ch = getSelectedCharacter();
    if (returnPct >= 0) {
      syncCharacterCam('happy', `익절 ${formatPercent(returnPct)}`, pickRandom(ch.happyLines), 2.6);
    } else {
      syncCharacterCam('sad', `손절 ${formatPercent(returnPct)}`, pickRandom(ch.sadLines), 2.6);
    }
  }

  function updateCharacterReaction(dt) {
    if (state.charMoodTimer > 0) {
      state.charMoodTimer -= dt;
      if (state.charMoodTimer <= 0) {
        state.charMoodTimer = 0;
        if (state.position && state.phase === 'PLAYING') {
          syncCharacterCam('buy', '보유 중', null, 0);
        } else {
          syncCharacterCam('neutral', '관망 중', null, 0);
        }
      }
    }
  }

  /* ==================== TRADING LOGIC ==================== */
  function setLeverage(lev) {
    if (state.position) return; // 포지션 보유 중에는 배율 변경 잠금
    if (lev !== 1 && lev !== 2) return;
    if (state.leverage === lev) return;
    state.leverage = lev;
    sound.playBuy();
    updateHUD();
  }

  function getTotalEquity() {
    if (state.position) {
      const rawReturn = (state.currentPrice - state.position.entryPrice) / state.position.entryPrice;
      const levReturn = rawReturn * state.position.leverage;
      return Math.max(0, state.position.principal * (1 + levReturn));
    }
    return state.cash;
  }

  function getTotalReturnPct() {
    return ((getTotalEquity() - INITIAL_CASH) / INITIAL_CASH) * 100;
  }

  function getUnrealizedPct() {
    if (!state.position) return 0;
    const rawReturn = (state.currentPrice - state.position.entryPrice) / state.position.entryPrice;
    return Math.max(-100, rawReturn * state.position.leverage * 100);
  }

  function getUnrealizedKRW() {
    if (!state.position) return 0;
    return getTotalEquity() - state.position.principal;
  }

  function executeBuy() {
    if (state.position || state.cash <= 0) return;

    const entryPrice = state.currentPrice;
    const principal = state.cash;
    const currentCandle = state.candles[state.candles.length - 1];

    state.position = {
      entryPrice,
      principal,
      leverage: state.leverage,
      buyCandleId: currentCandle.id,
    };
    state.cash = 0;

    state.markers.push({
      type: 'B',
      candleId: currentCandle.id,
      price: entryPrice,
      leverage: state.leverage,
    });

    sound.playBuy();
    triggerBuyReaction();
    updateHUD();
  }

  function executeSell(isAutoClose = false) {
    if (!state.position) return;

    const sellPrice = state.currentPrice;
    const proceeds = getTotalEquity();
    const profitKrw = proceeds - state.position.principal;
    const returnPct = getUnrealizedPct();
    const buyCandleId = state.position.buyCandleId;
    const buyPrice = state.position.entryPrice;
    const posLeverage = state.position.leverage;
    const currentCandle = state.candles[state.candles.length - 1];

    state.cash = proceeds;
    state.position = null;
    state.tradeCount += 1;
    if (returnPct > 0) {
      state.winCount += 1;
    }

    state.trades.push({
      buyCandleId,
      buyPrice,
      sellCandleId: currentCandle.id,
      sellPrice,
      returnPct,
      leverage: posLeverage,
    });

    state.markers.push({
      type: 'S',
      candleId: currentCandle.id,
      price: sellPrice,
      returnPct,
      leverage: posLeverage,
    });

    state.floatingTexts.push({
      candleId: currentCandle.id,
      price: sellPrice,
      returnPct,
      profitKrw,
      age: 0,
      maxAge: 1.45,
    });

    if (!isAutoClose) {
      if (returnPct >= 0) {
        sound.playProfit();
      } else {
        sound.playLoss();
      }
      triggerSellReaction(returnPct);
    }

    updateHUD();
  }

  function handlePrimaryAction() {
    sound.init();

    if (state.phase === 'READY') {
      startGame();
      return;
    }

    if (state.phase === 'PLAYING') {
      if (!state.position) {
        executeBuy();
      } else {
        executeSell(false);
      }
    }
  }

  /* ==================== GAME LIFECYCLE ==================== */
  function resetToReady() {
    state.phase = 'READY';
    state.timeLeft = GAME_DURATION;
    state.elapsed = 0;
    state.lastCountdownSec = 6;
    state.cash = INITIAL_CASH;
    state.position = null;
    state.tradeCount = 0;
    state.winCount = 0;
    state.trades = [];
    state.activeNews = null;
    state.nextNewsAt = randRange(10.0, 14.0);

    seedInitialCandles();
    state.sessionStartCandleId = state.candles[state.candles.length - 1].id;

    el.liveDot.classList.remove('active');
    el.timerCard.classList.remove('urgent');
    el.resultModal.classList.add('hidden');
    el.shareToast.classList.add('hidden');
    el.charCam.classList.add('hidden');
    el.startOverlay.classList.remove('hidden');
    clearNewsBanner('실시간 시세 대기 중 · Space 또는 하단 버튼을 눌러 60초 트레이딩을 시작하세요.');
    el.newsBadge.textContent = 'MARKET';

    syncCharacterCam('neutral', '관망 중', null, 0);
    updateHUD();
  }

  function startGame() {
    sound.init();
    state.phase = 'PLAYING';
    state.timeLeft = GAME_DURATION;
    state.elapsed = 0;
    state.lastCountdownSec = 6;
    state.cash = INITIAL_CASH;
    state.position = null;
    state.tradeCount = 0;
    state.winCount = 0;
    state.trades = [];
    state.activeNews = null;
    state.nextNewsAt = randRange(10.0, 14.0);

    seedInitialCandles();
    state.sessionStartCandleId = state.candles[state.candles.length - 1].id;

    el.liveDot.classList.add('active');
    el.timerCard.classList.remove('urgent');
    el.resultModal.classList.add('hidden');
    el.shareToast.classList.add('hidden');
    el.startOverlay.classList.add('hidden');
    el.charCam.classList.remove('hidden');
    syncCharacterCam('neutral', '관망 중', null, 0);
    clearNewsBanner();

    updateHUD();
  }

  function endGame() {
    if (state.phase === 'ENDED') return;
    state.phase = 'ENDED';
    state.timeLeft = 0;

    // 보유 중이었다면 마감가로 자동 정산
    if (state.position) {
      executeSell(true);
    }

    el.liveDot.classList.remove('active');
    el.timerCard.classList.remove('urgent');
    clearNewsBanner('60초 장 마감! 최종 트레이딩 리포트를 확인하세요.');
    el.newsBadge.textContent = 'CLOSED';

    const finalEquity = getTotalEquity();
    const totalReturn = getTotalReturnPct();
    const winRate = state.tradeCount > 0 ? (state.winCount / state.tradeCount) * 100 : 0;

    let isNewRecord = false;
    if (state.bestReturn === null || totalReturn > state.bestReturn) {
      state.bestReturn = totalReturn;
      saveBestReturn(totalReturn);
      isNewRecord = true;
    }

    const tier = INVESTOR_TIERS.find((t) => totalReturn >= t.minReturn) || INVESTOR_TIERS[INVESTOR_TIERS.length - 1];
    const ch = getSelectedCharacter();
    const finalMood = totalReturn >= 0 ? 'happy' : 'sad';

    state.lastReport = {
      finalEquity,
      totalReturn,
      tradeCount: state.tradeCount,
      winRate,
      tier,
      isNewRecord,
      charId: ch.id,
      charName: ch.name,
      finalMood,
    };

    el.modalCharAvatar.innerHTML = renderCharacterSVG(ch.id, finalMood);
    el.tierBadge.textContent = tier.name;
    el.tierComment.textContent = tier.comment;
    el.newRecordBadge.classList.toggle('hidden', !isNewRecord);

    el.resFinalEquity.textContent = formatKRW(finalEquity);
    el.resTotalReturn.textContent = formatPercent(totalReturn);
    el.resTotalReturn.className = `result-value mono ${
      totalReturn > 0 ? 'up' : totalReturn < 0 ? 'down' : 'neutral'
    }`;
    el.resTradeCount.textContent = `${state.tradeCount}회`;
    el.resWinRate.textContent = `${winRate.toFixed(1)}%`;

    updateHUD();
    sound.playFinish();
    el.resultModal.classList.remove('hidden');
    requestAnimationFrame(renderReviewChart);
  }

  /* ==================== HUD & CONTROLS UI ==================== */
  function updateHUD() {
    // Timer
    el.timerValue.textContent = `${Math.max(0, state.timeLeft).toFixed(1)}초`;
    el.timerCard.classList.toggle('urgent', state.phase === 'PLAYING' && state.timeLeft <= 5.0);

    // Equity & Return
    const equity = getTotalEquity();
    const totalRet = getTotalReturnPct();

    el.equityValue.textContent = formatKRW(equity);
    el.returnValue.textContent = formatPercent(totalRet);
    el.returnValue.className = `metric-value mono ${
      totalRet > 0.004 ? 'up' : totalRet < -0.004 ? 'down' : 'neutral'
    }`;

    // Best record
    if (state.bestReturn === null) {
      el.bestValue.textContent = '--.--%';
    } else {
      el.bestValue.textContent = formatPercent(state.bestReturn);
    }

    // Mini trade stats
    const winRate = state.tradeCount > 0 ? (state.winCount / state.tradeCount) * 100 : 0;
    el.miniStats.textContent = `매매 ${state.tradeCount}회 · 승률 ${winRate.toFixed(1)}%`;

    // Leverage Toggle UI
    const isLevLocked = Boolean(state.position);
    el.leverageToggle.classList.toggle('is-2x', state.leverage === 2);
    el.leverageToggle.classList.toggle('locked', isLevLocked);
    el.lev1Btn.classList.toggle('active', state.leverage === 1);
    el.lev2Btn.classList.toggle('active', state.leverage === 2);
    el.lev1Btn.setAttribute('aria-pressed', state.leverage === 1 ? 'true' : 'false');
    el.lev2Btn.setAttribute('aria-pressed', state.leverage === 2 ? 'true' : 'false');
    el.lev1Btn.disabled = isLevLocked;
    el.lev2Btn.disabled = isLevLocked;
    el.leverageToggle.title = isLevLocked ? '보유 포지션 청산 후 배율 변경 가능' : '1배(현물) / 2배(레버리지) 전환 (L)';

    // Position chip inside chart
    if (state.position && state.phase === 'PLAYING') {
      const uPct = getUnrealizedPct();
      el.positionChip.classList.remove('hidden');
      el.chipTag.textContent = state.position.leverage === 2 ? '2x 레버리지 보유' : '1x 현물 보유';
      el.chipEntryPrice.textContent = formatKRW(state.position.entryPrice);
      el.chipUnrealized.textContent = formatPercent(uPct);
      el.chipUnrealized.className = `mono ${uPct > 0.004 ? 'up' : uPct < -0.004 ? 'down' : 'neutral'}`;
    } else {
      el.positionChip.classList.add('hidden');
    }

    // Action Button (compact labels on mobile so text never overflows)
    const isMobileUI = window.innerWidth <= 540;
    if (state.phase === 'READY') {
      el.actionBtn.className = 'action-btn state-ready';
      el.actionMainText.textContent = isMobileUI ? '게임 시작' : '게임 시작 (START)';
      el.actionSubText.textContent = isMobileUI
        ? `터치하여 시작 · ${state.leverage === 2 ? '2x 레버리지' : '1x 현물'}`
        : `Space 키로 시작 · 현재 ${state.leverage === 2 ? '2배 레버리지' : '1배 현물'} 모드`;
    } else if (state.phase === 'ENDED') {
      el.actionBtn.className = 'action-btn state-ended';
      el.actionMainText.textContent = '장 마감';
      el.actionSubText.textContent = isMobileUI ? '다시 도전하기' : 'R 키를 눌러 새 게임 시작';
    } else if (!state.position) {
      el.actionBtn.className = 'action-btn state-buy';
      if (isMobileUI) {
        el.actionMainText.textContent = state.leverage === 2 ? '전액 매수 (2x)' : '전액 매수 (1x)';
        el.actionSubText.textContent = `${formatKRW(state.currentPrice)} · ${formatKRW(state.cash)}`;
      } else {
        el.actionMainText.textContent =
          state.leverage === 2 ? '전액 매수 (BUY · 2x 레버리지)' : '전액 매수 (BUY · 1x 현물)';
        el.actionSubText.textContent = `현재가 ${formatKRW(state.currentPrice)} · 주문가능 ${formatKRW(state.cash)}`;
      }
    } else {
      const uPct = getUnrealizedPct();
      const uKrw = getUnrealizedKRW();
      const levTag = state.position.leverage === 2 ? ' (2x)' : '';
      el.actionBtn.className = `action-btn state-sell${uPct >= 0 ? ' in-profit' : ''}`;
      if (isMobileUI) {
        el.actionMainText.textContent = `전액 매도${levTag}`;
        el.actionSubText.textContent = `${formatPercent(uPct)} (${formatSignedKRW(uKrw)})`;
      } else {
        el.actionMainText.textContent = `전액 매도 (SELL${state.position.leverage === 2 ? ' · 2x' : ''})`;
        el.actionSubText.textContent = `평가수익률 ${formatPercent(uPct)} (${formatSignedKRW(uKrw)})`;
      }
    }
  }

  /* ==================== CANVAS RENDERING ==================== */
  function resizeCanvas() {
    const rect = el.chartStage.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = window.devicePixelRatio || 1;
    state.canvasWidth = rect.width;
    state.canvasHeight = rect.height;
    el.canvas.width = Math.floor(state.canvasWidth * dpr);
    el.canvas.height = Math.floor(state.canvasHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawRoundedRect(x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function renderChart(dt) {
    const W = state.canvasWidth;
    const H = state.canvasHeight;
    const isCompact = W < 520;
    const axisW = isCompact ? 66 : 88;
    const padTop = isCompact ? 16 : 22;
    const padBottom = isCompact ? 16 : 26;
    const plotW = Math.max(80, W - axisW);
    const plotH = Math.max(80, H - padTop - padBottom);

    // Smoothly interpolate price viewport
    const { minP, maxP } = getVisiblePriceBounds();
    const lerp = Math.min(1, dt * 8.5);
    state.viewMin += (minP - state.viewMin) * lerp;
    state.viewMax += (maxP - state.viewMax) * lerp;
    const priceSpan = Math.max(1, state.viewMax - state.viewMin);

    const priceToY = (p) => padTop + ((state.viewMax - p) / priceSpan) * plotH;

    // Clear canvas
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, W, H);

    // Grid lines (horizontal)
    const gridRows = isCompact ? 4 : 5;
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    ctx.font = `600 ${isCompact ? 9.5 : 11}px "JetBrains Mono", Consolas, monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    for (let i = 0; i <= gridRows; i++) {
      const y = padTop + (plotH * i) / gridRows;
      const priceVal = state.viewMax - (priceSpan * i) / gridRows;

      ctx.beginPath();
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(plotW, Math.round(y) + 0.5);
      ctx.stroke();

      ctx.fillStyle = COLORS.gridText;
      ctx.fillText(Math.round(priceVal).toLocaleString('ko-KR'), plotW + (isCompact ? 6 : 10), y);
    }

    // Candle geometry & smooth horizontal scroll
    const slots = getVisibleSlotCount();
    const stepX = plotW / slots;
    const bodyW = Math.max(3.5, Math.min(13, stepX * 0.62));
    const scrollProgress = state.phase === 'PLAYING' ? state.candleTimer / CANDLE_INTERVAL : 0;
    const rightAnchorX = plotW - stepX * (isCompact ? 1.15 : 1.6);

    const totalCandles = state.candles.length;
    const idToX = new Map();

    // Vertical grid lines (scrolling subtly with candle ids)
    const firstVisibleIdx = Math.max(0, totalCandles - slots - 3);
    for (let i = firstVisibleIdx; i < totalCandles; i++) {
      const c = state.candles[i];
      const offsetFromRight = totalCandles - 1 - i;
      const x = rightAnchorX - (offsetFromRight + scrollProgress) * stepX;
      idToX.set(c.id, x);

      if (c.id % 10 === 0 && x >= 0 && x <= plotW) {
        ctx.strokeStyle = 'rgba(48, 54, 61, 0.35)';
        ctx.beginPath();
        ctx.moveTo(Math.round(x) + 0.5, padTop);
        ctx.lineTo(Math.round(x) + 0.5, H - padBottom);
        ctx.stroke();
      }
    }

    // Clip main plot area
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, plotW, H);
    ctx.clip();

    // Subtle volume histogram at bottom
    let maxVol = 1;
    for (let i = firstVisibleIdx; i < totalCandles; i++) {
      if (state.candles[i].volume > maxVol) maxVol = state.candles[i].volume;
    }
    const volMaxH = plotH * 0.14;
    for (let i = firstVisibleIdx; i < totalCandles; i++) {
      const c = state.candles[i];
      const x = idToX.get(c.id);
      if (x < -stepX || x > plotW + stepX) continue;
      const isUp = c.close >= c.open;
      const vh = (c.volume / maxVol) * volMaxH;
      ctx.fillStyle = isUp ? 'rgba(255, 77, 79, 0.12)' : 'rgba(59, 130, 246, 0.12)';
      ctx.fillRect(x - bodyW / 2, H - padBottom - vh, bodyW, vh);
    }

    // Position P/L shaded band between entry price and current price
    if (state.position) {
      const entryY = priceToY(state.position.entryPrice);
      const currY = priceToY(state.currentPrice);
      const isProfit = state.currentPrice >= state.position.entryPrice;
      ctx.fillStyle = isProfit ? 'rgba(255, 77, 79, 0.08)' : 'rgba(59, 130, 246, 0.08)';
      ctx.fillRect(0, Math.min(entryY, currY), plotW, Math.abs(currY - entryY));
    }

    // Draw Candlesticks
    for (let i = firstVisibleIdx; i < totalCandles; i++) {
      const c = state.candles[i];
      const x = idToX.get(c.id);
      if (x < -stepX || x > plotW + stepX) continue;

      const isUp = c.close >= c.open;
      const color = isUp ? COLORS.up : COLORS.down;

      const openY = priceToY(c.open);
      const closeY = priceToY(c.close);
      const highY = priceToY(c.high);
      const lowY = priceToY(c.low);

      // Wick
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.round(x) + 0.5, highY);
      ctx.lineTo(Math.round(x) + 0.5, lowY);
      ctx.stroke();

      // Body
      const topY = Math.min(openY, closeY);
      const bodyH = Math.max(2, Math.abs(closeY - openY));
      ctx.fillStyle = color;
      ctx.fillRect(x - bodyW / 2, topY, bodyW, bodyH);
    }

    // Yellow dashed entry price line (when holding)
    if (state.position) {
      const entryY = priceToY(state.position.entryPrice);
      ctx.save();
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(0, entryY);
      ctx.lineTo(plotW, entryY);
      ctx.stroke();
      ctx.restore();
    }

    // Current price dashed horizontal line
    const latestCandle = state.candles[totalCandles - 1];
    const isLatestUp = latestCandle ? latestCandle.close >= latestCandle.open : true;
    const liveColor = isLatestUp ? COLORS.up : COLORS.down;
    const currY = priceToY(state.currentPrice);

    ctx.save();
    ctx.strokeStyle = liveColor;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(0, currY);
    ctx.lineTo(plotW, currY);
    ctx.stroke();
    ctx.restore();

    // Draw B / S Trade Markers
    for (const m of state.markers) {
      const x = idToX.get(m.candleId);
      if (x === undefined || x < -20 || x > plotW + 20) continue;

      const y = priceToY(m.price);
      const isBuy = m.type === 'B';
      const offsetY = isBuy ? 18 : -18;
      const badgeY = Math.max(padTop + 12, Math.min(H - padBottom - 12, y + offsetY));

      // Connector dot on price
      ctx.fillStyle = isBuy ? COLORS.gold : m.returnPct >= 0 ? COLORS.up : COLORS.down;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Marker Circle
      ctx.beginPath();
      ctx.arc(x, badgeY, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = isBuy ? COLORS.gold : m.returnPct >= 0 ? COLORS.up : COLORS.down;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = COLORS.bg;
      ctx.stroke();

      ctx.fillStyle = isBuy ? '#0D1117' : '#FFFFFF';
      ctx.font = '800 10px "JetBrains Mono", Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m.type, x, badgeY + 0.5);
    }

    // Draw Floating Realized Return Texts
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.age += dt;
      if (ft.age >= ft.maxAge) {
        state.floatingTexts.splice(i, 1);
        continue;
      }

      const x = idToX.get(ft.candleId);
      if (x === undefined) continue;

      const progress = ft.age / ft.maxAge;
      const alpha = progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3;
      const riseY = progress * 46;
      const baseY = priceToY(ft.price) - 34 - riseY;
      const isPos = ft.returnPct >= 0;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const mainLabel = formatPercent(ft.returnPct);
      const subLabel = formatSignedKRW(ft.profitKrw);

      ctx.font = '800 14px "JetBrains Mono", Consolas, monospace';
      const textW = Math.max(ctx.measureText(mainLabel).width, 76);
      const pillW = textW + 20;
      const pillH = 34;
      const clampedX = Math.max(pillW / 2 + 6, Math.min(plotW - pillW / 2 - 6, x));
      const clampedY = Math.max(padTop + 20, baseY);

      drawRoundedRect(clampedX - pillW / 2, clampedY - pillH / 2, pillW, pillH, 6);
      ctx.fillStyle = isPos ? 'rgba(255, 77, 79, 0.92)' : 'rgba(59, 130, 246, 0.92)';
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(mainLabel, clampedX, clampedY - 5);

      ctx.font = '600 10px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fillText(subLabel, clampedX, clampedY + 9);
      ctx.restore();
    }

    ctx.restore(); // End plot clip

    // Right Price Axis Divider
    ctx.strokeStyle = COLORS.axisBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plotW + 0.5, 0);
    ctx.lineTo(plotW + 0.5, H);
    ctx.stroke();

    // Entry Price Tag on Right Axis (if holding)
    if (state.position) {
      const entryY = Math.max(padTop, Math.min(H - padBottom, priceToY(state.position.entryPrice)));
      drawRoundedRect(plotW + 3, entryY - 9, axisW - 6, 18, 4);
      ctx.fillStyle = COLORS.gold;
      ctx.fill();

      ctx.fillStyle = '#0D1117';
      ctx.font = `800 ${isCompact ? 9.5 : 11}px "JetBrains Mono", Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(state.position.entryPrice).toLocaleString('ko-KR'), plotW + axisW / 2, entryY + 0.5);
    }

    // Real-time Current Price Label Pill on Right Axis
    const clampedCurrY = Math.max(padTop, Math.min(H - padBottom, currY));
    drawRoundedRect(plotW + 3, clampedCurrY - 11, axisW - 6, 22, 5);
    ctx.fillStyle = liveColor;
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${isCompact ? 10 : 11.5}px "JetBrains Mono", Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Math.round(state.currentPrice).toLocaleString('ko-KR'), plotW + axisW / 2, clampedCurrY + 0.5);
  }

  /* ==================== 60s REVIEW MINI CHART ==================== */
  function renderReviewChart() {
    const canvas = el.reviewChartCanvas;
    if (!canvas) return;

    const wrap = canvas.parentElement;
    const rect = wrap.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = window.devicePixelRatio || 1;
    const W = rect.width;
    const H = rect.height;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);

    const rCtx = canvas.getContext('2d');
    rCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Background
    rCtx.fillStyle = '#0A0E14';
    rCtx.fillRect(0, 0, W, H);

    const sessionCandles = state.candles.filter((c) => c.id >= state.sessionStartCandleId);
    if (sessionCandles.length === 0) return;

    const padLeft = 10;
    const padRight = 58;
    const padTop = 16;
    const padBottom = 20;
    const plotW = Math.max(40, W - padLeft - padRight);
    const plotH = Math.max(40, H - padTop - padBottom);

    let minP = Infinity;
    let maxP = -Infinity;
    for (const c of sessionCandles) {
      if (c.low < minP) minP = c.low;
      if (c.high > maxP) maxP = c.high;
    }
    const span = Math.max(maxP - minP, INITIAL_PRICE * 0.015);
    const viewMin = minP - span * 0.14;
    const viewMax = maxP + span * 0.14;
    const viewSpan = Math.max(1, viewMax - viewMin);

    const priceToY = (p) => padTop + ((viewMax - p) / viewSpan) * plotH;
    const count = sessionCandles.length;
    const stepX = plotW / Math.max(1, count);
    const idToX = new Map();

    // Horizontal grid & right-side price labels (max / mid / min)
    rCtx.strokeStyle = 'rgba(48, 54, 61, 0.45)';
    rCtx.lineWidth = 1;
    rCtx.font = '600 9.5px "JetBrains Mono", Consolas, monospace';
    rCtx.textAlign = 'left';
    rCtx.textBaseline = 'middle';

    for (let i = 0; i <= 2; i++) {
      const y = padTop + (plotH * i) / 2;
      const pVal = viewMax - (viewSpan * i) / 2;
      rCtx.beginPath();
      rCtx.moveTo(padLeft, Math.round(y) + 0.5);
      rCtx.lineTo(padLeft + plotW, Math.round(y) + 0.5);
      rCtx.stroke();

      rCtx.fillStyle = '#6E7681';
      rCtx.fillText(Math.round(pVal).toLocaleString('ko-KR'), padLeft + plotW + 6, y);
    }

    // Time axis labels (0초 / 30초 / 60초)
    rCtx.fillStyle = '#6E7681';
    rCtx.textBaseline = 'bottom';
    rCtx.textAlign = 'left';
    rCtx.fillText('0초', padLeft, H - 4);
    rCtx.textAlign = 'center';
    rCtx.fillText('30초', padLeft + plotW / 2, H - 4);
    rCtx.textAlign = 'right';
    rCtx.fillText('60초', padLeft + plotW, H - 4);

    // Draw all session candlesticks
    const bodyW = Math.max(1.5, Math.min(5, stepX * 0.68));
    for (let i = 0; i < count; i++) {
      const c = sessionCandles[i];
      const x = padLeft + (i + 0.5) * stepX;
      idToX.set(c.id, x);

      const isUp = c.close >= c.open;
      const color = isUp ? COLORS.up : COLORS.down;
      const openY = priceToY(c.open);
      const closeY = priceToY(c.close);
      const highY = priceToY(c.high);
      const lowY = priceToY(c.low);

      rCtx.strokeStyle = color;
      rCtx.lineWidth = 1;
      rCtx.beginPath();
      rCtx.moveTo(x, highY);
      rCtx.lineTo(x, lowY);
      rCtx.stroke();

      const topY = Math.min(openY, closeY);
      const bodyH = Math.max(1.5, Math.abs(closeY - openY));
      rCtx.fillStyle = color;
      rCtx.fillRect(x - bodyW / 2, topY, bodyW, bodyH);
    }

    // Draw subtle dashed trade connectors (Buy -> Sell)
    for (const t of state.trades) {
      const x1 = idToX.get(t.buyCandleId);
      const x2 = idToX.get(t.sellCandleId);
      if (x1 === undefined || x2 === undefined) continue;

      const y1 = priceToY(t.buyPrice);
      const y2 = priceToY(t.sellPrice);

      rCtx.save();
      rCtx.strokeStyle = t.returnPct >= 0 ? 'rgba(255, 77, 79, 0.7)' : 'rgba(59, 130, 246, 0.7)';
      rCtx.lineWidth = 1.4;
      rCtx.setLineDash([3, 2]);
      rCtx.beginPath();
      rCtx.moveTo(x1, y1);
      rCtx.lineTo(x2, y2);
      rCtx.stroke();
      rCtx.restore();
    }

    // Draw all B / S markers from the 60s session
    const sessionMarkers = state.markers.filter((m) => m.candleId >= state.sessionStartCandleId);
    for (const m of sessionMarkers) {
      const x = idToX.get(m.candleId);
      if (x === undefined) continue;

      const y = priceToY(m.price);
      const isBuy = m.type === 'B';
      const offsetY = isBuy ? 11 : -11;
      const badgeY = Math.max(padTop + 7, Math.min(H - padBottom - 7, y + offsetY));
      const fillColor = isBuy ? COLORS.gold : m.returnPct >= 0 ? COLORS.up : COLORS.down;

      // Price point dot
      rCtx.fillStyle = fillColor;
      rCtx.beginPath();
      rCtx.arc(x, y, 2.3, 0, Math.PI * 2);
      rCtx.fill();

      // B/S circular badge
      rCtx.beginPath();
      rCtx.arc(x, badgeY, 6.8, 0, Math.PI * 2);
      rCtx.fillStyle = fillColor;
      rCtx.fill();
      rCtx.lineWidth = 1.2;
      rCtx.strokeStyle = '#0A0E14';
      rCtx.stroke();

      rCtx.fillStyle = isBuy ? '#0D1117' : '#FFFFFF';
      rCtx.font = '800 8px "JetBrains Mono", Consolas, monospace';
      rCtx.textAlign = 'center';
      rCtx.textBaseline = 'middle';
      rCtx.fillText(m.type, x, badgeY + 0.4);
    }

    // Subtle hint if no trades were executed
    if (sessionMarkers.length === 0) {
      rCtx.fillStyle = 'rgba(139, 148, 158, 0.75)';
      rCtx.font = '600 10.5px sans-serif';
      rCtx.textAlign = 'left';
      rCtx.textBaseline = 'top';
      rCtx.fillText('이번 라운드에 체결된 매매가 없습니다.', padLeft + 4, padTop);
    }
  }

  /* ==================== RESULT CAPTURE & SNS SHARE ==================== */
  function loadSvgAsImage(svgMarkup) {
    return new Promise((resolve) => {
      const img = new Image();
      const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = encoded;
    });
  }

  function roundRectPath(c, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
  }

  function showShareToast(msg) {
    el.shareToast.textContent = msg;
    el.shareToast.classList.remove('hidden');
  }

  async function generateResultShareBlob() {
    const rep = state.lastReport;
    if (!rep) return null;

    // Ensure review mini chart is up-to-date
    renderReviewChart();

    const W = 720;
    const H = 960;
    const scale = 2;
    const off = document.createElement('canvas');
    off.width = W * scale;
    off.height = H * scale;
    const c = off.getContext('2d');
    c.scale(scale, scale);

    // Outer background
    c.fillStyle = '#0D1117';
    c.fillRect(0, 0, W, H);

    // Main Card Container
    const cardX = 28;
    const cardY = 28;
    const cardW = W - 56;
    const cardH = H - 56;

    roundRectPath(c, cardX, cardY, cardW, cardH, 22);
    c.fillStyle = '#161B22';
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = '#3D4550';
    c.stroke();

    // Top Gold Accent Strip
    c.save();
    roundRectPath(c, cardX, cardY, cardW, cardH, 22);
    c.clip();
    c.fillStyle = '#F0B90B';
    c.fillRect(cardX, cardY, cardW, 6);
    c.restore();

    // Header Row
    c.font = '800 18px "Pretendard", -apple-system, sans-serif';
    c.fillStyle = '#E6EDF3';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText('📈 60초 차트 서퍼', cardX + 28, cardY + 42);

    c.font = '700 13px "JetBrains Mono", Consolas, monospace';
    c.fillStyle = '#8B949E';
    c.fillText('60s TRADING REPORT', cardX + 28, cardY + 66);

    if (rep.isNewRecord) {
      roundRectPath(c, cardX + cardW - 168, cardY + 30, 140, 32, 16);
      c.fillStyle = '#F0B90B';
      c.fill();
      c.font = '800 13px "JetBrains Mono", Consolas, monospace';
      c.fillStyle = '#0D1117';
      c.textAlign = 'center';
      c.fillText('🏆 NEW RECORD', cardX + cardW - 98, cardY + 46);
    }

    // Tier & Character Section Box
    const tierX = cardX + 28;
    const tierY = cardY + 92;
    const tierW = cardW - 56;
    const tierH = 268;
    roundRectPath(c, tierX, tierY, tierW, tierH, 16);
    c.fillStyle = '#0D1117';
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = '#30363D';
    c.stroke();

    // Draw Webtoon Character Avatar
    const avatarSize = 112;
    const avatarX = W / 2 - avatarSize / 2;
    const avatarY = tierY + 22;
    const svgImg = await loadSvgAsImage(renderCharacterSVG(rep.charId, rep.finalMood));

    c.save();
    roundRectPath(c, avatarX, avatarY, avatarSize, avatarSize, 18);
    c.clip();
    if (svgImg) {
      c.drawImage(svgImg, avatarX, avatarY, avatarSize, avatarSize);
    }
    c.restore();

    roundRectPath(c, avatarX, avatarY, avatarSize, avatarSize, 18);
    c.lineWidth = 3;
    c.strokeStyle = rep.totalReturn >= 0 ? '#F0B90B' : '#3B82F6';
    c.stroke();

    // Character Name + Tier Name + Comment
    c.textAlign = 'center';
    c.font = '700 14px "Pretendard", -apple-system, sans-serif';
    c.fillStyle = '#8B949E';
    c.fillText(`트레이더 · ${rep.charName}`, W / 2, avatarY + avatarSize + 24);

    c.font = '800 28px "Pretendard", -apple-system, sans-serif';
    c.fillStyle = '#F0B90B';
    c.fillText(rep.tier.name, W / 2, avatarY + avatarSize + 60);

    c.font = '600 16px "Pretendard", -apple-system, sans-serif';
    c.fillStyle = '#E6EDF3';
    c.fillText(rep.tier.comment, W / 2, avatarY + avatarSize + 96);

    // 2x2 Stats Grid
    const gridY = tierY + tierH + 18;
    const gap = 14;
    const boxW = (tierW - gap) / 2;
    const boxH = 88;

    const stats = [
      { label: '최종 평가자산', value: formatKRW(rep.finalEquity), color: '#E6EDF3' },
      {
        label: '총 수익률',
        value: formatPercent(rep.totalReturn),
        color: rep.totalReturn > 0 ? '#FF4D4F' : rep.totalReturn < 0 ? '#3B82F6' : '#E6EDF3',
      },
      { label: '총 매매 횟수', value: `${rep.tradeCount}회`, color: '#E6EDF3' },
      { label: '승률', value: `${rep.winRate.toFixed(1)}%`, color: '#E6EDF3' },
    ];

    stats.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = tierX + col * (boxW + gap);
      const by = gridY + row * (boxH + gap);

      roundRectPath(c, bx, by, boxW, boxH, 12);
      c.fillStyle = '#0D1117';
      c.fill();
      c.lineWidth = 1.5;
      c.strokeStyle = '#30363D';
      c.stroke();

      c.textAlign = 'left';
      c.font = '600 14px "Pretendard", -apple-system, sans-serif';
      c.fillStyle = '#8B949E';
      c.fillText(st.label, bx + 18, by + 28);

      c.font = '800 24px "JetBrains Mono", Consolas, monospace';
      c.fillStyle = st.color;
      c.fillText(st.value, bx + 18, by + 60);
    });

    // 60s Trade Review Mini Chart Box
    const revY = gridY + (boxH + gap) * 2 + 4;
    const revH = 248;
    roundRectPath(c, tierX, revY, tierW, revH, 14);
    c.fillStyle = '#0D1117';
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = '#30363D';
    c.stroke();

    c.textAlign = 'left';
    c.font = '800 15px "Pretendard", -apple-system, sans-serif';
    c.fillStyle = '#E6EDF3';
    c.fillText('60초 매매 복기 차트', tierX + 16, revY + 24);

    // Legend on right
    c.textAlign = 'right';
    c.font = '600 12px "Pretendard", -apple-system, sans-serif';
    c.fillStyle = '#8B949E';
    c.fillText('● 매수(B)   ● 익절(S)   ● 손절(S)', tierX + tierW - 16, revY + 24);

    // Copy reviewChartCanvas into share card
    const chartBoxX = tierX + 14;
    const chartBoxY = revY + 42;
    const chartBoxW = tierW - 28;
    const chartBoxH = revH - 56;
    if (el.reviewChartCanvas.width > 0 && el.reviewChartCanvas.height > 0) {
      c.save();
      roundRectPath(c, chartBoxX, chartBoxY, chartBoxW, chartBoxH, 8);
      c.clip();
      c.drawImage(el.reviewChartCanvas, chartBoxX, chartBoxY, chartBoxW, chartBoxH);
      c.restore();

      roundRectPath(c, chartBoxX, chartBoxY, chartBoxW, chartBoxH, 8);
      c.lineWidth = 1;
      c.strokeStyle = '#30363D';
      c.stroke();
    }

    // Footer URL
    c.textAlign = 'center';
    c.font = '700 14px "JetBrains Mono", Consolas, monospace';
    c.fillStyle = '#8B949E';
    c.fillText('🎮 나도 도전하기  ·  https://yoonhanho.github.io/chart_surfer/', W / 2, cardY + cardH - 26);

    return new Promise((resolve) => {
      off.toBlob((blob) => resolve(blob), 'image/jpeg', 0.92);
    });
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function buildShareText(rep) {
    const shareUrl = 'https://yoonhanho.github.io/chart_surfer/';
    return (
      `📈 60초 차트 서퍼 결과!\n` +
      `[${rep.charName}] ${rep.tier.name}\n` +
      `최종 자산: ${formatKRW(rep.finalEquity)} (${formatPercent(rep.totalReturn)})\n` +
      `매매 ${rep.tradeCount}회 · 승률 ${rep.winRate.toFixed(1)}%\n` +
      `${shareUrl}`
    );
  }

  async function handleSaveImage() {
    const rep = state.lastReport;
    if (!rep) return;

    el.saveImageBtn.disabled = true;
    try {
      const blob = await generateResultShareBlob();
      if (!blob) {
        showShareToast('이미지를 생성하지 못했습니다. 다시 시도해 주세요.');
        return;
      }
      downloadBlob(blob, 'chart_surfer_result.jpg');
      showShareToast('결과 이미지(JPG)를 저장했습니다! 갤러리에서 카카오톡·SNS로 공유해 보세요.');
    } catch (_) {
      showShareToast('이미지 저장 중 오류가 발생했습니다.');
    } finally {
      el.saveImageBtn.disabled = false;
    }
  }

  async function handleShareResult() {
    const rep = state.lastReport;
    if (!rep) return;

    el.shareResultBtn.disabled = true;
    el.shareBtnText.textContent = '결과 이미지 생성 중...';

    try {
      const blob = await generateResultShareBlob();
      if (!blob) {
        showShareToast('이미지를 생성하지 못했습니다. 다시 시도해 주세요.');
        return;
      }

      const shareText = buildShareText(rep);
      const file = new File([blob], 'chart_surfer_result.jpg', {
        type: 'image/jpeg',
        lastModified: Date.now(),
      });

      // 카카오톡(Android/iOS) 호환성: text/title을 함께 넘기면 MIME 타입이 */*로 변경되어
      // '지원하지 않는 파일 형식입니다' 오류가 발생하므로 순수 image/jpeg 파일만 전달합니다.
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        showShareToast('공유가 완료되었습니다!');
        return;
      }

      // Fallback: JPG 이미지 자동 저장 + 텍스트 클립보드 복사
      downloadBlob(blob, 'chart_surfer_result.jpg');
      let copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(shareText);
          copied = true;
        } catch (_) {
          // ignore clipboard permission error
        }
      }

      showShareToast(
        copied
          ? '결과 이미지(JPG)를 저장하고 텍스트를 복사했어요! 카카오톡·SNS에 올려 공유하세요.'
          : '결과 이미지(JPG)를 저장했어요! 카카오톡·SNS에 이미지를 올려 공유하세요.'
      );
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return;
      }
      showShareToast('공유 중 오류가 발생했습니다. 옆의 [저장] 버튼으로 이미지를 저장해 공유해 보세요.');
    } finally {
      el.shareResultBtn.disabled = false;
      el.shareBtnText.textContent = '카톡·SNS 이미지 공유';
    }
  }

  /* ==================== MAIN LOOP ==================== */
  function loop(timestamp) {
    if (!state.lastFrameTime) {
      state.lastFrameTime = timestamp;
    }
    const rawDt = (timestamp - state.lastFrameTime) / 1000;
    state.lastFrameTime = timestamp;
    const dt = Math.min(0.1, Math.max(0.001, rawDt));

    if (state.phase === 'PLAYING') {
      state.timeLeft -= dt;
      state.elapsed += dt;

      // 종료 5초 전 카운트다운 틱 소리 (5, 4, 3, 2, 1)
      const ceilSec = Math.ceil(state.timeLeft);
      if (ceilSec <= 5 && ceilSec >= 1 && ceilSec < state.lastCountdownSec) {
        state.lastCountdownSec = ceilSec;
        sound.playCountdownTick();
      }

      stepMarket(dt);
      updateCharacterReaction(dt);

      // 2배 레버리지 강제 청산 안전장치 (평가자산 0원 도달 시)
      if (state.position && getTotalEquity() <= 0) {
        executeSell(false);
      }

      if (state.timeLeft <= 0) {
        endGame();
      } else {
        updateHUD();
      }
    }

    renderChart(dt);
    requestAnimationFrame(loop);
  }

  /* ==================== EVENT LISTENERS ==================== */
  function handleMuteToggle() {
    const isMuted = sound.toggleMute();
    el.muteBtn.classList.toggle('muted', isMuted);
    el.muteIcon.textContent = isMuted ? '🔇' : '🔊';
    el.muteText.textContent = isMuted ? '음소거' : '음향 ON';
  }

  el.actionBtn.addEventListener('click', () => {
    el.actionBtn.blur();
    handlePrimaryAction();
  });

  el.lev1Btn.addEventListener('click', () => {
    el.lev1Btn.blur();
    setLeverage(1);
  });

  el.lev2Btn.addEventListener('click', () => {
    el.lev2Btn.blur();
    setLeverage(2);
  });

  el.startOverlayBtn.addEventListener('click', () => {
    el.startOverlayBtn.blur();
    startGame();
  });

  el.retryBtn.addEventListener('click', () => {
    el.retryBtn.blur();
    startGame();
  });

  el.changeCharBtn.addEventListener('click', () => {
    el.changeCharBtn.blur();
    resetToReady();
  });

  el.shareResultBtn.addEventListener('click', () => {
    el.shareResultBtn.blur();
    handleShareResult();
  });

  el.saveImageBtn.addEventListener('click', () => {
    el.saveImageBtn.blur();
    handleSaveImage();
  });

  el.muteBtn.addEventListener('click', () => {
    el.muteBtn.blur();
    handleMuteToggle();
  });

  el.restartHudBtn.addEventListener('click', () => {
    el.restartHudBtn.blur();
    startGame();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (e.repeat) return;
      if (state.phase === 'ENDED') {
        startGame();
      } else {
        handlePrimaryAction();
      }
    } else if (e.key === 'r' || e.key === 'R') {
      if (e.repeat) return;
      e.preventDefault();
      startGame();
    } else if (e.key === 'l' || e.key === 'L') {
      if (e.repeat) return;
      e.preventDefault();
      setLeverage(state.leverage === 1 ? 2 : 1);
    } else if (e.key === 'm' || e.key === 'M') {
      if (e.repeat) return;
      e.preventDefault();
      handleMuteToggle();
    } else if (state.phase === 'READY' && ['1', '2', '3', '4'].includes(e.key)) {
      if (e.repeat) return;
      const idx = parseInt(e.key, 10) - 1;
      if (CHARACTERS[idx]) {
        selectCharacter(CHARACTERS[idx].id);
      }
    }
  });

  window.addEventListener('resize', () => {
    resizeCanvas();
    updateHUD();
    if (state.phase === 'ENDED') {
      renderReviewChart();
    }
  });
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(el.chartStage);
  }

  /* ==================== BOOTSTRAP ==================== */
  renderCharacterSelector();
  resizeCanvas();
  resetToReady();
  requestAnimationFrame(loop);
})();

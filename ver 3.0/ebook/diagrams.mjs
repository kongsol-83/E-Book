/**
 * 〈게임 기획자, 보드게임을 출시하다〉 — 에디토리얼 SVG 모식도 10종
 *
 * Light / Sepia / Dark / Print 테마 자동 대응 (currentColor + Terracotta #D94E34 + Slate/Sage 보조색)
 */

export const DIAGRAMS = {
  "master-timeline": {
    label: "그림 01 · 전권 제작 연대기 (2023.09 – 2026.12)",
    title: "방바닥 A4에서 다섯 언어권 출시까지 — 세 갈래 병렬 트랙",
    caption: "규칙 프로토타입, 아트·해외 공장 준비, 공모전·정식 출판은 한 줄로 이어지지 않고 2023년 말부터 2024년 상반기 사이 세 갈래가 겹쳐 굴러갔다. 각 부와 장은 시기와 주제가 맞물리는 흐름에 따라 나눴다.",
    svg: `<svg viewBox="0 0 760 286" role="img" aria-label="2023년 9월부터 2026년 12월까지 규칙 프로토타입, 아트·공장, 공모전·출판·해외 출시 세 갈래 병렬 연대기" xmlns="http://www.w3.org/2000/svg">
  <!-- Year Grid Columns -->
  <g stroke="currentColor" stroke-opacity="0.12" stroke-width="1" stroke-dasharray="3 4">
    <line x1="126" y1="36" x2="126" y2="256"/>
    <line x1="274" y1="36" x2="274" y2="256"/>
    <line x1="452" y1="36" x2="452" y2="256"/>
    <line x1="600" y1="36" x2="600" y2="256"/>
  </g>
  <!-- Year Headers -->
  <g font-size="11" font-weight="700" fill="currentColor" opacity="0.62">
    <text x="126" y="24" text-anchor="middle">2023.09</text>
    <text x="274" y="24" text-anchor="middle">2024.01</text>
    <text x="452" y="24" text-anchor="middle">2024.06</text>
    <text x="600" y="24" text-anchor="middle">2025.05</text>
    <text x="720" y="24" text-anchor="middle">2026.12</text>
  </g>

  <!-- Track 1: Prototype & Rules (Ch 01-05) -->
  <g transform="translate(0, 52)">
    <text x="14" y="22" font-size="11" font-weight="800" fill="#D94E34">트랙 1 · 규칙</text>
    <text x="14" y="38" font-size="9.5" fill="currentColor" opacity="0.58">1~2부 (01~05장)</text>
    <line x1="126" y1="26" x2="386" y2="26" stroke="#D94E34" stroke-width="3" stroke-linecap="round"/>
    <circle cx="126" cy="26" r="5" fill="#D94E34"/>
    <text x="126" y="13" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">A4·알파</text>
    <circle cx="192" cy="26" r="5" fill="#D94E34"/>
    <text x="192" y="45" text-anchor="middle" font-size="9.5" font-weight="700" fill="#D94E34">10월 Ver 2.0</text>
    <circle cx="242" cy="26" r="5" fill="#D94E34"/>
    <text x="242" y="13" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">11/18 페스타</text>
    <circle cx="322" cy="26" r="5" fill="#D94E34"/>
    <text x="322" y="45" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">12월 4기체·파일럿 정돈</text>
    <circle cx="386" cy="26" r="4.5" fill="#D94E34" fill-opacity="0.65"/>
    <text x="386" y="13" text-anchor="middle" font-size="9.2" fill="currentColor" opacity="0.72">Ver 4.0</text>
  </g>

  <!-- Track 2: Art & Overseas Factory (Ch 06-07, 09) -->
  <g transform="translate(0, 122)">
    <text x="14" y="22" font-size="11" font-weight="800" fill="#2D7DD2">트랙 2 · 아트/공장</text>
    <text x="14" y="38" font-size="9.5" fill="currentColor" opacity="0.58">2~3부 (06~07·09장)</text>
    <line x1="236" y1="26" x2="496" y2="26" stroke="#2D7DD2" stroke-width="3" stroke-linecap="round"/>
    <circle cx="236" cy="26" r="5" fill="#2D7DD2"/>
    <text x="236" y="13" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">11월 아트 섭외</text>
    <circle cx="366" cy="26" r="5" fill="#2D7DD2"/>
    <text x="366" y="45" text-anchor="middle" font-size="9.5" font-weight="700" fill="#2D7DD2">4월 NFG·300개 견적</text>
    <circle cx="412" cy="26" r="5" fill="#D94E34"/>
    <text x="412" y="13" text-anchor="middle" font-size="9.5" font-weight="700" fill="#D94E34">5/8 협업 종료</text>
    <circle cx="496" cy="26" r="5" fill="#2D7DD2"/>
    <text x="496" y="45" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">7/22 기념판 6상자</text>
  </g>

  <!-- Track 3: Contest, Retail & Global (Ch 08-14, 99) -->
  <g transform="translate(0, 192)">
    <text x="14" y="22" font-size="11" font-weight="800" fill="#4E9F3D">트랙 3 · 출판/해외</text>
    <text x="14" y="38" font-size="9.5" fill="currentColor" opacity="0.58">3~4부 (08~14·에필로그)</text>
    <line x1="336" y1="26" x2="720" y2="26" stroke="#4E9F3D" stroke-width="3" stroke-linecap="round"/>
    <circle cx="336" cy="26" r="5" fill="#4E9F3D"/>
    <text x="336" y="13" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">3월 공모전 지원</text>
    <circle cx="452" cy="26" r="5.5" fill="#D94E34"/>
    <text x="452" y="45" text-anchor="middle" font-size="9.5" font-weight="800" fill="#D94E34">6/17 수상 · 6/20 계약</text>
    <circle cx="600" cy="26" r="5" fill="#4E9F3D"/>
    <text x="600" y="13" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">5/11 파주슈필 출시</text>
    <circle cx="662" cy="26" r="5" fill="#4E9F3D"/>
    <text x="662" y="45" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">에센 · 5개국어</text>
    <circle cx="720" cy="26" r="5" fill="#4E9F3D"/>
    <text x="720" y="13" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">강연·페어·BGG</text>
  </g>
</svg>`,
  },

  "hex-vs-square": {
    label: "그림 02 · 격자 구조 비교",
    title: "사각 격자(4방향 직각) vs 육각 헥스 격자(6개 변 기준 6방향 선회)",
    caption: "사각 칸에서는 기체가 장기 말처럼 90°로 꺾여 갇히지만, 육각 격자(헥스)에서는 6개 변(선)을 기준으로 60°씩 비스듬히 선회하며 상대 후방으로 파고드는 공중전 각도가 살아난다.",
    svg: `<svg viewBox="0 0 760 310" role="img" aria-label="사각 격자와 육각 헥스 격자의 전투기 선회 비교 모식도" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="arr-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="currentColor" opacity="0.72"/>
    </marker>
    <marker id="arr-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#D94E34"/>
    </marker>
  </defs>

  <!-- Left Panel: Square Grid -->
  <g transform="translate(22, 18)">
    <rect x="0" y="0" width="340" height="274" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="1.2"/>
    <text x="18" y="28" font-size="12" font-weight="700" fill="currentColor" opacity="0.62" letter-spacing="0.08em">SQUARE GRID · 4방향 직각</text>
    <text x="18" y="46" font-size="11" fill="currentColor" opacity="0.5">90°로 각지게 꺾여 장기 말처럼 멈춤</text>

    <!-- 4x3 Square Grid -->
    <g transform="translate(56, 66)" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" fill="none">
      <rect x="0" y="0" width="56" height="56"/><rect x="56" y="0" width="56" height="56"/><rect x="112" y="0" width="56" height="56"/><rect x="168" y="0" width="56" height="56"/>
      <rect x="0" y="56" width="56" height="56"/><rect x="56" y="56" width="56" height="56"/><rect x="112" y="56" width="56" height="56"/><rect x="168" y="56" width="56" height="56"/>
      <rect x="0" y="112" width="56" height="56"/><rect x="56" y="112" width="56" height="56"/><rect x="112" y="112" width="56" height="56"/><rect x="168" y="112" width="56" height="56"/>

      <!-- Rigid 90-degree path -->
      <polyline points="28,140 28,84 84,84 140,84 140,28" stroke="#D94E34" stroke-width="2.4" stroke-dasharray="5 4" marker-end="url(#arr-acc)"/>
      <!-- 90-deg angle markers -->
      <path d="M 28 96 L 40 96 L 40 84" stroke="#D94E34" stroke-width="1.3" opacity="0.8"/>
      <path d="M 128 84 L 128 72 L 140 72" stroke="#D94E34" stroke-width="1.3" opacity="0.8"/>
      <text x="44" y="102" font-size="10" font-weight="700" fill="#D94E34" stroke="none">90°</text>
      <text x="103" y="74" font-size="10" font-weight="700" fill="#D94E34" stroke="none">90°</text>

      <!-- Plane A (Red) at start -->
      <g transform="translate(28, 140)">
        <path d="M 0 -13 L 4 -3 L 15 -1 L 15 3 L 4 2 L 2 11 L 7 13 L -7 13 L -2 11 L -4 2 L -15 3 L -15 -1 L -4 -3 Z" fill="#D94E34" stroke="none"/>
      </g>
      <!-- Plane B (Target) -->
      <g transform="translate(196, 28) rotate(90)">
        <path d="M 0 -13 L 4 -3 L 15 -1 L 15 3 L 4 2 L 2 11 L 7 13 L -7 13 L -2 11 L -4 2 L -15 3 L -15 -1 L -4 -3 Z" fill="currentColor" opacity="0.78" stroke="none"/>
      </g>
    </g>
    <text x="170" y="256" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor" opacity="0.72">대각선 각도 없음 · 꼬리 진입이 뚝 끊김</text>
  </g>

  <!-- Center Arrow -->
  <g transform="translate(366, 145)">
    <line x1="0" y1="10" x2="26" y2="10" stroke="#D94E34" stroke-width="2.2" marker-end="url(#arr-acc)"/>
  </g>

  <!-- Right Panel: Hex Grid -->
  <g transform="translate(398, 18)">
    <rect x="0" y="0" width="340" height="274" rx="10" fill="none" stroke="#D94E34" stroke-opacity="0.45" stroke-width="1.4"/>
    <text x="18" y="28" font-size="12" font-weight="700" fill="#D94E34" letter-spacing="0.08em">HEX GRID · 6개 변(선) 기준 6방향</text>
    <text x="18" y="46" font-size="11" fill="currentColor" opacity="0.58">기수가 육각 변을 향해 60°씩 선회하며 후방 진입</text>

    <!-- Hex cells (flat-top r=31, dx=46.5, dy=53.7) -->
    <g transform="translate(64, 94)" stroke="currentColor" stroke-opacity="0.24" stroke-width="1.05" fill="none">
      <!-- Row 0 -->
      <polygon points="31,0 15.5,26.8 -15.5,26.8 -31,0 -15.5,-26.8 15.5,-26.8" transform="translate(0,26.8)"/>
      <polygon points="31,0 15.5,26.8 -15.5,26.8 -31,0 -15.5,-26.8 15.5,-26.8" transform="translate(46.5,0)"/>
      <polygon points="31,0 15.5,26.8 -15.5,26.8 -31,0 -15.5,-26.8 15.5,-26.8" transform="translate(93,26.8)"/>
      <polygon points="31,0 15.5,26.8 -15.5,26.8 -31,0 -15.5,-26.8 15.5,-26.8" transform="translate(139.5,0)" fill="#D94E34" fill-opacity="0.09" stroke="#D94E34" stroke-opacity="0.55"/>
      <polygon points="31,0 15.5,26.8 -15.5,26.8 -31,0 -15.5,-26.8 15.5,-26.8" transform="translate(186,26.8)"/>
      <!-- Row 1 -->
      <polygon points="31,0 15.5,26.8 -15.5,26.8 -31,0 -15.5,-26.8 15.5,-26.8" transform="translate(0,80.5)"/>
      <polygon points="31,0 15.5,26.8 -15.5,26.8 -31,0 -15.5,-26.8 15.5,-26.8" transform="translate(46.5,53.7)"/>
      <polygon points="31,0 15.5,26.8 -15.5,26.8 -31,0 -15.5,-26.8 15.5,-26.8" transform="translate(93,80.5)"/>
      <polygon points="31,0 15.5,26.8 -15.5,26.8 -31,0 -15.5,-26.8 15.5,-26.8" transform="translate(139.5,53.7)"/>
      <polygon points="31,0 15.5,26.8 -15.5,26.8 -31,0 -15.5,-26.8 15.5,-26.8" transform="translate(186,80.5)"/>
      <!-- Row 2 -->
      <polygon points="31,0 15.5,26.8 -15.5,26.8 -31,0 -15.5,-26.8 15.5,-26.8" transform="translate(46.5,107.4)"/>
      <polygon points="31,0 15.5,26.8 -15.5,26.8 -31,0 -15.5,-26.8 15.5,-26.8" transform="translate(139.5,107.4)"/>

      <!-- Edge-crossing pursuit path: (46.5,107.4) --60°--> (93,80.5) --0°--> (93,26.8) --60°--> (139.5,0) -->
      <path d="M 58 100.8 L 93 80.5 L 93 26.8 L 128 6.6" stroke="#D94E34" stroke-width="2.4" stroke-linejoin="round" marker-end="url(#arr-acc)"/>
      <text x="86" y="132" font-size="10" font-weight="700" fill="#D94E34" stroke="none">변 직교 60° 선회</text>

      <!-- Firing line perpendicular to shared edge (120°) -->
      <line x1="152" y1="7.2" x2="174" y2="19.9" stroke="#D94E34" stroke-width="2" stroke-dasharray="3 3"/>

      <!-- Pursuer Plane (Red) facing 60° (perpendicular to top-right flat edge) -->
      <g transform="translate(46.5, 107.4) rotate(60)">
        <path d="M 0 -13 L 4 -3 L 15 -1 L 15 3 L 4 2 L 2 11 L 7 13 L -7 13 L -2 11 L -4 2 L -15 3 L -15 -1 L -4 -3 Z" fill="#D94E34" stroke="none"/>
      </g>
      <!-- Pursuer Ghost at Dead Six facing 120° (perpendicular to bottom-right flat edge) -->
      <g transform="translate(139.5, 0) rotate(120)" opacity="0.95">
        <path d="M 0 -12 L 3.5 -2.5 L 13 -1 L 13 2.5 L 3.5 1.8 L 1.8 10 L 6 12 L -6 12 L -1.8 10 L -3.5 1.8 L -13 2.5 L -13 -1 L -3.5 -2.5 Z" fill="#D94E34" stroke="none"/>
      </g>
      <!-- Target Plane (Ink) facing 120° (perpendicular to bottom-right flat edge) -->
      <g transform="translate(186, 26.8) rotate(120)">
        <path d="M 0 -13 L 4 -3 L 15 -1 L 15 3 L 4 2 L 2 11 L 7 13 L -7 13 L -2 11 L -4 2 L -15 3 L -15 -1 L -4 -3 Z" fill="currentColor" opacity="0.82" stroke="none"/>
      </g>
      <text x="139.5" y="-31" text-anchor="middle" font-size="10" font-weight="700" fill="#D94E34" stroke="none">정후방(데드식스) 포착!</text>
    </g>
    <text x="170" y="256" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D94E34">6개 변 기준 6방향 · 꼬리 물기 동선이 한눈에 보임</text>
  </g>
</svg>`,
  },

  "kainosaur-alpha-cards": {
    label: "그림 03 · 초기 알파 재활용 덱(20장)",
    title: "공중전 알파 테스트에 돌려 쓴 〈카이노소어〉 공룡 카드 3색 배지",
    caption: "원래는 공룡의 머리·몸·꼬리 부위를 모으는 미완성 카드게임이었다. 비장한 공중전을 시험하며 정작 왼쪽 위 색깔 도형(주황 삼각형·초록 사각형·파랑 오각형)만 보고 20장 알파 덱으로 재활용했다.",
    svg: `<svg viewBox="0 0 760 278" role="img" aria-label="카이노소어 공룡 카드의 주황 삼각형, 초록 사각형, 파랑 오각형 배지를 알파 덱 20장으로 재활용한 도식" xmlns="http://www.w3.org/2000/svg">
  <!-- Card 1: Orange Triangle (13 cards) -->
  <g transform="translate(32, 16)">
    <rect x="0" y="0" width="212" height="244" rx="12" fill="none" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.4"/>
    <!-- Top-left Orange Triangle Badge -->
    <polygon points="34,12 58,52 10,52" fill="#E67E22" stroke="currentColor" stroke-opacity="0.35" stroke-width="1"/>
    <text x="34" y="45" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">5</text>
    <rect x="66" y="16" width="132" height="32" rx="6" fill="none" stroke="currentColor" stroke-opacity="0.28" stroke-width="1"/>
    <text x="132" y="31" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">아파토사우루스 등</text>
    <text x="132" y="43" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.55">3파츠 공룡 카드 (5점)</text>
    <!-- Center placeholder box -->
    <rect x="18" y="60" width="176" height="72" rx="6" fill="#E67E22" fill-opacity="0.08" stroke="#E67E22" stroke-opacity="0.4" stroke-dasharray="4 3"/>
    <text x="106" y="92" text-anchor="middle" font-size="11" font-weight="700" fill="#E67E22">원래는 귀여운 공룡 일러스트</text>
    <text x="106" y="110" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.6">(머리 · 몸 · 꼬리 수집용)</text>
    <!-- Bottom parts pills -->
    <g transform="translate(36, 140)" font-size="9.5" font-weight="700">
      <rect x="0" y="0" width="38" height="20" rx="4" fill="#E67E22"/><text x="19" y="14" text-anchor="middle" fill="#FFF">머리</text>
      <rect x="48" y="0" width="38" height="20" rx="4" fill="none" stroke="currentColor" stroke-opacity="0.35"/><text x="67" y="14" text-anchor="middle" fill="currentColor" opacity="0.7">몸</text>
      <rect x="96" y="0" width="38" height="20" rx="4" fill="none" stroke="currentColor" stroke-opacity="0.35"/><text x="115" y="14" text-anchor="middle" fill="currentColor" opacity="0.7">꼬리</text>
    </g>
    <!-- Dogfight Alpha Mapping -->
    <line x1="16" y1="174" x2="196" y2="174" stroke="currentColor" stroke-opacity="0.16"/>
    <text x="106" y="196" text-anchor="middle" font-size="12.5" font-weight="800" fill="#E67E22">알파 주황 카드 · 13장</text>
    <text x="106" y="216" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">1헥스 이동 + 1회 회전</text>
    <text x="106" y="232" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.58">기본 기동 담당</text>
  </g>

  <!-- Card 2: Green Square (5 cards) -->
  <g transform="translate(274, 16)">
    <rect x="0" y="0" width="212" height="244" rx="12" fill="none" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.4"/>
    <!-- Top-left Green Square Badge -->
    <rect x="14" y="14" width="40" height="38" rx="4" fill="#4E9F3D" stroke="currentColor" stroke-opacity="0.35" stroke-width="1"/>
    <text x="34" y="38" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFFFF">7</text>
    <rect x="66" y="16" width="132" height="32" rx="6" fill="none" stroke="currentColor" stroke-opacity="0.28" stroke-width="1"/>
    <text x="132" y="31" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">스피노사우루스 등</text>
    <text x="132" y="43" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.55">4파츠 공룡 카드 (7점)</text>
    <rect x="18" y="60" width="176" height="72" rx="6" fill="#4E9F3D" fill-opacity="0.08" stroke="#4E9F3D" stroke-opacity="0.4" stroke-dasharray="4 3"/>
    <text x="106" y="92" text-anchor="middle" font-size="11" font-weight="700" fill="#4E9F3D">초록 사각형 배지만 보고</text>
    <text x="106" y="110" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.6">고속 이동 카드로 전용</text>
    <g transform="translate(22, 140)" font-size="9.5" font-weight="700">
      <rect x="0" y="0" width="36" height="20" rx="4" fill="#4E9F3D"/><text x="18" y="14" text-anchor="middle" fill="#FFF">머리</text>
      <rect x="44" y="0" width="36" height="20" rx="4" fill="none" stroke="currentColor" stroke-opacity="0.35"/><text x="62" y="14" text-anchor="middle" fill="currentColor" opacity="0.7">몸</text>
      <rect x="88" y="0" width="36" height="20" rx="4" fill="none" stroke="currentColor" stroke-opacity="0.35"/><text x="106" y="14" text-anchor="middle" fill="currentColor" opacity="0.7">등</text>
      <rect x="132" y="0" width="36" height="20" rx="4" fill="none" stroke="currentColor" stroke-opacity="0.35"/><text x="150" y="14" text-anchor="middle" fill="currentColor" opacity="0.7">꼬리</text>
    </g>
    <line x1="16" y1="174" x2="196" y2="174" stroke="currentColor" stroke-opacity="0.16"/>
    <text x="106" y="196" text-anchor="middle" font-size="12.5" font-weight="800" fill="#4E9F3D">알파 초록 카드 · 5장</text>
    <text x="106" y="216" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">2헥스 이동 + 1회 회전</text>
    <text x="106" y="232" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.58">추격·거리 벌리기 담당</text>
  </g>

  <!-- Card 3: Blue Pentagon (2 cards) -->
  <g transform="translate(516, 16)">
    <rect x="0" y="0" width="212" height="244" rx="12" fill="none" stroke="#2D7DD2" stroke-opacity="0.6" stroke-width="1.6"/>
    <!-- Top-left Blue Pentagon Badge -->
    <polygon points="34,10 56,26 48,52 20,52 12,26" fill="#2D7DD2" stroke="currentColor" stroke-opacity="0.35" stroke-width="1"/>
    <text x="34" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">10</text>
    <rect x="66" y="16" width="132" height="32" rx="6" fill="none" stroke="currentColor" stroke-opacity="0.28" stroke-width="1"/>
    <text x="132" y="31" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">티라노사우루스 등</text>
    <text x="132" y="43" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.55">5파츠 공룡 카드 (10점)</text>
    <rect x="18" y="60" width="176" height="72" rx="6" fill="#2D7DD2" fill-opacity="0.09" stroke="#2D7DD2" stroke-opacity="0.48" stroke-dasharray="4 3"/>
    <text x="106" y="92" text-anchor="middle" font-size="11" font-weight="700" fill="#2D7DD2">파랑 오각형 = 전략 카드</text>
    <text x="106" y="110" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.65">추격 건너뛰어 밸런스 흔듦</text>
    <g transform="translate(14, 140)" font-size="8.5" font-weight="700">
      <rect x="0" y="0" width="33" height="20" rx="4" fill="#2D7DD2"/><text x="16.5" y="13.5" text-anchor="middle" fill="#FFF">머리</text>
      <rect x="38" y="0" width="33" height="20" rx="4" fill="none" stroke="currentColor" stroke-opacity="0.35"/><text x="54.5" y="13.5" text-anchor="middle" fill="currentColor" opacity="0.7">몸</text>
      <rect x="76" y="0" width="33" height="20" rx="4" fill="none" stroke="currentColor" stroke-opacity="0.35"/><text x="92.5" y="13.5" text-anchor="middle" fill="currentColor" opacity="0.7">꼬리</text>
      <rect x="114" y="0" width="33" height="20" rx="4" fill="none" stroke="currentColor" stroke-opacity="0.35"/><text x="130.5" y="13.5" text-anchor="middle" fill="currentColor" opacity="0.7">앞발</text>
      <rect x="152" y="0" width="33" height="20" rx="4" fill="none" stroke="currentColor" stroke-opacity="0.35"/><text x="168.5" y="13.5" text-anchor="middle" fill="currentColor" opacity="0.7">뒷발</text>
    </g>
    <line x1="16" y1="174" x2="196" y2="174" stroke="currentColor" stroke-opacity="0.16"/>
    <text x="106" y="196" text-anchor="middle" font-size="12.5" font-weight="800" fill="#2D7DD2">알파 파랑 카드 · 2장</text>
    <text x="106" y="216" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor">단숨에 상대 뒤로 침투</text>
    <text x="106" y="232" text-anchor="middle" font-size="10" fill="#D94E34" font-weight="600">→ 추후 판본에서 조정 대상</text>
  </g>
</svg>`,
  },

  "attack-loop-deadsix": {
    label: "그림 04 · Ver 1.0 → Ver 2.0 공격 규칙 변경",
    title: "공격 카드 교착을 푼 일반 공격 + 공격 후 1칸 전진",
    caption: "Ver 1.0에서는 20장 중 3장뿐인 공격 카드가 안 잡히면 꼬리를 잡아도 못 쐈다. Ver 2.0은 위치 조건만 맞으면 무료로 쏘게 바꾸되, 사격 직후 1칸 전진(관성 이동) 규칙을 걸어 무한 사격을 막고 꼬리 물기 리듬을 살렸다.",
    svg: `<svg viewBox="0 0 760 286" role="img" aria-label="Ver 1.0 공격 카드 교착과 Ver 2.0 무료 사격 및 공격 후 1칸 전진 구조 비교" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="arr2-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#D94E34"/>
    </marker>
    <marker id="arr2-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="currentColor" opacity="0.72"/>
    </marker>
  </defs>

  <!-- Left: Ver 1.0 Deadlock -->
  <g transform="translate(20, 16)">
    <rect x="0" y="0" width="346" height="252" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="1.2"/>
    <text x="18" y="28" font-size="12" font-weight="700" fill="currentColor" opacity="0.65" letter-spacing="0.06em">Ver 1.0 · 전용 공격 카드의 함정</text>
    <text x="18" y="46" font-size="11" fill="currentColor" opacity="0.52">20장 중 공격 카드는 단 3장 (슈판다우 기관총)</text>

    <!-- Flow boxes -->
    <g transform="translate(22, 68)">
      <rect x="0" y="0" width="132" height="52" rx="8" fill="none" stroke="currentColor" stroke-opacity="0.3"/>
      <text x="66" y="23" text-anchor="middle" font-size="11.5" font-weight="700" fill="currentColor">애써 꼬리 포착!</text>
      <text x="66" y="40" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.6">최적의 사격각 진입</text>

      <line x1="132" y1="26" x2="162" y2="26" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.8" marker-end="url(#arr2-ink)"/>

      <rect x="166" y="0" width="136" height="52" rx="8" fill="#D94E34" fill-opacity="0.09" stroke="#D94E34" stroke-opacity="0.55"/>
      <text x="234" y="23" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D94E34">손에 공격 카드 없음</text>
      <text x="234" y="40" text-anchor="middle" font-size="10" fill="currentColor" opacity="0.7">사격 불가 · 그냥 스쳐감</text>

      <!-- Result box -->
      <line x1="234" y1="52" x2="234" y2="82" stroke="#D94E34" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#arr2-acc)"/>
      <rect x="20" y="88" width="262" height="66" rx="8" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-dasharray="4 4"/>
      <text x="151" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">양측 모두 공격 카드 뽑힐 때까지 대기</text>
      <text x="151" y="135" text-anchor="middle" font-size="11" fill="#D94E34" font-weight="600">→ 제자리 수비 대치 · 교착 발생</text>
    </g>
  </g>

  <!-- Center Arrow -->
  <g transform="translate(369, 134)">
    <line x1="0" y1="10" x2="24" y2="10" stroke="#D94E34" stroke-width="2.2" marker-end="url(#arr2-acc)"/>
  </g>

  <!-- Right: Ver 2.0 Free Attack + 1-hex inertia + Dead Six -->
  <g transform="translate(396, 16)">
    <rect x="0" y="0" width="346" height="252" rx="10" fill="none" stroke="#D94E34" stroke-opacity="0.48" stroke-width="1.4"/>
    <text x="18" y="28" font-size="12" font-weight="700" fill="#D94E34" letter-spacing="0.06em">Ver 2.0 · 무료 사격 + 공격 후 1칸 전진</text>
    <text x="18" y="46" font-size="11" fill="currentColor" opacity="0.58">공격 카드 삭제 → 위치 조건만 맞으면 즉시 사격</text>

    <!-- Visual Hex Dead Six + 1-hex advance (Flat-top tiled hexes r=22, dx=33, H=38.1, edge-facing 0° UP) -->
    <g transform="translate(82, 152)">
      <!-- Forward empty hex ahead of Target (0, -57.15) -->
      <polygon points="22,0 11,19.05 -11,19.05 -22,0 -11,-19.05 11,-19.05" transform="translate(0,-57.15)" fill="none" stroke="currentColor" stroke-opacity="0.2" stroke-width="1"/>
      <!-- Target hex (0, -19.05) -->
      <polygon points="22,0 11,19.05 -11,19.05 -22,0 -11,-19.05 11,-19.05" transform="translate(0,-19.05)" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.35"/>

      <!-- Dead Six 3 rear hexes sharing Target's 3 rear flat edges -->
      <g stroke="#D94E34" stroke-opacity="0.52" fill="#D94E34" fill-opacity="0.1" stroke-width="1.15">
        <!-- Rear-left (-33, 0) -->
        <polygon points="22,0 11,19.05 -11,19.05 -22,0 -11,-19.05 11,-19.05" transform="translate(-33,0)"/>
        <!-- Rear-right (+33, 0) -->
        <polygon points="22,0 11,19.05 -11,19.05 -22,0 -11,-19.05 11,-19.05" transform="translate(33,0)"/>
        <!-- Direct rear (0, +19.05) — Attacker position -->
        <polygon points="22,0 11,19.05 -11,19.05 -22,0 -11,-19.05 11,-19.05" transform="translate(0,19.05)" fill-opacity="0.22" stroke-width="1.6"/>
      </g>

      <!-- Target plane (Ink) at (0, -19.05) facing 0° UP (perpendicular to top flat edge) -->
      <g transform="translate(0, -19.05)">
        <path d="M 0 -11 L 3.3 -2 L 11.5 -1 L 11.5 2.4 L 3.3 1.4 L 1.4 8.8 L 5.2 10.5 L -5.2 10.5 L -1.4 8.8 L -3.3 1.4 L -11.5 2.4 L -11.5 -1 L -3.3 -2 Z" fill="currentColor" opacity="0.84"/>
      </g>

      <!-- Attacker plane (Red) at direct rear (0, +19.05) facing 0° UP (perpendicular to shared flat edge) -->
      <g transform="translate(0, 19.05)">
        <path d="M 0 -11 L 3.3 -2 L 11.5 -1 L 11.5 2.4 L 3.3 1.4 L 1.4 8.8 L 5.2 10.5 L -5.2 10.5 L -1.4 8.8 L -3.3 1.4 L -11.5 2.4 L -11.5 -1 L -3.3 -2 Z" fill="#D94E34"/>
      </g>

      <!-- Ghost attacker after mandatory 1-hex front-right inertia move to (+33, 0) facing 60° -->
      <g transform="translate(33, 0) rotate(60)" opacity="0.38">
        <path d="M 0 -10 L 3 -2 L 10.5 -0.8 L 10.5 2.2 L 3 1.3 L 1.3 8 L 4.8 9.5 L -4.8 9.5 L -1.3 8 L -3 1.3 L -10.5 2.2 L -10.5 -0.8 L -3 -2 Z" fill="#D94E34"/>
      </g>

      <!-- Firing arrow straight UP (0°) across shared horizontal flat edge -->
      <line x1="0" y1="7" x2="0" y2="-7" stroke="#D94E34" stroke-width="2.4" stroke-dasharray="2.5 2" marker-end="url(#arr2-acc)"/>
      <!-- 1-hex front-right inertia move arrow crossing 60° flat edge -->
      <path d="M 11 16 Q 21 11 26 5" fill="none" stroke="currentColor" stroke-opacity="0.82" stroke-width="1.8" marker-end="url(#arr2-ink)"/>

      <text x="0" y="55" text-anchor="middle" font-size="10" font-weight="700" fill="#D94E34">적기 후방 3칸(변 기준)</text>
      <text x="0" y="70" text-anchor="middle" font-size="9.6" font-weight="600" fill="currentColor" opacity="0.76">사격 직후 전측방 1칸 전진</text>

      <!-- Right-side legend -->
      <g transform="translate(82, -74)" font-size="10.8" fill="currentColor">
        <text x="0" y="0" font-weight="700" fill="#D94E34">1. 카드 비용 0 (즉시 사격)</text>
        <text x="0" y="17" opacity="0.75">뒤를 잡으면 망설임 없이 발사</text>
        <text x="0" y="42" font-weight="700">2. 사격 후 전측방 1칸 이동</text>
        <text x="0" y="59" opacity="0.75">제자리 무한 사격 원천 차단</text>
        <text x="0" y="84" font-weight="700">3. 필살기는 '전술 토큰' 분리</text>
        <text x="0" y="101" opacity="0.75">한 방의 쾌감은 특수 공격으로</text>
      </g>
    </g>
  </g>
</svg>`,
  },

  "turn-sequence-loop": {
    label: "그림 05 · 〈도그파이트: 1917〉 한 차례 3단계 흐름 (정식판 기준)",
    title: "한 차례가 굴러가는 순서 — 시야 확보 → 상황 인식 → 교전 (정식판 기준)",
    caption: "Ver 2.0 새벽 개편의 뼈대가 정식판에서 세 단계 구조와 공식 용어로 정돈됐다. 비행 카드 더미가 곧 체력(HP)이자 기동 수단이고, 사격 직후 1칸 관성 전진이 꼬리 물기 템포를 강제한다.",
    svg: `<svg viewBox="0 0 760 222" role="img" aria-label="시야 확보, 상황 인식, 교전의 한 차례 3단계 진행 흐름 모식도" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="arr-turn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#D94E34"/>
    </marker>
  </defs>

  <!-- Step 1 -->
  <g transform="translate(20, 18)">
    <rect x="0" y="0" width="214" height="176" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.3"/>
    <text x="16" y="28" font-size="11" font-weight="800" fill="#2D7DD2" letter-spacing="0.06em">STEP 1 · 시야 확보</text>
    <text x="16" y="49" font-size="13" font-weight="800" fill="currentColor">비행 카드 뽑기</text>
    <line x1="16" y1="62" x2="198" y2="62" stroke="currentColor" stroke-opacity="0.14"/>
    <text x="16" y="84" font-size="11" fill="currentColor" opacity="0.82">• 20장 덱에서 손패 보충</text>
    <text x="16" y="106" font-size="11" fill="currentColor" opacity="0.82">• 덱 = 기동 수단 겸 체력(HP)</text>
    <text x="16" y="128" font-size="10.5" fill="#D94E34" font-weight="700">• 뽑을 카드가 없으면 추락 위기</text>
    <text x="16" y="156" font-size="10" fill="currentColor" opacity="0.58">맞을수록 남은 선택지도 함께 줄어듦</text>
  </g>

  <line x1="238" y1="106" x2="266" y2="106" stroke="#D94E34" stroke-width="2.2" marker-end="url(#arr-turn)"/>

  <!-- Step 2 -->
  <g transform="translate(272, 18)">
    <rect x="0" y="0" width="214" height="176" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.3"/>
    <text x="16" y="28" font-size="11" font-weight="800" fill="#4E9F3D" letter-spacing="0.06em">STEP 2 · 상황 인식</text>
    <text x="16" y="49" font-size="13" font-weight="800" fill="currentColor">손패 정돈 · 실속 확인</text>
    <line x1="16" y1="62" x2="198" y2="62" stroke="currentColor" stroke-opacity="0.14"/>
    <text x="16" y="84" font-size="11" fill="currentColor" opacity="0.82">• 유연한 판단: 손패 정리·순환</text>
    <text x="16" y="106" font-size="11" fill="currentColor" opacity="0.82">• 앞이 막히면 임멜만 턴(180°)</text>
    <text x="16" y="128" font-size="10.5" fill="#D94E34" font-weight="700">• 기동 카드 없으면 블랙아웃(실속)</text>
    <text x="16" y="156" font-size="10" fill="currentColor" opacity="0.58">페널티 1장 + 1칸 이동 후 교전 생략</text>
  </g>

  <line x1="490" y1="106" x2="518" y2="106" stroke="#D94E34" stroke-width="2.2" marker-end="url(#arr-turn)"/>

  <!-- Step 3 -->
  <g transform="translate(524, 18)">
    <rect x="0" y="0" width="216" height="176" rx="10" fill="#D94E34" fill-opacity="0.06" stroke="#D94E34" stroke-opacity="0.5" stroke-width="1.4"/>
    <text x="16" y="28" font-size="11" font-weight="800" fill="#D94E34" letter-spacing="0.06em">STEP 3 · 교전</text>
    <text x="16" y="49" font-size="13" font-weight="800" fill="currentColor">기동 · 사격 · 전술 행동</text>
    <line x1="16" y1="62" x2="200" y2="62" stroke="#D94E34" stroke-opacity="0.22"/>
    <text x="16" y="84" font-size="11" fill="currentColor" opacity="0.86">• 기동 카드로 헥스 이동·선회</text>
    <text x="16" y="106" font-size="11" fill="currentColor" opacity="0.86">• 전략적 위치 도착 → 전술 토큰 획득</text>
    <text x="16" y="128" font-size="11" fill="#D94E34" font-weight="700">• 적 후방(데드식스) → 무료 사격 + 1칸 전진</text>
    <text x="16" y="156" font-size="10" fill="currentColor" opacity="0.62">토큰 소모: 집중(1)·재구성(2)·긴급 정비(3)</text>
  </g>
</svg>`,
  },

  "planes-270-slipturn": {
    label: "그림 06 · 4대 전투기 구도와 기동 규칙",
    title: "본편 4대 전투기 구도 · 카멜 270° 우회전 · 포커 '슬립 턴'의 한계",
    caption: "독일 둘(포커·알바트로스)과 연합군 둘(카멜·스패드)은 각기 다른 실제 기체 특성과 결함을 개성으로 옮겼다. 카멜의 270° 우회전은 비행 카드에 녹여 냈지만, 방어 중 기체 위치가 바뀌는 포커의 '슬립 턴'은 Ver 3.1에서 턴 꼬임을 막으려 덜어 냈다가 Ver 4.0 개인판과 정식판의 특수 행동으로 되살렸다.",
    svg: `<svg viewBox="0 0 760 326" role="img" aria-label="본편 4대 전투기 진영 지도, 솝위드 카멜 270도 우회전, 포커 슬립 턴 2D 헥스판 한계 모식도" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="arr3-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#D94E34"/>
    </marker>
    <marker id="arr3-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="currentColor" opacity="0.7"/>
    </marker>
  </defs>

  <!-- Top Strip: 4-Plane Lineup -->
  <g transform="translate(20, 14)">
    <rect x="0" y="0" width="720" height="86" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="1.2"/>
    <text x="16" y="22" font-size="11" font-weight="700" fill="currentColor" opacity="0.6" letter-spacing="0.08em">본편 4대 전투기 진영 지도 (독일 2 vs 연합군 2)</text>

    <!-- 4 cards -->
    <g transform="translate(16, 32)" font-size="10.5">
      <rect x="0" y="0" width="164" height="44" rx="6" fill="#D94E34" fill-opacity="0.09" stroke="#D94E34" stroke-opacity="0.45"/>
      <text x="10" y="18" font-weight="800" fill="#D94E34">독일 · 포커 Dr.I</text>
      <text x="10" y="34" font-size="9.5" fill="currentColor" opacity="0.72">초심자 기준 · 선회력 최강</text>

      <rect x="174" y="0" width="164" height="44" rx="6" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-opacity="0.25"/>
      <text x="184" y="18" font-weight="800" fill="currentColor">독일 · 알바트로스 D.III</text>
      <text x="184" y="34" font-size="9.5" fill="currentColor" opacity="0.72">변칙 기동 · 붐 앤 줌 압박</text>

      <rect x="352" y="0" width="164" height="44" rx="6" fill="#2D7DD2" fill-opacity="0.08" stroke="#2D7DD2" stroke-opacity="0.45"/>
      <text x="362" y="18" font-weight="800" fill="#2D7DD2">영국 · 솝위드 카멜</text>
      <text x="362" y="34" font-size="9.5" fill="currentColor" opacity="0.72">숙련자용 · 좌 약점/우 강점</text>

      <rect x="526" y="0" width="162" height="44" rx="6" fill="#4E9F3D" fill-opacity="0.08" stroke="#4E9F3D" stroke-opacity="0.45"/>
      <text x="536" y="18" font-weight="800" fill="#4E9F3D">프랑스 · 스패드 S.XIII</text>
      <text x="536" y="34" font-size="9.5" fill="currentColor" opacity="0.72">400km/h 급강하 · 공수 전환</text>
    </g>
  </g>

  <!-- Bottom Left: Camel 270° Right Turn -->
  <g transform="translate(20, 114)">
    <rect x="0" y="0" width="350" height="198" rx="10" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="1.2"/>
    <text x="16" y="25" font-size="11.5" font-weight="700" fill="#2D7DD2">① 카멜의 결함 고증 — 좌 90° 대신 우 270°</text>
    <text x="16" y="42" font-size="10.2" fill="currentColor" opacity="0.58">로터리 엔진 회전 토크 탓에 우회전이 2배 빨랐던 실제 조종술</text>

    <g transform="translate(118, 124)">
      <!-- Slow Left 90 (crossed out) -->
      <path d="M 0 -6 Q -22 -24 -48 -18" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="3 3" marker-end="url(#arr3-ink)"/>
      <text x="-44" y="-28" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.55">좌 90° (느림·실속 위험)</text>
      <line x1="-34" y1="-22" x2="-22" y2="-10" stroke="#D94E34" stroke-width="1.8"/>
      <line x1="-22" y1="-22" x2="-34" y2="-10" stroke="#D94E34" stroke-width="1.8"/>

      <!-- Fast Right 270° arc -->
      <path d="M 10 -4 A 34 34 0 1 1 -36 -4" fill="none" stroke="#2D7DD2" stroke-width="2.6" marker-end="url(#arr3-acc)"/>
      <text x="52" y="18" font-size="10.5" font-weight="700" fill="#2D7DD2">우 270° 고속 선회!</text>
      <text x="52" y="34" font-size="9.8" fill="currentColor" opacity="0.72">→ 규칙에 반영: 좌측 페널티</text>
      <text x="52" y="49" font-size="9.8" fill="currentColor" opacity="0.72">+ 우측 기동 추가 이점</text>

      <!-- Subtle flat-top hex guide around plane (facing 0° top flat edge) -->
      <polygon points="22,0 11,19.05 -11,19.05 -22,0 -11,-19.05 11,-19.05" fill="none" stroke="currentColor" stroke-opacity="0.2" stroke-width="1" stroke-dasharray="3 2"/>
      <!-- Plane center (facing 0° UP) -->
      <g transform="translate(0, 0)">
        <path d="M 0 -12 L 3.5 -2 L 13 -1 L 13 2.5 L 3.5 1.8 L 1.5 10 L 6 12 L -6 12 L -1.5 10 L -3.5 1.8 L -13 2.5 L -13 -1 L -3.5 -2 Z" fill="currentColor" opacity="0.82"/>
      </g>
    </g>
  </g>

  <!-- Bottom Right: Fokker Slip Turn 2D Hex Conflict (Flat-top tiled hexes r=21, dx=31.5, H=36.37) -->
  <g transform="translate(390, 114)">
    <rect x="0" y="0" width="350" height="198" rx="10" fill="none" stroke="#D94E34" stroke-opacity="0.42" stroke-width="1.3"/>
    <text x="16" y="25" font-size="11.5" font-weight="700" fill="#D94E34">② 포커 '슬립 턴' — 2D 헥스판에서 턴이 꼬인 이유</text>
    <text x="16" y="42" font-size="10.2" fill="currentColor" opacity="0.58">방어자 차례가 아닌데 회피마다 기체 위치·각도가 바뀜</text>

    <g transform="translate(82, 124)">
      <!-- Properly tiled flat-top hex cluster -->
      <g stroke="currentColor" stroke-opacity="0.25" fill="none" stroke-width="1.1">
        <!-- Context left hex (-31.5, 0) -->
        <polygon points="21,0 10.5,18.19 -10.5,18.19 -21,0 -10.5,-18.19 10.5,-18.19" transform="translate(-31.5, 0)" stroke-opacity="0.16"/>
        <!-- Attacker hex (0, +18.19) -->
        <polygon points="21,0 10.5,18.19 -10.5,18.19 -21,0 -10.5,-18.19 10.5,-18.19" transform="translate(0, 18.19)"/>
        <!-- Defender original hex (0, -18.19) -->
        <polygon points="21,0 10.5,18.19 -10.5,18.19 -21,0 -10.5,-18.19 10.5,-18.19" transform="translate(0, -18.19)"/>
        <!-- Slip-turn destination hex (+31.5, 0) -->
        <polygon points="21,0 10.5,18.19 -10.5,18.19 -21,0 -10.5,-18.19 10.5,-18.19" transform="translate(31.5, 0)" stroke="#D94E34" stroke-dasharray="3 2" fill="#D94E34" fill-opacity="0.1"/>
      </g>
      <!-- Attacker at (0, +18.19) facing 0° UP (perpendicular to shared flat edge) -->
      <g transform="translate(0, 18.19)">
        <path d="M 0 -10 L 3 -2 L 10.5 -1 L 10.5 2 L 3 1.5 L 1.4 8 L 4.8 9.8 L -4.8 9.8 L -1.4 8 L -3 1.5 L -10.5 2 L -10.5 -1 L -3 -2 Z" fill="currentColor" opacity="0.8"/>
      </g>
      <!-- Firing arrow straight UP (0°) across shared flat edge -->
      <line x1="0" y1="6" x2="0" y2="-6" stroke="currentColor" stroke-opacity="0.58" stroke-width="1.8" stroke-dasharray="2.5 2" marker-end="url(#arr3-ink)"/>
      <!-- Defender original at (0, -18.19) facing 0° UP (faded) -->
      <g transform="translate(0, -18.19)" opacity="0.28">
        <path d="M 0 -10 L 3 -2 L 10.5 -1 L 10.5 2 L 3 1.5 L 1.4 8 L 4.8 9.8 L -4.8 9.8 L -1.4 8 L -3 1.5 L -10.5 2 L -10.5 -1 L -3 -2 Z" fill="#D94E34"/>
      </g>
      <!-- Slip-turn out-of-turn jump across 120° flat edge to (+31.5, 0), facing 240° (edge-facing) -->
      <path d="M 9 -14 Q 21 -12 25 -6" fill="none" stroke="#D94E34" stroke-width="2" marker-end="url(#arr3-acc)"/>
      <g transform="translate(31.5, 0) rotate(240)">
        <path d="M 0 -10 L 3 -2 L 10.5 -1 L 10.5 2 L 3 1.5 L 1.4 8 L 4.8 9.8 L -4.8 9.8 L -1.4 8 L -3 1.5 L -10.5 2 L -10.5 -1 L -3 -2 Z" fill="#D94E34"/>
      </g>

      <!-- Annotation -->
      <g transform="translate(84, -30)" font-size="10.2" fill="currentColor">
        <text x="0" y="0" font-weight="700" fill="#D94E34">공격자 턴 도중 배치 붕괴</text>
        <text x="0" y="17" opacity="0.75">다음 수 계산·예외 규칙 폭증</text>
        <text x="0" y="42" font-weight="700">Ver 3.1: 회피 이동 과감히 삭제</text>
        <text x="0" y="59" opacity="0.75">→ Ver 4.0·정식판 '특수 행동' 부활</text>
      </g>
    </g>
  </g>
</svg>`,
  },

  "four-planes-matrix": {
    label: "그림 07 · 4기체 × 4파일럿 비대칭 설계 요약",
    title: "역사적 결함에서 공략법까지 — 본편 4기체와 에이스 4인의 설계 역할",
    caption: "기체 넷은 실제 물리 결함을 각기 다른 상대 공략법으로 옮겼고, 파일럿 넷은 기획자가 실무에서 부딪히는 서로 다른 네 가지 설계 난제를 분담했다.",
    svg: `<svg viewBox="0 0 760 284" role="img" aria-label="포커, 카멜, 알바트로스, 스패드 4기체와 만프레드, 맥라렌, 뢰벤하르트, 퐁크 4파일럿 비대칭 설계 매트릭스" xmlns="http://www.w3.org/2000/svg">
  <!-- Header Row -->
  <g transform="translate(18, 14)" font-size="10.8" font-weight="800" fill="currentColor">
    <rect x="0" y="0" width="724" height="30" rx="6" fill="currentColor" fill-opacity="0.07"/>
    <text x="14" y="19">기체 · 진영</text>
    <text x="148" y="19">고증 특성 · 결함</text>
    <text x="318" y="19">규칙 구현 · 대응 공략법</text>
    <text x="520" y="19">전담 파일럿 · 기획 난제 원형</text>
  </g>

  <!-- Row 1: Fokker -->
  <g transform="translate(18, 52)" font-size="10.2" fill="currentColor">
    <rect x="0" y="0" width="724" height="50" rx="6" fill="none" stroke="#D94E34" stroke-opacity="0.4" stroke-width="1.2"/>
    <text x="14" y="21" font-weight="800" fill="#D94E34">포커 Dr.I</text>
    <text x="14" y="38" font-size="9.5" opacity="0.62">독일 · 삼엽기</text>
    <text x="148" y="21" font-weight="600">삼엽 날개 · 세차 현상</text>
    <text x="148" y="38" font-size="9.5" opacity="0.68">최고 선회력, 느린 속도</text>
    <text x="318" y="21" font-weight="600">입문 기준 기체 · 정밀 근접 선회</text>
    <text x="318" y="38" font-size="9.5" opacity="0.68">공략: 선회전 피하고 거리 벌리기</text>
    <text x="520" y="21" font-weight="700" fill="#D94E34">만프레드 (자료 과잉의 절제)</text>
    <text x="520" y="38" font-size="9.5" opacity="0.7">후보 셋 버리고 키워드 2개로 압축</text>
  </g>

  <!-- Row 2: Camel -->
  <g transform="translate(18, 108)" font-size="10.2" fill="currentColor">
    <rect x="0" y="0" width="724" height="50" rx="6" fill="none" stroke="#2D7DD2" stroke-opacity="0.4" stroke-width="1.2"/>
    <text x="14" y="21" font-weight="800" fill="#2D7DD2">솝위드 카멜</text>
    <text x="14" y="38" font-size="9.5" opacity="0.62">영국 · 복엽기</text>
    <text x="148" y="21" font-weight="600">기수 90% 중량 · 회전 토크</text>
    <text x="148" y="38" font-size="9.5" opacity="0.68">좌 90° 대신 우 270° 고속 선회</text>
    <text x="318" y="21" font-weight="600">좌측 페널티 · 우측 이동 이점</text>
    <text x="318" y="38" font-size="9.5" opacity="0.68">공략: 좌측으로 몰아넣어 선회 봉쇄</text>
    <text x="520" y="21" font-weight="700" fill="#2D7DD2">맥라렌 (자료 공백의 역설계)</text>
    <text x="520" y="38" font-size="9.5" opacity="0.7">억지 고증 대신 테스트 승률 보정</text>
  </g>

  <!-- Row 3: Albatros -->
  <g transform="translate(18, 164)" font-size="10.2" fill="currentColor">
    <rect x="0" y="0" width="724" height="50" rx="6" fill="none" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.2"/>
    <text x="14" y="21" font-weight="800">알바트로스 D.III</text>
    <text x="14" y="38" font-size="9.5" opacity="0.62">독일 · 복엽기</text>
    <text x="148" y="21" font-weight="600">피의 4월 · 고고도 급강하</text>
    <text x="148" y="38" font-size="9.5" opacity="0.68">빠른 직선 속도 · 기본 화력 의도적 하향</text>
    <text x="318" y="21" font-weight="600">같은 방향 2칸 조건 · 붐 앤 줌 압박</text>
    <text x="318" y="38" font-size="9.5" opacity="0.68">공략: 고속 직선축 이탈해 측면 잡기</text>
    <text x="520" y="21" font-weight="700">뢰벤하르트 (차선책의 시너지)</text>
    <text x="520" y="38" font-size="9.5" opacity="0.7">낮은 기본 화력을 에이스 능력으로 보완</text>
  </g>

  <!-- Row 4: SPAD -->
  <g transform="translate(18, 220)" font-size="10.2" fill="currentColor">
    <rect x="0" y="0" width="724" height="50" rx="6" fill="none" stroke="#4E9F3D" stroke-opacity="0.42" stroke-width="1.2"/>
    <text x="14" y="21" font-weight="800" fill="#4E9F3D">스패드 S.XIII</text>
    <text x="14" y="38" font-size="9.5" opacity="0.62">프랑스 · 복엽기</text>
    <text x="148" y="21" font-weight="600">400km/h 급강하 · 시동 착륙</text>
    <text x="148" y="38" font-size="9.5" opacity="0.68">저속에서 급격히 실속하는 특성</text>
    <text x="318" y="21" font-weight="600">2칸 이하 저속 페널티 · 급강하 회피</text>
    <text x="318" y="38" font-size="9.5" opacity="0.68">공략: 전술 토큰 소모 유도 · 화력 집중</text>
    <text x="520" y="21" font-weight="700" fill="#4E9F3D">르네 퐁크 (동료 기획 리메이크)</text>
    <text x="520" y="38" font-size="9.5" opacity="0.7">미안함을 넘어 턴 꼬임 과감히 수정</text>
  </g>
</svg>`,
  },

  "print-bleed-3mm": {
    label: "그림 08 · 인쇄 공장 출력 가이드 4선",
    title: "파워포인트 파일에 외곽 3mm 재단 여백을 붙인 이유",
    caption: "집에서는 가위질이 1mm 어긋나도 투명 비닐(슬리브)에 끼우면 티가 안 난다. 하지만 공장 재단 칼이 붉은 칼선(Trim Line)에서 조금만 밀려도 흰 여백이 드러나기 때문에, 바깥 3mm 재단 여백(Bleed Zone)까지 배경을 연장해야 했다.",
    svg: `<svg viewBox="0 0 760 282" role="img" aria-label="인쇄 공장 출력 가이드 4선: 안전 영역, 칼선, 3mm 재단 여백 도식" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="arr4-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#D94E34"/>
    </marker>
  </defs>

  <!-- Left: Card Anatomy -->
  <g transform="translate(56, 30)">
    <!-- Bleed Zone (Outer) -->
    <rect x="0" y="0" width="230" height="228" rx="4" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.6"/>
    <!-- Trim Line (Red) -->
    <rect x="20" y="20" width="190" height="188" rx="8" fill="none" stroke="#D94E34" stroke-width="2"/>
    <!-- Green Silhouette / Margin -->
    <rect x="30" y="30" width="170" height="168" rx="6" fill="none" stroke="#4E9F3D" stroke-width="1.2" stroke-opacity="0.8"/>
    <!-- Safe Zone (Blue dashed) -->
    <rect x="42" y="42" width="146" height="144" rx="4" fill="none" stroke="#2D7DD2" stroke-width="1.5" stroke-dasharray="5 3"/>

    <!-- Center Card Preview Content -->
    <text x="115" y="96" text-anchor="middle" font-size="13" font-weight="800" fill="currentColor">일반 기동</text>
    <path d="M 115 112 L 119 124 L 132 126 L 132 130 L 119 129 L 117 140 L 123 142 L 107 142 L 113 140 L 111 129 L 98 130 L 98 126 L 111 124 Z" fill="currentColor" opacity="0.72"/>
    <text x="115" y="164" text-anchor="middle" font-size="10" fill="#2D7DD2" font-weight="600">글자·아이콘 안전 영역</text>

    <!-- 3mm Dimension Bracket -->
    <line x1="0" y1="-8" x2="20" y2="-8" stroke="#D94E34" stroke-width="1.6"/>
    <line x1="0" y1="-12" x2="0" y2="-4" stroke="#D94E34" stroke-width="1.4"/>
    <line x1="20" y1="-12" x2="20" y2="-4" stroke="#D94E34" stroke-width="1.4"/>
    <text x="10" y="-14" text-anchor="middle" font-size="10" font-weight="800" fill="#D94E34">3mm</text>

    <!-- Callout lines to right -->
    <line x1="230" y1="24" x2="292" y2="34" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2"/>
    <line x1="210" y1="82" x2="292" y2="90" stroke="#D94E34" stroke-width="1.4"/>
    <line x1="200" y1="142" x2="292" y2="146" stroke="#4E9F3D" stroke-width="1.2"/>
    <line x1="188" y1="184" x2="292" y2="198" stroke="#2D7DD2" stroke-width="1.2"/>
  </g>

  <!-- Right: 4-Line Legend -->
  <g transform="translate(362, 34)" font-size="11.5" fill="currentColor">
    <g transform="translate(0, 0)">
      <rect x="0" y="4" width="14" height="14" rx="2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-opacity="0.6"/>
      <text x="24" y="15" font-weight="800">① 재단 여백 (Bleed Zone · 바깥 3mm)</text>
      <text x="24" y="33" font-size="10.5" opacity="0.72">칼날이 미세하게 밀려도 흰 띠가 안 보이게 배경을 3mm 더 늘려 둔 구역</text>
    </g>

    <g transform="translate(0, 58)">
      <line x1="0" y1="11" x2="16" y2="11" stroke="#D94E34" stroke-width="2.6"/>
      <text x="24" y="15" font-weight="800" fill="#D94E34">② 칼선 (Trim Line · 실제 재단선)</text>
      <text x="24" y="33" font-size="10.5" opacity="0.72">인쇄소 재단 칼이 실제로 종이를 잘라내는 최종 카드 외곽선</text>
    </g>

    <g transform="translate(0, 114)">
      <line x1="0" y1="11" x2="16" y2="11" stroke="#4E9F3D" stroke-width="2"/>
      <text x="24" y="15" font-weight="800" fill="#4E9F3D">③ 실루엣 기준선 (여유 테두리)</text>
      <text x="24" y="33" font-size="10.5" opacity="0.72">인쇄가 미세하게 밀려도 시각적 균형이 깨지지 않는 경계선</text>
    </g>

    <g transform="translate(0, 168)">
      <line x1="0" y1="11" x2="16" y2="11" stroke="#2D7DD2" stroke-width="2" stroke-dasharray="4 2"/>
      <text x="24" y="15" font-weight="800" fill="#2D7DD2">④ 안전 영역 (Safe Zone · 파란 점선)</text>
      <text x="24" y="33" font-size="10.5" opacity="0.72">글자·아이콘이 잘리지 않고 안전하게 자리 잡아야 하는 내부 구역</text>
    </g>
  </g>
</svg>`,
  },

  "proto-vs-retail-evolution": {
    label: "그림 09 · 자가출판 Ver 4.0 → 정식판 변화 요약",
    title: "계약 이후 출판사 편집 과정을 거치며 달라진 5가지 축",
    caption: "공모전 이후 정식판으로 넘어오면서 핵심 꼬리 물기 구조는 유지하되, 박스 사양·컴포넌트·세부 전술 행동·입문용 파일럿·용어 체계가 한층 정돈됐다. 4기체가 그대로 수록돼 2대2 변형 규칙도 규칙서 말미에 남았다.",
    svg: `<svg viewBox="0 0 760 282" role="img" aria-label="자가출판 Ver 4.0 프로토타입과 코리아보드게임즈 정식판의 5가지 주요 변화 비교" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(18, 14)" font-size="10.8" font-weight="800" fill="currentColor">
    <rect x="0" y="0" width="724" height="30" rx="6" fill="currentColor" fill-opacity="0.07"/>
    <text x="16" y="19">변경 축</text>
    <text x="148" y="19">자가출판 프로토타입 (Ver 4.0)</text>
    <text x="434" y="19" fill="#D94E34">정식 출시판 〈도그파이트: 1917〉</text>
  </g>

  <g transform="translate(18, 52)" font-size="10.3" fill="currentColor">
    <rect x="0" y="0" width="724" height="40" rx="6" fill="none" stroke="currentColor" stroke-opacity="0.18"/>
    <text x="16" y="24" font-weight="800">인원 · 시간</text>
    <text x="148" y="24" opacity="0.78">2~4인(2인 베스트) · 15분 브릿지 목표</text>
    <text x="412" y="24" font-weight="800" fill="#D94E34">→</text>
    <text x="434" y="24" font-weight="700">공식 2인 전용 · 30분 표기 (+ 4인 변형 규칙 수록)</text>
  </g>

  <g transform="translate(18, 98)" font-size="10.3" fill="currentColor">
    <rect x="0" y="0" width="724" height="40" rx="6" fill="none" stroke="currentColor" stroke-opacity="0.18"/>
    <text x="16" y="24" font-weight="800">컴포넌트 · 아트</text>
    <text x="148" y="24" opacity="0.78">223MB PPT 자가 편집 · 아크릴 전투기</text>
    <text x="412" y="24" font-weight="800" fill="#D94E34">→</text>
    <text x="434" y="24" font-weight="700">전문 작화가 2인 · 3D 피규어 · 전용 수납 트레이</text>
  </g>

  <g transform="translate(18, 144)" font-size="10.3" fill="currentColor">
    <rect x="0" y="0" width="724" height="40" rx="6" fill="none" stroke="currentColor" stroke-opacity="0.18"/>
    <text x="16" y="24" font-weight="800">기체 특수 행동</text>
    <text x="148" y="24" opacity="0.78">Ver 4.0 개인판에서 포커 특수 행동 초안 복원</text>
    <text x="412" y="24" font-weight="800" fill="#D94E34">→</text>
    <text x="434" y="24" font-weight="700">포커 ‘슬립 턴’ 등 4기체 전투기 특수 행동 체계 정돈</text>
  </g>

  <g transform="translate(18, 190)" font-size="10.3" fill="currentColor">
    <rect x="0" y="0" width="724" height="40" rx="6" fill="none" stroke="currentColor" stroke-opacity="0.18"/>
    <text x="16" y="24" font-weight="800">카드 · 전술 체계</text>
    <text x="148" y="24" opacity="0.78">단일 재정비 카드 · 전술 토큰 기본 운용</text>
    <text x="412" y="24" font-weight="800" fill="#D94E34">→</text>
    <text x="434" y="24" font-weight="700">유연한 판단 · 집중(1) · 재구성(2) · 긴급 정비(3) 분화</text>
  </g>

  <g transform="translate(18, 236)" font-size="10.3" fill="currentColor">
    <rect x="0" y="0" width="724" height="40" rx="6" fill="none" stroke="#D94E34" stroke-opacity="0.4"/>
    <text x="16" y="24" font-weight="800" fill="#D94E34">입문 · 작명</text>
    <text x="148" y="24" opacity="0.78">실존 에이스 4인 중심 · 가제 〈도그파이트〉</text>
    <text x="412" y="24" font-weight="800" fill="#D94E34">→</text>
    <text x="434" y="24" font-weight="700">멘토 파일럿 ‘패스파인더’ · ‘: 1917’ · ‘데드식스’ · ‘에이스의 직감’</text>
  </g>
</svg>`,
  },

  "three-piles-flow": {
    label: "그림 10 · 3개 카드 더미 순환 구조 (룰북 UX 보완 도식)",
    title: "유연한 판단 · 재구성 · 긴급 정비 — 카드가 오가는 세 갈래 경로",
    caption: "〈도그파이트: 1917〉은 비행·버림·피해 세 더미를 엄격히 분리한다. 버림 더미는 절대 덱으로 돌아가지 않으며, 바닥난 덱(추락 위기)을 살리는 길은 오직 피해 더미에서 최대 3장을 덱에 섞는 ‘긴급 정비’뿐이다.",
    svg: `<svg viewBox="0 0 760 278" role="img" aria-label="유연한 판단, 재구성, 긴급 정비 세 행동의 손패, 비행 카드 더미, 버림 카드 더미, 피해 카드 더미 간 이동 경로 비교 도식" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="arr-p-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#2D7DD2"/>
    </marker>
    <marker id="arr-p-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#4E9F3D"/>
    </marker>
    <marker id="arr-p-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#D94E34"/>
    </marker>
  </defs>

  <!-- Row 1: Flexible Judgment -->
  <g transform="translate(18, 16)">
    <rect x="0" y="0" width="724" height="74" rx="10" fill="#2D7DD2" fill-opacity="0.05" stroke="#2D7DD2" stroke-opacity="0.42" stroke-width="1.3"/>
    <text x="16" y="26" font-size="12" font-weight="800" fill="#2D7DD2">① 유연한 판단</text>
    <text x="16" y="45" font-size="10" fill="currentColor" opacity="0.68">상황 인식 단계 · 턴당 1회</text>
    <text x="16" y="61" font-size="10" font-weight="700" fill="#2D7DD2">손패 1장 버림 → 토큰 +1</text>

    <rect x="192" y="16" width="128" height="42" rx="7" fill="none" stroke="currentColor" stroke-opacity="0.32"/>
    <text x="256" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">손패 (원하는 만큼)</text>
    <text x="256" y="49" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.62">당장 안 쓰는 카드</text>

    <line x1="326" y1="30" x2="394" y2="30" stroke="#2D7DD2" stroke-width="2" marker-end="url(#arr-p-blue)"/>
    <line x1="394" y1="44" x2="326" y2="44" stroke="#2D7DD2" stroke-width="2" marker-end="url(#arr-p-blue)"/>
    <text x="360" y="23" text-anchor="middle" font-size="9.2" font-weight="700" fill="#2D7DD2">같은 장수 교체</text>

    <rect x="402" y="16" width="136" height="42" rx="7" fill="none" stroke="#2D7DD2" stroke-opacity="0.5"/>
    <text x="470" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">비행 카드 더미 (덱)</text>
    <text x="470" y="49" text-anchor="middle" font-size="9.5" fill="#2D7DD2" font-weight="600">덱 장수 변화 없음</text>

    <text x="556" y="32" font-size="10.2" font-weight="700" fill="currentColor">목적: 손패 정돈 · 토큰 비축</text>
    <text x="556" y="49" font-size="9.6" fill="currentColor" opacity="0.68">추락 위기(덱 0장) 탈출 불가</text>
  </g>

  <!-- Row 2: Reorganize -->
  <g transform="translate(18, 102)">
    <rect x="0" y="0" width="724" height="74" rx="10" fill="#4E9F3D" fill-opacity="0.05" stroke="#4E9F3D" stroke-opacity="0.42" stroke-width="1.3"/>
    <text x="16" y="26" font-size="12" font-weight="800" fill="#4E9F3D">② 재구성</text>
    <text x="16" y="45" font-size="10" fill="currentColor" opacity="0.68">교전 단계 전술 행동</text>
    <text x="16" y="61" font-size="10" font-weight="700" fill="#4E9F3D">전술 토큰 2개 소모</text>

    <rect x="192" y="16" width="128" height="42" rx="7" fill="none" stroke="currentColor" stroke-opacity="0.32"/>
    <text x="256" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">버림 카드 더미</text>
    <text x="256" y="49" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.62">섞은 뒤 비공개 선택</text>

    <line x1="326" y1="37" x2="394" y2="37" stroke="#4E9F3D" stroke-width="2.2" marker-end="url(#arr-p-green)"/>
    <text x="360" y="28" text-anchor="middle" font-size="9.5" font-weight="700" fill="#4E9F3D">무작위 2장</text>

    <rect x="402" y="16" width="136" height="42" rx="7" fill="none" stroke="#4E9F3D" stroke-opacity="0.5"/>
    <text x="470" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">손패로 바로 보충</text>
    <text x="470" y="49" text-anchor="middle" font-size="9.5" fill="#4E9F3D" font-weight="600">덱으로 섞지 않음</text>

    <text x="556" y="32" font-size="10.2" font-weight="700" fill="currentColor">목적: 고갈된 손패 보충</text>
    <text x="556" y="49" font-size="9.6" fill="currentColor" opacity="0.68">추락 위기(덱 0장) 탈출 불가</text>
  </g>

  <!-- Row 3: Emergency Repair -->
  <g transform="translate(18, 188)">
    <rect x="0" y="0" width="724" height="74" rx="10" fill="#D94E34" fill-opacity="0.06" stroke="#D94E34" stroke-opacity="0.52" stroke-width="1.5"/>
    <text x="16" y="26" font-size="12" font-weight="800" fill="#D94E34">③ 긴급 정비</text>
    <text x="16" y="45" font-size="10" fill="currentColor" opacity="0.68">교전 단계 전술 행동</text>
    <text x="16" y="61" font-size="10" font-weight="700" fill="#D94E34">전술 토큰 3개 소모</text>

    <rect x="192" y="16" width="128" height="42" rx="7" fill="none" stroke="#D94E34" stroke-opacity="0.45"/>
    <text x="256" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">피해 카드 더미</text>
    <text x="256" y="49" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.62">확인 후 최대 3장 선택</text>

    <line x1="326" y1="37" x2="394" y2="37" stroke="#D94E34" stroke-width="2.4" marker-end="url(#arr-p-red)"/>
    <text x="360" y="28" text-anchor="middle" font-size="9.5" font-weight="800" fill="#D94E34">최대 3장 섞기</text>

    <rect x="402" y="16" width="136" height="42" rx="7" fill="#D94E34" fill-opacity="0.1" stroke="#D94E34" stroke-opacity="0.6"/>
    <text x="470" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="#D94E34">비행 카드 더미 (덱)</text>
    <text x="470" y="49" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.72">나머지 피해 → 앞면 버림</text>

    <text x="556" y="32" font-size="10.2" font-weight="800" fill="#D94E34">유일한 ‘추락 위기’ 탈출 수단</text>
    <text x="556" y="49" font-size="9.6" fill="currentColor" opacity="0.72">초반 토큰 비축이 승패를 가름</text>
  </g>
</svg>`,
  },
};

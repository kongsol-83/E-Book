/**
 * 〈게임 기획자, 보드게임을 출시하다〉 — v9 인라인 에디토리얼 SVG 모식도 5종
 *
 * Light / Sepia / Dark / Print 테마 자동 대응 (currentColor + Terracotta #D94E34 + Slate/Sage 보조색)
 */

export const DIAGRAMS = {
  "hex-vs-square": {
    label: "DIAGRAM 01 · 격자 구조 비교",
    title: "사각 격자(4방향 직각) vs 육각 헥스 격자(6방향 선회)",
    caption: "사각 칸에서는 기체가 장기 말처럼 90°로 꺾여 갇히지만, 육각 격자(헥스)에서는 60° 단위로 비스듬히 파고들며 꼬리를 무는 공중전 각도가 살아난다.",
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
    <text x="170" y="256" text-anchor="middle" font-size="11.5" font-weight="600" fill="currentColor" opacity="0.72">대각선 각도 부재 · 꼬리 진입이 어색함</text>
  </g>

  <!-- Center Arrow -->
  <g transform="translate(366, 145)">
    <line x1="0" y1="10" x2="26" y2="10" stroke="#D94E34" stroke-width="2.2" marker-end="url(#arr-acc)"/>
  </g>

  <!-- Right Panel: Hex Grid -->
  <g transform="translate(398, 18)">
    <rect x="0" y="0" width="340" height="274" rx="10" fill="none" stroke="#D94E34" stroke-opacity="0.45" stroke-width="1.4"/>
    <text x="18" y="28" font-size="12" font-weight="700" fill="#D94E34" letter-spacing="0.08em">HEX GRID · 6방향 선회</text>
    <text x="18" y="46" font-size="11" fill="currentColor" opacity="0.58">60°씩 비스듬히 꺾이며 상대 후방으로 진입</text>

    <!-- Hex cells (flat-top r=31, dx=46.5, dy=53.7) -->
    <g transform="translate(64, 82)" stroke="currentColor" stroke-opacity="0.24" stroke-width="1.05" fill="none">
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

      <!-- Smooth curved pursuit path -->
      <path d="M 46.5 107.4 Q 93 90 93 53.7 Q 108 16 132 6" stroke="#D94E34" stroke-width="2.6" marker-end="url(#arr-acc)"/>
      <text x="72" y="132" font-size="10" font-weight="700" fill="#D94E34" stroke="none">60° 선회</text>

      <!-- Firing line -->
      <line x1="152" y1="6" x2="174" y2="20" stroke="#D94E34" stroke-width="2" stroke-dasharray="3 3"/>

      <!-- Pursuer Plane (Red) -->
      <g transform="translate(46.5, 107.4) rotate(30)">
        <path d="M 0 -13 L 4 -3 L 15 -1 L 15 3 L 4 2 L 2 11 L 7 13 L -7 13 L -2 11 L -4 2 L -15 3 L -15 -1 L -4 -3 Z" fill="#D94E34" stroke="none"/>
      </g>
      <!-- Pursuer Ghost at Dead Six -->
      <g transform="translate(139.5, 0) rotate(120)" opacity="0.95">
        <path d="M 0 -12 L 3.5 -2.5 L 13 -1 L 13 2.5 L 3.5 1.8 L 1.8 10 L 6 12 L -6 12 L -1.8 10 L -3.5 1.8 L -13 2.5 L -13 -1 L -3.5 -2.5 Z" fill="#D94E34" stroke="none"/>
      </g>
      <!-- Target Plane (Ink) -->
      <g transform="translate(186, 26.8) rotate(120)">
        <path d="M 0 -13 L 4 -3 L 15 -1 L 15 3 L 4 2 L 2 11 L 7 13 L -7 13 L -2 11 L -4 2 L -15 3 L -15 -1 L -4 -3 Z" fill="currentColor" opacity="0.82" stroke="none"/>
      </g>
      <text x="139.5" y="-33" text-anchor="middle" font-size="10" font-weight="700" fill="#D94E34" stroke="none">후방 꼬리 포착!</text>
    </g>
    <text x="170" y="256" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D94E34">6방향 각도 · 꼬리 물기 동선 직관화</text>
  </g>
</svg>`,
  },

  "kainosaur-alpha-cards": {
    label: "DIAGRAM 02 · STAGE 0 알파 재활용 덱(20장)",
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
    <text x="132" y="31" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">아파토사우르스 등</text>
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
    <text x="132" y="31" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">스피노사우르스 등</text>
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
    <text x="132" y="31" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">티라노사우르스 등</text>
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
    label: "DIAGRAM 03 · Ver 1.0 → Ver 2.0 공격 구조 대격변",
    title: "공격 카드 교착('니가와')을 깬 무료 사격 + 공격 후 1칸 전진",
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
      <text x="151" y="135" text-anchor="middle" font-size="11" fill="#D94E34" font-weight="600">→ 제자리 눈치 싸움('니가와') · 교착 발생</text>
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

    <!-- Visual Hex Dead Six + 1-hex advance -->
    <g transform="translate(46, 118)">
      <!-- Dead Six 3 rear hexes highlighted -->
      <g stroke="#D94E34" stroke-opacity="0.5" fill="#D94E34" fill-opacity="0.1" stroke-width="1.1">
        <polygon points="24,0 12,20.8 -12,20.8 -24,0 -12,-20.8 12,-20.8" transform="translate(40,-21)"/>
        <polygon points="24,0 12,20.8 -12,20.8 -24,0 -12,-20.8 12,-20.8" transform="translate(40,21)"/>
        <polygon points="24,0 12,20.8 -12,20.8 -24,0 -12,-20.8 12,-20.8" transform="translate(4,0)" fill-opacity="0.22" stroke-width="1.6"/>
      </g>
      <!-- Target hex -->
      <polygon points="24,0 12,20.8 -12,20.8 -24,0 -12,-20.8 12,-20.8" transform="translate(76,0)" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.3"/>
      <!-- Forward hex -->
      <polygon points="24,0 12,20.8 -12,20.8 -24,0 -12,-20.8 12,-20.8" transform="translate(112,-21)" fill="none" stroke="currentColor" stroke-opacity="0.2" stroke-width="1"/>
      <polygon points="24,0 12,20.8 -12,20.8 -24,0 -12,-20.8 12,-20.8" transform="translate(112,21)" fill="none" stroke="currentColor" stroke-opacity="0.2" stroke-width="1"/>

      <!-- Attacker plane (Red) -->
      <g transform="translate(4, 0) rotate(90)">
        <path d="M 0 -11 L 3.5 -2 L 12 -1 L 12 2.5 L 3.5 1.5 L 1.5 9 L 5.5 11 L -5.5 11 L -1.5 9 L -3.5 1.5 L -12 2.5 L -12 -1 L -3.5 -2 Z" fill="#D94E34"/>
      </g>
      <!-- Target plane (Ink) -->
      <g transform="translate(76, 0) rotate(90)">
        <path d="M 0 -11 L 3.5 -2 L 12 -1 L 12 2.5 L 3.5 1.5 L 1.5 9 L 5.5 11 L -5.5 11 L -1.5 9 L -3.5 1.5 L -12 2.5 L -12 -1 L -3.5 -2 Z" fill="currentColor" opacity="0.82"/>
      </g>

      <!-- Shot arrow -->
      <line x1="20" y1="0" x2="58" y2="0" stroke="#D94E34" stroke-width="2.2" stroke-dasharray="3 2" marker-end="url(#arr2-acc)"/>
      <!-- Inertia move arc -->
      <path d="M 10 14 Q 24 38 38 28" fill="none" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.6" marker-end="url(#arr2-ink)"/>

      <text x="4" y="-31" text-anchor="middle" font-size="10" font-weight="700" fill="#D94E34">적기 후방 3칸(사격각)</text>
      <text x="40" y="54" text-anchor="middle" font-size="10" font-weight="600" fill="currentColor" opacity="0.78">사격 후 1칸 전진</text>

      <!-- Right-side legend -->
      <g transform="translate(154, -42)" font-size="10.8" fill="currentColor">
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

  "planes-270-slipturn": {
    label: "DIAGRAM 04 · 4대 전투기 구도 & 2D 헥스판의 고증 줄다리기",
    title: "본편 4대 전투기 구도 · 카멜 270° 우회전 · 포커 '슬립 턴'의 한계",
    caption: "독일 둘(포커·알바트로스)과 연합군 둘(카멜·스패드)은 각기 다른 실제 결함을 개성으로 옮겼다. 카멜의 270° 우회전은 비행 카드에 녹여 냈지만, 방어 중 위치가 흔들리는 포커의 '슬립 턴'은 Ver 3.1에서 턴 꼬임을 막으려 덜어 냈다가 Ver 4.0 개인판과 정식판의 특수 행동으로 되살렸다.",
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
      <text x="184" y="34" font-size="9.5" fill="currentColor" opacity="0.72">변칙 기동 · 붐앤줌 압박</text>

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

    <g transform="translate(110, 122)">
      <!-- Slow Left 90 (crossed out) -->
      <path d="M 0 -6 Q -22 -24 -48 -18" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="3 3" marker-end="url(#arr3-ink)"/>
      <text x="-54" y="-26" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.55">좌 90° (느림·실속 위험)</text>
      <line x1="-34" y1="-22" x2="-22" y2="-10" stroke="#D94E34" stroke-width="1.8"/>
      <line x1="-22" y1="-22" x2="-34" y2="-10" stroke="#D94E34" stroke-width="1.8"/>

      <!-- Fast Right 270° arc -->
      <path d="M 10 -4 A 34 34 0 1 1 -36 -4" fill="none" stroke="#2D7DD2" stroke-width="2.6" marker-end="url(#arr3-acc)"/>
      <text x="52" y="18" font-size="10.5" font-weight="700" fill="#2D7DD2">우 270° 고속 선회!</text>
      <text x="52" y="34" font-size="9.8" fill="currentColor" opacity="0.72">→ 규칙에 반영: 좌측 페널티</text>
      <text x="52" y="49" font-size="9.8" fill="currentColor" opacity="0.72">+ 우측 기동 추가 이점</text>

      <!-- Plane center -->
      <g transform="translate(0, 0)">
        <path d="M 0 -12 L 3.5 -2 L 13 -1 L 13 2.5 L 3.5 1.8 L 1.5 10 L 6 12 L -6 12 L -1.5 10 L -3.5 1.8 L -13 2.5 L -13 -1 L -3.5 -2 Z" fill="currentColor" opacity="0.82"/>
      </g>
    </g>
  </g>

  <!-- Bottom Right: Fokker Slip Turn 2D Hex Conflict -->
  <g transform="translate(390, 114)">
    <rect x="0" y="0" width="350" height="198" rx="10" fill="none" stroke="#D94E34" stroke-opacity="0.42" stroke-width="1.3"/>
    <text x="16" y="25" font-size="11.5" font-weight="700" fill="#D94E34">② 포커 '슬립 턴' — 2D 헥스판에서 턴이 꼬인 이유</text>
    <text x="16" y="42" font-size="10.2" fill="currentColor" opacity="0.58">방어자 차례가 아닌데 회피마다 기체 위치·각도가 바뀜</text>

    <g transform="translate(72, 118)">
      <!-- 3 Hexes -->
      <g stroke="currentColor" stroke-opacity="0.25" fill="none" stroke-width="1.1">
        <polygon points="24,0 12,20.8 -12,20.8 -24,0 -12,-20.8 12,-20.8" transform="translate(-32, 0)"/>
        <polygon points="24,0 12,20.8 -12,20.8 -24,0 -12,-20.8 12,-20.8" transform="translate(22, 0)"/>
        <polygon points="24,0 12,20.8 -12,20.8 -24,0 -12,-20.8 12,-20.8" transform="translate(58, -22)" stroke="#D94E34" stroke-dasharray="3 2" fill="#D94E34" fill-opacity="0.09"/>
      </g>
      <!-- Attacker -->
      <g transform="translate(-32, 0) rotate(90)">
        <path d="M 0 -10 L 3 -2 L 11 -1 L 11 2 L 3 1.5 L 1.5 8 L 5 10 L -5 10 L -1.5 8 L -3 1.5 L -11 2 L -11 -1 L -3 -2 Z" fill="currentColor" opacity="0.78"/>
      </g>
      <!-- Shot -->
      <line x1="-18" y1="0" x2="6" y2="0" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.8" stroke-dasharray="3 2" marker-end="url(#arr3-ink)"/>
      <!-- Defender original (faded) -->
      <g transform="translate(22, 0) rotate(90)" opacity="0.3">
        <path d="M 0 -10 L 3 -2 L 11 -1 L 11 2 L 3 1.5 L 1.5 8 L 5 10 L -5 10 L -1.5 8 L -3 1.5 L -11 2 L -11 -1 L -3 -2 Z" fill="#D94E34"/>
      </g>
      <!-- Slip-turn jump out of turn -->
      <path d="M 26 -6 Q 38 -22 50 -22" fill="none" stroke="#D94E34" stroke-width="2.2" marker-end="url(#arr3-acc)"/>
      <g transform="translate(58, -22) rotate(-135)">
        <path d="M 0 -10 L 3 -2 L 11 -1 L 11 2 L 3 1.5 L 1.5 8 L 5 10 L -5 10 L -1.5 8 L -3 1.5 L -11 2 L -11 -1 L -3 -2 Z" fill="#D94E34"/>
      </g>

      <!-- Annotation -->
      <g transform="translate(102, -32)" font-size="10.2" fill="currentColor">
        <text x="0" y="0" font-weight="700" fill="#D94E34">공격자 턴 도중 배치 붕괴</text>
        <text x="0" y="17" opacity="0.75">다음 수 계산·예외 규칙 폭증</text>
        <text x="0" y="42" font-weight="700">Ver 3.1: 회피 이동 과감히 삭제</text>
        <text x="0" y="59" opacity="0.75">→ Ver 4.0·정식판 '특수 행동' 부활</text>
      </g>
    </g>
  </g>
</svg>`,
  },

  "print-bleed-3mm": {
    label: "DIAGRAM 05 · 인쇄 공장 출력 가이드 4선",
    title: "왜 파워포인트에서 외곽 3mm를 일일이 늘려 붙여야 했는가",
    caption: "집에서는 가위질이 1mm 어긋나도 투명 비닐(슬리브)에 끼우면 티가 안 난다. 하지만 공장 재단 칼이 붉은 칼선(Trim Line)에서 조금만 밀려도 흰 여백이 드러나기 때문에, 바깥 3mm 재단 여백(Bleed Zone)까지 배경을 연장해야 했다.",
    svg: `<svg viewBox="0 0 760 270" role="img" aria-label="인쇄 공장 출력 가이드 4선: 안전 영역, 칼선, 3mm 재단 여백 도식" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <marker id="arr4-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#D94E34"/>
    </marker>
  </defs>

  <!-- Left: Card Anatomy -->
  <g transform="translate(56, 20)">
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
};

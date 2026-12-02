/* VisionMate AEO·GEO page: fills the empty <main id="vm-aisearch-root"> rendered for /ai-search. */
(() => {
  const HTML = `
<section class="as-hero">
  <div class="as-wrap">
    <p class="as-kicker">마케팅 서비스</p>
    <h1>알려야 할 소식을,<br><em>고객이 찾는 곳으로.</em></h1>
    <p class="as-lead">브랜드와 1인 사업자의 서비스·상품·클래스·행사를 소개합니다. 홈페이지와 콘텐츠를 정리하고, 검색·언론홍보·네이버 카페를 홍보 목적에 맞춰 연결합니다.</p>
    <div class="as-actions"><a class="as-btn" data-go="/contact" href="/contact">마케팅 상담하기 →</a><a class="as-btn ghost" href="#press-marketing">기사 작성·송출 보기 ↓</a><a class="as-btn ghost" href="#cafe-marketing">카페마케팅 보기 ↓</a><a class="as-btn ghost" href="#solo-marketing">1인 마케팅 서비스 보기 ↓</a></div>
  </div>
</section>

<section class="as-sec">
  <div class="as-wrap as-split">
    <div><p class="as-label">왜 몇 달이 걸릴까요?</p><h2>검색은<br>하루아침에 바뀌지 않습니다.</h2></div>
    <div class="as-copy">
      <p>검색과 AI 답변에 쓰이는 정보는 수집과 반영에 시간이 걸립니다. <b>정확한 회사 정보와 고객 질문에 답하는 콘텐츠</b>를 정리하고, 실제 노출과 유입을 관찰하며 개선합니다.</p>
      <p>비전메이트는 그 과정을 매달 함께 관리합니다.</p>
    </div>
  </div>
</section>

<section class="as-sec">
  <div class="as-wrap">
    <p class="as-label">이렇게 도와드립니다</p>
    <h2>검색·AI 검색 최적화와 콘텐츠 운영</h2>
    <div class="as-grid">
      <article><span>SEO</span><h3>검색에 잘 나오게</h3><p>구글·네이버가 우리 홈페이지를 잘 읽고 보여 주도록 고칩니다.</p></article>
      <article><span>AEO</span><h3>질문에 답하는 글</h3><p>고객이 자주 묻는 질문에 딱 맞는 답을 글로 만들어, 검색 답변에 쓰이기 좋게 정리합니다.</p></article>
      <article><span>GEO</span><h3>AI가 우리를 소개하게</h3><p>ChatGPT·제미나이 같은 AI가 우리 회사를 정확히 알고 말해 줄 수 있도록 정보를 정리합니다.</p></article>
      <article><span>PR</span><h3>기사 작성·송출</h3><p>출시·오픈·행사 소식을 기사로 작성하고, 협의한 언론 매체의 송출을 진행합니다.</p></article>
      <article><span>CONTENT</span><h3>믿을 수 있는 글 쌓기</h3><p>누가 썼는지, 근거가 무엇인지 분명한 전문 글을 꾸준히 올립니다.</p></article>
      <article><span>REPORT</span><h3>매달 확인하고 알려 드리기</h3><p>검색과 AI 답변에 우리 회사가 어떻게 나오는지 매달 살펴보고 보고합니다.</p></article>
    </div>
  </div>
</section>

<section class="as-sec">
  <div class="as-wrap">
    <p class="as-label">몇 달 동안 이렇게 진행합니다</p>
    <h2>한 달씩, 차근차근 쌓습니다.</h2>
    <ol class="as-time">
      <li><small>1개월</small><h4>살펴보기</h4><p>지금 검색과 AI 답변에서 우리 회사가 어떻게 보이는지, 경쟁사와 비교해 확인합니다.</p></li>
      <li><small>2~3개월</small><h4>기초 다지기</h4><p>홈페이지 정보를 바로잡고, 자주 묻는 질문과 사례를 정리하고, 첫 전문 글을 올립니다.</p></li>
      <li><small>4~6개월</small><h4>넓히기</h4><p>전문 글을 꾸준히 올리고 기사와 외부 소개를 늘리며, AI 답변에 우리 회사가 나오는지 확인합니다.</p></li>
      <li><small>그 이후</small><h4>매달 다듬기</h4><p>무엇이 효과가 있었는지 보고 다음 달 계획을 세웁니다.</p></li>
    </ol>
    <p class="as-note">일정은 회사마다 다릅니다. 검색 순위, 기사 게재, AI 답변 노출을 약속하지는 않습니다.</p>
  </div>
</section>

<section class="as-sec">
  <div class="as-wrap as-split">
    <div><p class="as-label">비전메이트가 다른 점</p><h2>기사 한 번으로<br>끝내지 않습니다.</h2></div>
    <ul class="as-points">
      <li><b>직접 해 보고 있습니다.</b><span>비전메이트 홈페이지와 웹매거진 TrendMate에 같은 방법을 적용하고 있습니다.</span></li>
      <li><b>하나로 묶어 관리합니다.</b><span>홈페이지, 글, 기사, 확인을 따로 하지 않고 한 계획 안에서 매달 관리합니다.</span></li>
      <li><b>사실만 씁니다.</b><span>실제 정보와 근거만 사용하고, 가짜 후기나 돈으로 산 링크는 쓰지 않습니다.</span></li>
    </ul>
  </div>
</section>

<section class="as-sec" id="press-marketing" aria-labelledby="press-title">
  <div class="as-wrap">
    <p class="as-label">언론홍보</p>
    <h2 id="press-title">기사 작성·송출</h2>
    <p class="as-section-lead">신제품 출시, 공방 오픈, 클래스·전시·행사 소식을 기사로 작성합니다. 알릴 내용과 사진 등 자료를 확인한 뒤, 홍보 목적에 맞는 매체와 송출 일정을 협의합니다.</p>
    <div class="as-grid">
      <article><h3>기사 작성</h3><p>소식의 핵심을 잡고 제목과 본문을 작성합니다. 원고와 이미지 자료를 확인받은 뒤 송출을 진행합니다.</p></article>
      <article><h3>매체 송출</h3><p>송출 가능한 매체, 일정, 광고·협찬 표기 조건을 안내하고, 합의한 범위에서 송출을 진행합니다.</p></article>
      <article><h3>결과 전달</h3><p>게재된 기사의 매체명, 게시일, 기사 링크를 전달합니다. 게재 일정은 매체 심사에 따라 달라질 수 있습니다.</p></article>
    </div>
    <div class="as-actions"><a class="as-btn" data-go="/contact" href="/contact">기사 작성·송출 상담하기 →</a></div>
  </div>
</section>

<section class="as-sec" id="cafe-marketing" aria-labelledby="cafe-title">
  <div class="as-wrap">
    <p class="as-label">네이버 카페마케팅</p>
    <h2 id="cafe-title">내 고객의 관심사에 맞춰,<br>필요한 소식을 전합니다.</h2>
    <p class="as-section-lead">지역·업종·관심사를 기준으로 홍보 대상과 카페 카테고리를 정합니다. 알리고 싶은 소식을 정보성 콘텐츠로 구성하고, 원고 확인부터 발행 결과 정리까지 진행합니다.</p>
    <div class="as-grid">
      <article><span>지역·모집</span><h3>클래스와 공간 알리기</h3><p>공방 오픈, 원데이 클래스, 강의와 전시·행사를 지역과 관심사가 맞는 고객에게 안내합니다.</p></article>
      <article><span>상품·출시</span><h3>상품과 행사 소개하기</h3><p>상품의 특징, 이용 방법, 신제품 소식과 행사 일정을 정리해 소개·판매 페이지로 연결합니다.</p></article>
      <article><span>검색·검토</span><h3>궁금한 점에 답하기</h3><p>지역·서비스·브랜드·상품 키워드를 바탕으로 선택 기준과 자주 묻는 질문을 제목과 본문에 담습니다.</p></article>
    </div>
    <h3 class="as-subtitle">진행은 이렇게 이어집니다</h3>
    <ol class="as-cafe-process"><li>홍보 목적과 고객 확인</li><li>카테고리·게시 조건 확인</li><li>원고 기획과 고객 검수</li><li>발행 범위·일정 협의</li><li>콘텐츠 발행</li><li>결과 리포트와 후속 점검</li></ol>
    <div class="as-report"><h3>발행 결과를 확인할 수 있게</h3><p>게시글 주소, 발행 내용과 수량, 게시 상태를 정리합니다. 조회수 등 확인 가능한 항목과 삭제·재발행 처리 내역은 합의한 범위에 따라 보고합니다.</p></div>
    <p class="as-note">카페별 운영 규정과 게시 조건을 확인하고 광고·협찬 등 이해관계를 표시합니다. 발행 범위와 사후관리 조건은 상담에서 안내하며, 검색 순위·게시 유지·문의나 판매 성과는 채널과 콘텐츠에 따라 달라집니다.</p>
    <div class="as-actions"><a class="as-btn" data-go="/contact" href="/contact">카페마케팅 상담하기 →</a></div>
  </div>
</section>

<section class="as-sec" id="solo-marketing" aria-labelledby="solo-title">
  <div class="as-wrap">
    <h2 id="solo-title">작가·교수·연구자를 위한 1인 마케팅</h2>
    <p class="as-section-lead">개인전, 신간 출간, 연구 성과 발표처럼 알리고 싶은 활동이 있다면, 소개할 내용을 함께 정리해 기사와 홍보 콘텐츠로 제작합니다.</p>
    <div class="as-grid">
      <article><h3>인터뷰·프로필</h3><p>작가의 작업 과정, 교수의 강연과 저서, 연구자의 전문 분야를 인터뷰나 활동 소개 페이지로 정리합니다.</p></article>
      <article><h3>기사 작성·송출</h3><p>전시·출간·연구 성과 발표의 핵심을 기사 원고로 작성합니다. 원고 검수 후 매체와 일정을 협의해 송출하고, 게재된 기사 링크를 전달합니다.</p></article>
      <article><h3>전시·공개 행사 홍보</h3><p>전시나 북토크·공개 강연의 취지와 일정, 장소, 관람·신청 방법을 소개 페이지와 홍보용 문구로 제작합니다.</p></article>
    </div>
    <div class="as-actions">
      <a class="as-btn" data-go="/contact" href="/contact">1인 마케팅 상담하기 →</a>
      <a class="as-btn ghost" href="https://diggingpeople.com/" target="_blank" rel="noopener">디깅피플 소개 콘텐츠 보기 ↗</a>
    </div>
  </div>
</section>

<section class="as-cta">
  <div class="as-wrap">
    <h2>우리 회사는 지금<br><em>어떻게 검색되고 있을까요?</em></h2>
    <p>먼저 살펴보고, 무엇부터 하면 좋을지 알려 드립니다.</p>
    <a class="as-btn" data-go="/contact" href="/contact">진단 문의하기 →</a>
  </div>
</section>`;

  function base() {
    const ref = [...document.querySelectorAll('a[href$="/contact"]')].find((x) => !x.closest('#vm-aisearch-root'));
    return ref ? ref.getAttribute('href').slice(0, -'/contact'.length) : '';
  }
  function go(path) {
    const a = [...document.querySelectorAll('a[href]')].find((x) => !x.closest('#vm-aisearch-root') && (x.getAttribute('href') || '').replace(/\/$/, '').endsWith(path));
    if (a) { a.click(); return; }
    history.pushState({}, '', base() + path);
    dispatchEvent(new PopStateEvent('popstate'));
    scrollTo(0, 0);
  }
  let t = 0;
  function fill() {
    t = 0;
    const root = document.getElementById('vm-aisearch-root');
    if (!root || root.dataset.filled) return;
    root.dataset.filled = '1';
    root.innerHTML = HTML;
    root.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const target = root.querySelector(link.getAttribute('href'));
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    });
    const b = base();
    root.querySelectorAll('[data-go]').forEach((a) => {
      a.setAttribute('href', b + a.dataset.go);
      a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(a.dataset.go); });
    });
  }
  new MutationObserver(() => { if (!t) t = setTimeout(fill, 30); }).observe(document.body, { childList: true, subtree: true });
  fill();
})();

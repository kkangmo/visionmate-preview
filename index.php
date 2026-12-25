<?php
// Initial HTML and the interactive application share the same published content.
header('Content-Type: text/html; charset=utf-8');
$origin = 'https://www.visionmate.co.kr';
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if (($_SERVER['HTTP_HOST'] ?? '') === 'visionmate.co.kr') {
    header('Location: ' . $origin . $path, true, 301);
    exit;
}
$path = '/' . trim($path, '/');
$data = json_decode(file_get_contents(__DIR__ . '/mock-cms.json'), true)['data'];
$escape = function ($value) { return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); };
$section = function ($key) use ($data) { return json_decode($data['sections'][$key] ?? '{}', true) ?: []; };
$parts = explode('/', trim($path, '/'));
$slug = $parts[0] ?: 'home';
$page = null;
foreach ($data['pages'] as $candidate) {
    if ($candidate['slug'] === $slug) { $page = $candidate; break; }
}
$item = null;
$collection = in_array($slug, ['solutions', 'products', 'cases'], true) ? $slug : null;
if ($collection && isset($parts[1])) {
    foreach ($data[$collection] as $candidate) {
        if ($candidate['slug'] === $parts[1]) { $item = $candidate; break; }
    }
}
$found = $page !== null && count($parts) <= ($collection ? 2 : 1) && (!isset($parts[1]) || $item !== null);
if (!$found) { http_response_code(404); }
$heading = str_replace("\n", ' ', $item['seoHeading'] ?? $item['title'] ?? $item['name'] ?? $page['title'] ?? '페이지를 찾을 수 없습니다.');
$description = $item['publishedDescription'] ?? $item['metaDescription'] ?? $item['shortDescription'] ?? $item['description'] ?? $item['subtitle'] ?? $page['metaDescription'] ?? '';
$title = $item['seoTitle'] ?? $item['publishedTitle'] ?? ($item ? $heading . ' | 비전메이트' : ($page['seoTitle'] ?? '페이지를 찾을 수 없습니다. | 비전메이트'));
$canonical = $origin . ($path === '/' ? '/' : $path);
$robots = (!$found || $slug === 'admin') ? 'noindex,nofollow' : 'index,follow';
$settings = $data['settings'];
$labels = ['legal_name'=>'상호', 'representative_name'=>'대표자', 'business_number'=>'사업자등록번호', 'company_address'=>'본사', 'company_seoul_address'=>'서울사무소', 'company_phone'=>'대표전화', 'company_mobile'=>'휴대전화', 'company_email'=>'문의 이메일', 'privacy_officer'=>'개인정보 보호책임자'];
$company = [];
foreach ($labels as $key => $label) {
    if (($settings['company_info_enabled'] ?? '') === 'true' && ($settings[$key . '_visible'] ?? '') === 'true' && trim($settings[$key] ?? '') !== '') {
        $company[$key] = $settings[$key];
    }
}
$organization = ['@type'=>'Organization', '@id'=>$origin . '/#organization', 'name'=>'비전메이트', 'alternateName'=>'VisionMate', 'url'=>$origin . '/', 'logo'=>$origin . '/assets/visionmate-logo.png'];
if (isset($company['representative_name'])) { $organization['founder'] = ['@type'=>'Person', 'name'=>$company['representative_name']]; }
if (isset($company['legal_name'])) { $organization['legalName'] = $company['legal_name']; }
if (isset($company['company_phone'])) { $organization['telephone'] = $company['company_phone']; }
if (isset($company['company_email'])) { $organization['email'] = $company['company_email']; }
if (isset($company['company_address'])) { $organization['address'] = $company['company_address']; }
$graph = [$organization, ['@type'=>'WebSite', '@id'=>$origin . '/#website', 'name'=>'비전메이트', 'url'=>$origin . '/', 'inLanguage'=>'ko-KR'], ['@type'=>'WebPage', 'name'=>$heading, 'description'=>$description, 'url'=>$canonical, 'isPartOf'=>['@id'=>$origin . '/#website']]];
if ($item && $slug === 'solutions') {
    $graph[] = ['@type'=>'Service', 'name'=>$heading, 'description'=>$description, 'url'=>$canonical, 'provider'=>['@id'=>$origin . '/#organization'], 'serviceType'=>$item['capabilities']];
}
$service = $found ? ($data['servicePages'][$slug] ?? null) : null;
$navLabel = ['3d-space'=>'3D 공간 촬영', 'online-popup'=>'온라인 팝업스토어', 'solutions'=>'AI 솔루션', 'cases'=>'구축 사례', 'products'=>'자체 서비스', 'ai-search'=>'마케팅 서비스', 'about'=>'비전메이트', 'insights'=>'인사이트', 'contact'=>'홍보 상담', 'privacy'=>'개인정보 처리방침'];
if ($found && $slug !== 'home') {
    $crumbs = [['@type'=>'ListItem', 'position'=>1, 'name'=>'비전메이트', 'item'=>$origin . '/']];
    $crumbs[] = ['@type'=>'ListItem', 'position'=>2, 'name'=>$navLabel[$slug] ?? $heading, 'item'=>$origin . '/' . $slug];
    if ($item) { $crumbs[] = ['@type'=>'ListItem', 'position'=>3, 'name'=>$heading, 'item'=>$canonical]; }
    $graph[] = ['@type'=>'BreadcrumbList', 'itemListElement'=>$crumbs];
}
$faqItems = [];
if ($item && $slug === 'solutions' && !empty($item['faq'])) { $faqItems = json_decode($item['faq'], true) ?: []; }
if ($service) {
    $faqItems = array_map(function ($f) { return ['question'=>$f[0], 'answer'=>$f[1]]; }, $service['faq']);
    $graph[] = ['@type'=>'Service', 'name'=>$service['kicker'], 'serviceType'=>$service['serviceType'], 'description'=>$description, 'url'=>$canonical, 'provider'=>['@id'=>$origin . '/#organization'], 'areaServed'=>'KR'];
}
if ($faqItems) {
    $graph[] = ['@type'=>'FAQPage', 'mainEntity'=>array_map(function ($f) { return ['@type'=>'Question', 'name'=>$f['question'], 'acceptedAnswer'=>['@type'=>'Answer', 'text'=>$f['answer']]]; }, $faqItems)];
}
if ($found && $slug === 'ai-search') {
    $graph[] = ['@type'=>'Service', 'name'=>'마케팅 서비스', 'serviceType'=>'3D 공간 촬영 · 온라인 팝업스토어 · 쿠팡 마케팅 상담 · 기사 원고 작성·송출 · 카페마케팅 · 워드프레스 웹매거진 구축·운영', 'description'=>$description, 'url'=>$canonical, 'provider'=>['@id'=>$origin . '/#organization'], 'areaServed'=>'KR'];
}
$html = file_get_contents(__DIR__ . '/index.html');
// A static base lets the browser preload files from nested URLs without 404s.
$html = preg_replace('~<script>const base=.*?</script>~s', '<base href="/" />', $html, 1);
$html = preg_replace('~<title>.*?</title>~s', '<title>' . $escape($title) . '</title>', $html);
$html = preg_replace('~<meta name="description"[^>]*>~', '<meta name="description" content="' . $escape($description) . '" />', $html);
$html = preg_replace('~<meta name="robots"[^>]*>~', '<meta name="robots" content="' . $robots . '" />', $html);
$metadata = '<link rel="canonical" data-visionmate-canonical="true" href="' . $escape($canonical) . '" />';
foreach (['og:title'=>$title, 'og:description'=>$description, 'og:url'=>$canonical, 'og:type'=>'website', 'og:site_name'=>'비전메이트', 'og:locale'=>'ko_KR'] as $key=>$value) {
    $metadata .= '<meta property="' . $key . '" content="' . $escape($value) . '" />';
}
$ogImage = $origin . '/assets/' . ($service['image'] ?? 'og-image.jpg');
$ogAlt = $service ? $service['kicker'] . ' — 비전메이트' : '비전메이트 — 알릴 준비부터, 꾸준한 운영까지.';
foreach (['og:image'=>$ogImage, 'og:image:width'=>'1200', 'og:image:height'=>'630', 'og:image:alt'=>$ogAlt] as $key=>$value) {
    $metadata .= '<meta property="' . $key . '" content="' . $escape($value) . '" />';
}
foreach (['twitter:card'=>'summary_large_image', 'twitter:title'=>$title, 'twitter:description'=>$description, 'twitter:image'=>$ogImage] as $key=>$value) {
    $metadata .= '<meta name="' . $key . '" content="' . $escape($value) . '" />';
}
$metadata .= '<script type="application/ld+json" data-visionmate-schema="true">' . json_encode(['@context'=>'https://schema.org', '@graph'=>$graph], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP) . '</script>';
$html = str_replace('</head>', $metadata . '</head>', $html);
ob_start();
?>
<div class="public-site" style="background:#070e18;color:#edf4ff;min-height:100vh;padding:32px;box-sizing:border-box;font-family:Arial,sans-serif">
<header><a href="/" style="color:#edf4ff">VisionMate · 비전메이트</a>
<nav aria-label="주요 메뉴"><?php foreach ($data['navigation'] as $nav): ?><a style="display:inline-block;margin:16px;color:#99caff" href="<?= $escape($nav['route']) ?>"><?= $escape($nav['label']) ?></a><?php endforeach; ?></nav></header>
<main style="max-width:1160px;margin:64px auto;line-height:1.9">
<h1 style="font-size:clamp(32px,5vw,64px);line-height:1.3;white-space:pre-line"><?= $escape($heading) ?></h1>
<p><?= $escape($description) ?></p>
<?php if ($found && $item): ?>
<?php foreach (['subtitle'=>'요약', 'positioning'=>'서비스 성격', 'problem'=>'해결할 문제', 'systemBuilt'=>'만든 것', 'whatWeBuild'=>'구축 범위', 'useCases'=>'적용 가능한 업무', 'buildProcess'=>'진행 과정', 'deliverables'=>'산출물', 'capabilities'=>'주요 기능', 'approach'=>'접근 방식', 'howItWorks'=>'진행 흐름', 'flow'=>'사용 흐름', 'keywords'=>'핵심 기능', 'currentStage'=>'진행 단계'] as $key=>$label): ?>
<?php if (!empty($item[$key])): ?><section><h2><?= $label ?></h2><p><?= $escape($item[$key]) ?></p></section><?php endif; ?>
<?php endforeach; ?>
<?php if ($faqItems): ?><section><h2>자주 묻는 질문</h2><?php foreach ($faqItems as $f): ?><h3><?= $escape($f['question']) ?></h3><p><?= $escape($f['answer']) ?></p><?php endforeach; ?></section><?php endif; ?>
<?php $links = ['mategift'=>'https://mategift.co.kr', 'mategift-lab'=>'https://recommend.visionmate.co.kr/lab-v3', 'pungsumate'=>'https://pungsumate.pages.dev/', 'trendmate'=>'https://www.trendmate.co.kr/', 'diggingmate'=>'https://diggingmate.com/']; if ($slug === 'products' && isset($links[$item['slug']])): ?><p><a style="color:#99caff" href="<?= $links[$item['slug']] ?>">서비스 바로가기</a></p><?php endif; ?>
<?php foreach ($data['cases'] as $c): if ($slug === 'products' && $c['slug'] === $item['slug']): ?><p>관련 구축 사례: <a style="color:#99caff" href="/cases/<?= $escape($c['slug']) ?>"><?= $escape($c['name']) ?></a></p><?php endif; endforeach; ?>
<?php elseif ($found && in_array($slug, ['home','solutions','products','cases'], true)): ?>
<?php if ($slug === 'home'): ?><section><h2><a href="/3d-space" style="color:#99caff">3D 공간 촬영</a>과 <a href="/online-popup" style="color:#99caff">온라인 팝업스토어</a></h2><p>실제 매장과 전시장을 360°로 촬영해 링크 하나로 보여주고, 브랜드의 세계를 가상 매장으로 만듭니다.</p><p>둘러보기: <a href="https://space.diggingmate.com/hansamin/" style="color:#99caff">한삼인 360° 홍보관</a> · <a href="https://my.matterport.com/show/?m=WN32UZ5RDCo" style="color:#99caff">HELLENSTEIN 쇼룸</a> · <a href="https://space.diggingmate.com/formyskin/?v=39" style="color:#99caff">포마이스킨 젤리 가든</a></p></section><section><h2>알릴 준비부터, 홍보 실행까지 맡기세요.</h2><p>기사 원고 작성·송출, 카페마케팅, 워드프레스 웹매거진 구축·운영. 브랜드·상품·전시·출간 소식을 목적에 맞게 준비합니다.</p><p>자료 확인 → 콘텐츠 제작 → 고객 승인 → 채널 실행 → 결과 전달.</p><p><a href="/ai-search">마케팅 서비스와 결과물 보기</a></p></section><?php endif; ?>
<?php foreach (($slug === 'home' ? ['products'] : [$slug]) as $group): ?>
<section><h2><?= ['solutions'=>'AI 솔루션', 'cases'=>'구축 사례', 'products'=>'직접 만들고 운영하는 서비스'][$group] ?></h2>
<?php foreach ($data[$group] as $entry): ?><article><h3><a style="color:#99caff" href="/<?= $group ?>/<?= $escape($entry['slug']) ?>"><?= $escape($entry['title'] ?? $entry['name']) ?></a></h3><p><?= $escape($entry['shortDescription'] ?? $entry['description'] ?? $entry['subtitle'] ?? '') ?></p><?php if ($group === 'cases' && !empty($entry['problem'])): ?><p><?= $escape($entry['problem']) ?></p><?php endif; ?></article><?php endforeach; ?></section>
<?php endforeach; ?>
<?php elseif ($found && $slug === 'about'): $about = $section('ABOUT_CONTENT'); ?>
<section><h2><?= $escape($about['visionTitle']) ?></h2><p><?= $escape($about['visionBody']) ?></p></section>
<section><h2><?= $escape($about['workTitle']) ?></h2><?php foreach ($about['work'] as $row): ?><h3><a style="color:#99caff" href="<?= $escape($row[3]) ?>"><?= $escape($row[0]) ?></a></h3><p><?= $escape($row[1]) ?></p><?php endforeach; ?></section>
<section><h2><?= $escape($about['ownedTitle']) ?></h2><?php foreach ($about['owned'] as $row): ?><h3><a style="color:#99caff" href="<?= $escape($row[3]) ?>"><?= $escape($row[0]) ?></a></h3><p><?= $escape($row[1]) ?></p><?php endforeach; ?></section>
<section><h2><?= $escape($about['wayTitle']) ?></h2>
<?php foreach ($about['cards'] as $card): ?><h3><?= $escape($card['title']) ?></h3><p><?= $escape($card['description']) ?></p><?php endforeach; ?></section>
<section><h2><?= $escape($about['faqTitle']) ?></h2><?php foreach ($about['faq'] as $f): ?><h3><?= $escape($f['question']) ?></h3><p><?= $escape($f['answer']) ?></p><?php endforeach; ?></section>
<?php elseif ($found && $slug === 'insights'): ?>
<section><h2>새 글</h2><p><a style="color:#99caff" href="https://www.trendmate.co.kr/">트렌드메이트</a>와 <a style="color:#99caff" href="https://mag.diggingmate.com/">디깅매거진</a>에 발행한 글입니다.</p>
<?php foreach ($data['insights'] as $post): ?><article><h3><a style="color:#99caff" href="<?= $escape($post['sourceUrl']) ?>"><?= $escape($post['title']) ?></a></h3><p><?= $escape($post['source'] ?? $post['category'] ?? '') ?><?php if (!empty($post['publishedAt'])): ?> · <?= $escape(substr($post['publishedAt'], 0, 10)) ?><?php endif; ?></p><p><?= $escape($post['excerpt']) ?></p></article><?php endforeach; ?></section>
<?php elseif ($found && $slug === 'ai-search'): ?>
<section><h2><a href="/3d-space" style="color:#99caff">3D 공간 촬영</a></h2><p>매장·전시장·홍보관을 360°로 촬영해 링크로 둘러볼 수 있게 만듭니다. 실제 작업: <a href="https://space.diggingmate.com/hansamin/" style="color:#99caff">한삼인 360° 홍보관</a>, <a href="https://my.matterport.com/show/?m=WN32UZ5RDCo" style="color:#99caff">HELLENSTEIN 쇼룸</a>.</p></section>
<section><h2><a href="/online-popup" style="color:#99caff">온라인 팝업스토어</a></h2><p>브랜드에 맞춘 가상 매장을 만들고, 초대장과 QR로 고객을 초대합니다. 직접 제작한 시안: <a href="https://space.diggingmate.com/formyskin/?v=39" style="color:#99caff">포마이스킨 젤리 가든</a>.</p></section>
<section><h2>쿠팡 마케팅</h2><p>상품의 노출·광고·구매전환 현황을 점검하고 필요한 마케팅 범위를 상담합니다. 실행 담당·작업 범위·광고비와 보고 항목을 협의한 뒤 제안합니다.</p></section>
<section><h2>기사 작성·송출</h2><p>알릴 자료를 기사 원고로 정리하고, 고객 승인 후 협의한 매체에 송출합니다. 매체·일정·심사·수정 조건은 사전에 정합니다. 게재 링크와 결과를 전달합니다.</p></section>
<section><h2>카페마케팅</h2><p>관심사에 맞는 카페·커뮤니티를 선정하고 홍보 콘텐츠와 발행 일정을 준비합니다. 게시 허용 조건과 광고 표시를 확인하고, 발행 URL·게시 상태와 합의한 사후관리 내역을 전달합니다.</p></section>
<section><h2>워드프레스 웹매거진 구축·운영</h2><p>초기 구축부터 월간 편집·원고·발행·사이트 관리까지 맡아드립니다. 초기 구축과 월 운영 범위, 발행량, 추가 촬영·번역 작업은 나누어 협의합니다.</p></section>
<section><h2>출시·전시·출간 홍보</h2><p>알릴 소식과 일정을 정리하고 기사·소개 콘텐츠·카페 홍보를 연결합니다. 작가·교수·전문가의 활동 소개도 상담할 수 있습니다.</p></section>
<p>검색 순위·게재 유지·문의·판매 성과는 채널과 콘텐츠, 시장 상황에 따라 달라집니다.</p>
<?php elseif ($service): ?>
<section><p><?= $escape($service['lead']) ?></p><h2><?= $escape($service['viewTitle']) ?></h2><p><?= $escape($service['viewLead']) ?></p>
<?php foreach ($service['tours'] as $tour): ?><h3><a style="color:#99caff" href="<?= $escape($tour['url']) ?>"><?= $escape($tour['name']) ?></a></h3><p><?= $escape($tour['note']) ?></p><?php endforeach; ?></section>
<section><h2><?= $escape($service['whenTitle']) ?></h2><?php foreach ($service['when'] as $row): ?><h3><?= $escape($row[0]) ?> · <?= $escape($row[1]) ?></h3><p><?= $escape($row[2]) ?></p><?php endforeach; ?></section>
<section><h2><?= $escape($service['featureTitle']) ?></h2><p><?= $escape($service['featureLead']) ?></p><?php foreach ($service['features'] as $row): ?><h3><?= $escape($row[0]) ?></h3><p><?= $escape($row[1]) ?></p><?php endforeach; ?><p><?= $escape($service['featureNote']) ?></p></section>
<section><h2>이렇게 진행합니다.</h2><ol><?php foreach ($service['steps'] as $row): ?><li><b><?= $escape($row[0]) ?></b> <?= $escape($row[1]) ?></li><?php endforeach; ?></ol></section>
<section><h2><?= $escape($service['priceTitle']) ?></h2><?php foreach ($service['priceItems'] as $row): ?><h3><?= $escape($row[0]) ?></h3><p><?= $escape($row[1]) ?></p><?php endforeach; ?></section>
<section><h2>상담 전에 많이 확인하는 것</h2><?php foreach ($service['faq'] as $row): ?><h3><?= $escape($row[0]) ?></h3><p><?= $escape($row[1]) ?></p><?php endforeach; ?></section>
<p><a style="color:#99caff" href="/<?= $escape($service['other'][0]) ?>"><?= $escape($service['other'][3]) ?></a></p>
<?php elseif ($found && $slug === 'privacy'): ?>
<section><?php foreach (explode("\n", (string) ($settings['privacy_policy'] ?? '')) as $line): ?><p><?= $escape($line) ?></p><?php endforeach; ?></section>
<?php elseif ($found && $slug === 'contact'): $contact = $section('CONTACT_CONTENT'); ?>
<section><h2><?= $escape($contact['title']) ?></h2><p style="white-space:pre-line"><?= $escape($contact['body']) ?></p><p><?= $escape($contact['lockedBody']) ?></p></section>
<?php endif; ?>
<?php if ($company): ?><section aria-label="회사 정보"><h2>회사 정보</h2><dl><?php foreach ($company as $key=>$value): ?><dt><?= $labels[$key] ?></dt><dd><?= $escape($value) ?></dd><?php endforeach; ?></dl></section><?php endif; ?>
<p><a href="/contact" style="color:#99caff">홍보 상담</a></p>
<p>비전메이트가 운영하는 웹매거진: <a href="https://mag.diggingmate.com/" style="color:#99caff">디깅매거진</a></p>
</main></div>
<?php
$initialContent = ob_get_clean();
$html = str_replace('<div data-generated-space-root="" data-generated-space-slug="visionmate-website"></div>', '<div data-generated-space-root="" data-generated-space-slug="visionmate-website">' . $initialContent . '</div>', $html);
echo $html;
